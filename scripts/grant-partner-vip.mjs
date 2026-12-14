/**
 * Uděluje trvalé partnerské VIP oprávnění (ales.balada@gmail.com).
 *
 * POUŽITÍ:
 *   DATABASE_URL=mysql://user:pass@host:port/db node scripts/grant-partner-vip.mjs
 *
 * Neváže se na žádnou platbu. Aktualizuje users tabulku (subscriptionPlan=lifetime,
 * subscriptionStatus=active, role=user) a zapisuje záznam do entitlement_ledger.
 * Je idempotentní — opakované spuštění je bezpečné.
 */

import { createPool } from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { eq } from "drizzle-orm";
import { entitlementLedger, users } from "../drizzle/schema.js";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("Chyba: Nastavte proměnnou prostředí DATABASE_URL.");
  process.exit(1);
}

const PARTNER_EMAIL = "ales.balada@gmail.com";
const ENTITLEMENT_KEY = "partner_lifetime_vip";

async function main() {
  const pool = createPool(DATABASE_URL);
  const db = drizzle(pool);

  try {
    const found = await db.select().from(users).where(eq(users.email, PARTNER_EMAIL)).limit(1);
    if (found.length === 0) {
      console.error(`Uživatel s e-mailem ${PARTNER_EMAIL} nebyl v databázi nalezen.`);
      process.exit(1);
    }
    const targetUser = found[0];

    // Zkontroluj, zda už VIP není uděleno (idempotence)
    const existingLedger = await db
      .select()
      .from(entitlementLedger)
      .where(eq(entitlementLedger.userId, targetUser.id))
      .where(eq(entitlementLedger.entitlementKey, ENTITLEMENT_KEY))
      .limit(1);

    if (existingLedger.length > 0 && existingLedger[0].status === "active") {
      console.log(
        `Partnerské VIP už je aktivní pro uživatele ID ${targetUser.id} (${PARTNER_EMAIL}). Nic se nezměnilo.`
      );
      return;
    }

    await db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({
          subscriptionPlan: "lifetime",
          subscriptionStatus: "active",
          role: "user",
          updatedAt: new Date(),
        })
        .where(eq(users.id, targetUser.id));

      await tx.insert(entitlementLedger).values({
        userId: targetUser.id,
        entitlementKey: ENTITLEMENT_KEY,
        quantity: 1,
        status: "active",
        metadata: {
          grantedTo: PARTNER_EMAIL,
          reason: "Partner lifetime VIP — Aleš Balada",
          grantedVia: "manual_partner_config",
          noPayment: true,
        },
        appliedAt: new Date(),
      });
    });

    console.log(
      `Partnerské trvalé VIP uděleno uživateli ID ${targetUser.id} (${PARTNER_EMAIL}): subscriptionPlan=lifetime, subscriptionStatus=active, role=user.`
    );
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Chyba při udělování partnerského VIP:", err);
  process.exit(1);
});
