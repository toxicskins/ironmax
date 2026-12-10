import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { REFUND_WINDOW_DAYS } from "@/lib/company";

type Db = PrismaClient | Prisma.TransactionClient;

/**
 * Time of the player's most recent game activity, or null if they never played. Every stake
 * (including later raises/doubles in multi-step games) writes a BET transaction and every payout
 * a WIN, so those catch play that continues after a round started. A round that is still open
 * counts as "now", since it can keep running after a purchase.
 */
export async function lastRoundAt(userId: string, db: Db = prisma): Promise<Date | null> {
  const active = { where: { userId, status: "active" }, select: { id: true } };
  const open = await Promise.all([
    db.minesRound.findFirst(active),
    db.blackjackRound.findFirst(active),
    db.towerRound.findFirst(active),
    db.hiLoRound.findFirst(active),
    db.baccaratRound.findFirst(active),
    db.holdemRound.findFirst(active),
  ]);
  if (open.some((r) => r !== null)) return new Date(8640000000000000); // blocks every purchase

  const q = { where: { userId }, orderBy: { createdAt: "desc" as const }, select: { createdAt: true } };
  const rows = await Promise.all([
    db.transaction.findFirst({ ...q, where: { userId, type: { in: ["BET", "WIN"] } } }),
    db.bet.findFirst(q),
    db.minesRound.findFirst(q),
    db.blackjackRound.findFirst(q),
    db.towerRound.findFirst(q),
    db.hiLoRound.findFirst(q),
    db.baccaratRound.findFirst(q),
    db.holdemRound.findFirst(q),
  ]);
  const times = rows.filter((r) => r !== null).map((r) => r!.createdAt.getTime());
  return times.length ? new Date(Math.max(...times)) : null;
}

export type RefundablePurchase = { id: string; createdAt: Date; coins: number; eurAmount: number };

/**
 * Purchases that qualify under the Refund Policy right now:
 *  - a completed DEPOSIT made within the last REFUND_WINDOW_DAYS and not already refunded;
 *  - no game round of any kind has been played since that purchase (one timestamp check —
 *    which purchase's Points a round "used" doesn't matter);
 *  - the balance still covers its Points. Checked newest first and cumulatively, so if the
 *    balance can't cover every qualifying purchase the oldest ones drop out first.
 * Welcome Points (BONUS) and Points won in games are never refundable: only DEPOSIT rows count.
 */
export async function refundablePurchases(userId: string, db: Db = prisma, now = new Date()): Promise<RefundablePurchase[]> {
  const since = new Date(now.getTime() - REFUND_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const [deposits, lastRound, wallet] = await Promise.all([
    db.transaction.findMany({
      where: { userId, type: "DEPOSIT", status: "COMPLETED", refundStatus: null, createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
    }),
    lastRoundAt(userId, db),
    db.wallet.findUnique({ where: { userId } }),
  ]);

  let remaining = wallet?.coins ?? 0;
  const result: RefundablePurchase[] = [];
  for (const d of deposits) {
    // Transaction.createdAt is when checkout started, slightly before the Points were credited,
    // so any round played while the payment was processing also counts — errs on the strict side.
    if (lastRound && lastRound >= d.createdAt) break; // older purchases are blocked too
    if (d.coinsDelta > remaining) break;
    remaining -= d.coinsDelta;
    result.push({ id: d.id, createdAt: d.createdAt, coins: d.coinsDelta, eurAmount: Number(d.eurAmount ?? 0) });
  }
  return result;
}

/**
 * Closes an account: queues qualifying purchases for a card refund (unless `refund` is false —
 * closure for fraud or a reversed payment), forfeits every other Point and blocks sign-in.
 * The card refund itself is sent by an admin in PayNet; the deposit row shows "REQUESTED" until then.
 */
export async function closeAccount(userId: string, opts: { refund: boolean; reason: string }) {
  return prisma.$transaction(async (db) => {
    // Claim the closure first: only one concurrent request can flip closedAt from null, so two
    // simultaneous close requests can't both queue refunds.
    const claimed = await db.user.updateMany({ where: { id: userId, closedAt: null }, data: { closedAt: new Date() } });
    if (claimed.count === 0) return null;
    // Lock the wallet row so a purchase credit or game debit can't change the balance between the
    // eligibility check below and zeroing it.
    await db.$queryRaw`SELECT id FROM "Wallet" WHERE "userId" = ${userId} FOR UPDATE`;
    const user = await db.user.findUnique({ where: { id: userId }, include: { wallet: true } });
    if (!user) return null;

    const refunds = opts.refund ? await refundablePurchases(userId, db) : [];
    const refundedCoins = refunds.reduce((s, r) => s + r.coins, 0);
    const balance = user.wallet?.coins ?? 0;
    const forfeited = balance - refundedCoins;

    for (const r of refunds) {
      const marked = await db.transaction.updateMany({ where: { id: r.id, refundStatus: null }, data: { refundStatus: "REQUESTED" } });
      if (marked.count === 0) throw new Error(`Purchase ${r.id} was already queued for refund`);
      await db.transaction.create({
        data: { userId, type: "REFUND", coinsDelta: -r.coins, eurAmount: r.eurAmount, note: `Refund queued on account closure for purchase ${r.id}` },
      });
    }
    if (forfeited !== 0) {
      await db.transaction.create({
        data: { userId, type: "ADMIN_ADJUST", coinsDelta: -forfeited, note: `Points forfeited on account closure (${opts.reason})` },
      });
    }
    await db.wallet.updateMany({ where: { userId }, data: { coins: 0 } });

    return { email: user.email, refunds, forfeited };
  });
}

/** Emails the player a closure confirmation and the support inbox the refunds to send in PayNet. */
export async function notifyClosure(result: NonNullable<Awaited<ReturnType<typeof closeAccount>>>, byCompany: boolean) {
  const { sendMail } = await import("@/lib/mail");
  const { COMPANY } = await import("@/lib/company");
  const total = result.refunds.reduce((s, r) => s + r.eurAmount, 0);
  const list = result.refunds
    .map((r) => `<li>Purchase ${r.id} of ${r.createdAt.toISOString().slice(0, 10)}: €${r.eurAmount.toFixed(2)} (${r.coins} Points)</li>`)
    .join("");

  await sendMail({
    to: result.email,
    subject: "Your IRONMAX account is closed",
    html: `
      <p>${byCompany ? "We have closed your IRONMAX account." : "Your IRONMAX account is now closed, as you asked."}</p>
      ${result.refunds.length
        ? `<p>These purchases qualify for a refund under our Refund Policy. We refund €${total.toFixed(2)} to the card you paid with within 5 business days:</p><ul>${list}</ul>`
        : "<p>No purchases qualified for a refund under our Refund Policy.</p>"}
      <p>Any other Points have been removed from your balance. Questions? Reply to ${COMPANY.email}.</p>
    `,
  });

  if (result.refunds.length) {
    await sendMail({
      to: COMPANY.email,
      subject: `Refund to send: ${result.email} — €${total.toFixed(2)}`,
      html: `<p>Account ${result.email} was closed ${byCompany ? "by an admin" : "by the player"}. Send these card refunds in PayNet, then mark each one "Refunded" in /admin:</p><ul>${list}</ul>`,
    });
  }
}
