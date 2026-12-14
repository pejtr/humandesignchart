import { and, eq, gt, sql } from "drizzle-orm";
import { entitlementLedger, users, InsertUser } from "../../drizzle/schema";
import { getDb } from "./index";
import { ENV } from "../_core/env";

export async function upsertUser(user: InsertUser): Promise<void> {
    if (!user.openId) {
        throw new Error("User openId is required for upsert");
    }

    const db = await getDb();
    if (!db) {
        console.warn("[Database] Cannot upsert user: database not available");
        return;
    }

    try {
        const values: InsertUser = {
            openId: user.openId,
            // The production database predates the Drizzle defaults on these
            // NOT NULL columns. Supplying them explicitly keeps new OAuth users
            // insertable without mutating existing affiliate data on updates.
            isAffiliate: user.isAffiliate ?? 0,
            affiliateTotalEarned: user.affiliateTotalEarned ?? 0,
            affiliatePendingPayout: user.affiliatePendingPayout ?? 0,
        };
        const updateSet: Record<string, unknown> = {};

        const textFields = ["name", "email", "loginMethod"] as const;
        type TextField = (typeof textFields)[number];

        const assignNullable = (field: TextField) => {
            const value = user[field];
            if (value === undefined) return;
            const normalized = value ?? null;
            values[field] = normalized;
            updateSet[field] = normalized;
        };

        textFields.forEach(assignNullable);

        if (user.lastSignedIn !== undefined) {
            values.lastSignedIn = user.lastSignedIn;
            updateSet.lastSignedIn = user.lastSignedIn;
        }
        if (user.role !== undefined) {
            values.role = user.role;
            updateSet.role = user.role;
        } else if (user.openId === ENV.ownerOpenId) {
            values.role = 'admin';
            updateSet.role = 'admin';
        }

        const formatMysqlDate = () => new Date().toISOString().slice(0, 19).replace('T', ' ');

        if (!values.lastSignedIn) {
            values.lastSignedIn = formatMysqlDate();
        }

        if (Object.keys(updateSet).length === 0) {
            updateSet.lastSignedIn = formatMysqlDate();
        }

        await db.insert(users).values(values).onDuplicateKeyUpdate({
            set: updateSet,
        });
    } catch (error) {
        console.error("[Database] Failed to upsert user:", error);
        throw error;
    }
}

export async function getUserByOpenId(openId: string) {
    const db = await getDb();
    if (!db) return undefined;
    const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
    return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(userId: number) {
    const db = await getDb();
    if (!db) return null;
    const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    return result[0] ?? null;
}

export async function updateUserSubscription(userId: number, data: Partial<{
    stripeCustomerId: string;
    stripeSubscriptionId: string | null;
    subscriptionStatus: "active" | "canceled" | "past_due" | "trialing" | "none";
    subscriptionPlan: "monthly" | "annual" | "lifetime" | "none";
    subscriptionCurrentPeriodEnd: Date | string | null;
}>) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    await db.update(users).set(data).where(eq(users.id, userId));
}

export async function addAiReadingCredits(userId: number, credits: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    // Atomic increment — no read-modify-write race condition
    await db.update(users).set({
        aiReadingCredits: sql`COALESCE(${users.aiReadingCredits}, 0) + ${credits}`,
    }).where(eq(users.id, userId));
}

export async function consumeAiReadingCredit(userId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    // Atomic decrement with floor at 0 — only decrements if > 0
    const result = await db.update(users).set({
        aiReadingCredits: sql`GREATEST(COALESCE(${users.aiReadingCredits}, 0) - 1, 0)`,
    }).where(eq(users.id, userId));
    // Check if any row was affected (credits were > 0)
    return (result[0] as any).affectedRows > 0;
}

export async function addBlueprintPdfCredits(userId: number, credits: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    await db.update(users).set({
        blueprintPdfCredits: sql`COALESCE(${users.blueprintPdfCredits}, 0) + ${credits}`,
    }).where(eq(users.id, userId));
}

export async function consumeBlueprintPdfCredit(userId: number) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const result = await db.update(users).set({
        blueprintPdfCredits: sql`${users.blueprintPdfCredits} - 1`,
    }).where(and(eq(users.id, userId), gt(users.blueprintPdfCredits, 0)));
    return ((result[0] as any)?.affectedRows ?? 0) > 0;
}
export async function updateUserPreferences(userId: number, preferences: Record<string, boolean>) {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    await db.update(users).set({ notificationPreferences: preferences }).where(eq(users.id, userId));
}

/** E-mail partnerského účtu, kterému náleží trvalé VIP oprávnění. */
export const PARTNER_VIP_EMAIL = "ales.balada@gmail.com";

/** Klíč v entitlement ledgeru pro trvalé partnerské VIP. */
export const PARTNER_VIP_ENTITLEMENT_KEY = "partner_lifetime_vip";

export interface PartnerVipGrant {
  userId: number;
  email: string;
  subscriptionPlan: "lifetime";
  subscriptionStatus: "active";
  role: "user";
  ledgerEntryId: number;
}

/**
 * Uděluje trvalé partnerské VIP oprávnění uživateli dle e-mailu.
 * Nevytváří žádnou platbu — jde o manuální partnerskou entitlement.
 * Vrací null, pokud uživatel s daným e-mailem neexistuje.
 */
export async function grantPartnerLifetimeVip(email: string): Promise<PartnerVipGrant | null> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const found = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (found.length === 0) return null;
  const targetUser = found[0];

  const ledgerEntry = await db.transaction(async (tx: any) => {
    await tx
      .update(users)
      .set({
        subscriptionPlan: "lifetime",
        subscriptionStatus: "active",
        role: "user",
        updatedAt: new Date(),
      })
      .where(eq(users.id, targetUser.id));

    const [entry] = await tx.insert(entitlementLedger).values({
      userId: targetUser.id,
      entitlementKey: PARTNER_VIP_ENTITLEMENT_KEY,
      quantity: 1,
      status: "active",
      metadata: {
        grantedTo: email,
        reason: "Partner lifetime VIP — Aleš Balada",
        grantedVia: "manual_partner_config",
        noPayment: true,
      },
      appliedAt: new Date(),
    });
    return entry;
  });

  return {
    userId: targetUser.id,
    email: targetUser.email!,
    subscriptionPlan: "lifetime",
    subscriptionStatus: "active",
    role: "user",
    ledgerEntryId: ledgerEntry.insertId,
  };
}

/**
 * Zkontroluje, zda má uživatel aktivní trvalé partnerské VIP oprávnění.
 * Nevyžaduje žádnou platbu — pouze entitlement ledger a uživatelský záznam.
 */
export async function isPartnerLifetimeVip(userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  const found = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (found.length === 0) return false;

  const u = found[0];
  if (u.subscriptionPlan !== "lifetime" || u.subscriptionStatus !== "active") return false;

  const ledger = await db
    .select()
    .from(entitlementLedger)
    .where(and(eq(entitlementLedger.userId, userId), eq(entitlementLedger.entitlementKey, PARTNER_VIP_ENTITLEMENT_KEY)))
    .limit(1);

  return ledger.length > 0 && ledger[0].status === "active";
}
