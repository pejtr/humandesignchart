import { beforeEach, describe, expect, it, vi } from "vitest";

const state: any = vi.hoisted(() => {
  const user = {
    id: 42,
    email: "ales.balada@gmail.com",
    name: "Aleš Balada",
    subscriptionPlan: "none",
    subscriptionStatus: "none",
    role: "user",
  };
  return {
    user,
    ledgerInserts: [] as Array<{ userId: number; entitlementKey: string; status: string }>,
    grantCalled: false,
  };
});

const getDb: any = vi.hoisted(() =>
  vi.fn(async () => {
    const tx = {
      update: () => ({
        set: (values: Record<string, unknown>) => ({
          where: async () => {
            if (values.subscriptionPlan === "lifetime") {
              state.user.subscriptionPlan = "lifetime";
              state.user.subscriptionStatus = "active";
              state.user.role = "user";
              state.grantCalled = true;
            }
            return [{ affectedRows: 1 }];
          },
        }),
      }),
      insert: () => ({
        values: async (data: Record<string, unknown>) => {
          state.ledgerInserts.push({
            userId: data.userId,
            entitlementKey: data.entitlementKey,
            status: data.status,
          });
          return [{ insertId: 1001 }];
        },
      }),
      select: () => ({
        from: (table: any) => {
          if (table === users) {
            return {
              where: () => ({
                limit: async () => [state.user],
              }),
            };
          }
          if (table === entitlementLedger) {
            return {
              where: () => ({
                limit: async () =>
                  state.ledgerInserts.filter(
                    (l) =>
                      l.userId === state.user.id &&
                      l.entitlementKey === "partner_lifetime_vip" &&
                      l.status === "active"
                  ),
              }),
            };
          }
          return {
            where: () => ({
              limit: async () => [],
            }),
          };
        },
      }),
      transaction: async (callback: (tx: unknown) => Promise<unknown>) => {
        return await callback(tx);
      },
    };
    return tx;
  })
);

vi.mock("./index", () => ({ getDb }));

// Import after mock
import { users } from "../../drizzle/schema";
import { entitlementLedger } from "../../drizzle/schema";
import {
  grantPartnerLifetimeVip,
  isPartnerLifetimeVip,
  PARTNER_VIP_EMAIL,
  PARTNER_VIP_ENTITLEMENT_KEY,
} from "./users";

describe("grantPartnerLifetimeVip", () => {
  beforeEach(() => {
    state.user.subscriptionPlan = "none";
    state.user.subscriptionStatus = "none";
    state.user.role = "user";
    state.ledgerInserts = [];
    state.grantCalled = false;
    vi.mocked(getDb).mockImplementation(async () => {
      const tx = {
        update: () => ({
          set: (values: Record<string, unknown>) => ({
            where: async () => {
              if (values.subscriptionPlan === "lifetime") {
                state.user.subscriptionPlan = "lifetime";
                state.user.subscriptionStatus = "active";
                state.user.role = "user";
                state.grantCalled = true;
              }
              return [{ affectedRows: 1 }];
            },
          }),
        }),
        insert: () => ({
          values: async (data: Record<string, unknown>) => {
            state.ledgerInserts.push({
              userId: data.userId,
              entitlementKey: data.entitlementKey,
              status: data.status,
            });
            return [{ insertId: 1001 }];
          },
        }),
        select: () => ({
          from: (table: any) => {
            if (table === users) {
              return {
                where: () => ({
                  limit: async () => [state.user],
                }),
              };
            }
            if (table === entitlementLedger) {
              return {
                where: () => ({
                  limit: async () =>
                    state.ledgerInserts.filter(
                      (l) =>
                        l.userId === state.user.id &&
                        l.entitlementKey === "partner_lifetime_vip" &&
                        l.status === "active"
                    ),
                }),
              };
            }
            return {
              where: () => ({
                limit: async () => [],
              }),
            };
          },
        }),
        transaction: async (callback: (tx: unknown) => Promise<unknown>) => {
          return await callback(tx);
        },
      };
      return tx;
    });
  });

  it("udělí trvalé partnerské VIP existujícímu uživateli", async () => {
    const result = await grantPartnerLifetimeVip(PARTNER_VIP_EMAIL);

    expect(result).not.toBeNull();
    expect(result!.userId).toBe(42);
    expect(result!.email).toBe("ales.balada@gmail.com");
    expect(result!.subscriptionPlan).toBe("lifetime");
    expect(result!.subscriptionStatus).toBe("active");
    expect(result!.role).toBe("user");
    expect(result!.ledgerEntryId).toBe(1001);

    expect(state.user.subscriptionPlan).toBe("lifetime");
    expect(state.user.subscriptionStatus).toBe("active");
    expect(state.user.role).toBe("user");
    expect(state.grantCalled).toBe(true);
    expect(state.ledgerInserts.length).toBe(1);
    expect(state.ledgerInserts[0].entitlementKey).toBe(PARTNER_VIP_ENTITLEMENT_KEY);
    expect(state.ledgerInserts[0].status).toBe("active");
  });

  it("vrátí null, pokud uživatel s e-mailem neexistuje", async () => {
    vi.mocked(getDb).mockImplementation(async () => {
      const tx = {
        update: () => ({
          set: () => ({
            where: async () => [{ affectedRows: 0 }],
          }),
        }),
        insert: () => ({ values: async () => [{ insertId: 0 }] }),
        select: () => ({
          from: () => ({
            where: () => ({
              limit: async () => [],
            }),
          }),
        }),
        transaction: async (callback: (tx: unknown) => Promise<unknown>) =>
          callback(tx),
      };
      return tx;
    });

    const result = await grantPartnerLifetimeVip("neexistujici@example.cz");
    expect(result).toBeNull();
  });
});

describe("isPartnerLifetimeVip", () => {
  beforeEach(() => {
    state.user.subscriptionPlan = "none";
    state.user.subscriptionStatus = "none";
    state.user.role = "user";
    state.ledgerInserts = [];
    vi.mocked(getDb).mockImplementation(async () => {
      const tx = {
        update: () => ({
          set: () => ({
            where: async () => [{ affectedRows: 1 }],
          }),
        }),
        insert: () => ({ values: async () => [{ insertId: 0 }] }),
        select: () => ({
          from: (table: any) => {
            if (table === users) {
              return {
                where: () => ({
                  limit: async () => [state.user],
                }),
              };
            }
            if (table === entitlementLedger) {
              return {
                where: () => ({
                  limit: async () =>
                    state.ledgerInserts.filter(
                      (l) =>
                        l.userId === state.user.id &&
                        l.entitlementKey === "partner_lifetime_vip" &&
                        l.status === "active"
                    ),
                }),
              };
            }
            return {
              where: () => ({
                limit: async () => [],
              }),
            };
          },
        }),
        transaction: async (callback: (tx: unknown) => Promise<unknown>) => {
          return await callback(tx);
        },
      };
      return tx;
    });
  });

  it("vrátí true, když má uživatel aktivní partnerské VIP", async () => {
    state.user.subscriptionPlan = "lifetime";
    state.user.subscriptionStatus = "active";
    state.ledgerInserts.push({
      userId: 42,
      entitlementKey: PARTNER_VIP_ENTITLEMENT_KEY,
      status: "active",
    });

    const result = await isPartnerLifetimeVip(42);
    expect(result).toBe(true);
  });

  it("vrátí false, když nemá uživatel lifetime plán", async () => {
    state.user.subscriptionPlan = "monthly";
    state.user.subscriptionStatus = "active";
    state.ledgerInserts.push({
      userId: 42,
      entitlementKey: PARTNER_VIP_ENTITLEMENT_KEY,
      status: "active",
    });

    const result = await isPartnerLifetimeVip(42);
    expect(result).toBe(false);
  });

  it("vrátí false, když chybí záznam v entitlement ledgeru", async () => {
    state.user.subscriptionPlan = "lifetime";
    state.user.subscriptionStatus = "active";

    const result = await isPartnerLifetimeVip(42);
    expect(result).toBe(false);
  });

  it("vrátí false pro neexistujícího uživatele", async () => {
    const result = await isPartnerLifetimeVip(99999);
    expect(result).toBe(false);
  });
});
