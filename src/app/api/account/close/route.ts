import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { closeAccount, notifyClosure } from "@/lib/refunds";

const schema = z.object({ password: z.string().min(1) });

/** Player-initiated closure. Qualifying purchases are queued for refund automatically. */
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter your password to confirm" }, { status: 400 });

  const userId = (session.user as { id: string }).id;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ error: "Password is incorrect" }, { status: 400 });
  }

  const result = await closeAccount(userId, { refund: true, reason: "closed by player" });
  if (!result) return NextResponse.json({ error: "Account is already closed" }, { status: 409 });
  await notifyClosure(result, false).catch((e) => console.error("[close] mail failed", e));

  return NextResponse.json({
    ok: true,
    refunds: result.refunds.map((r) => ({ eurAmount: r.eurAmount, coins: r.coins })),
  });
}
