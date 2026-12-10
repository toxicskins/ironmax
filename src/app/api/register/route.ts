import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { WELCOME_POINTS } from "@/lib/company";

const schema = z.object({ email: z.string().email(), password: z.string().min(8) });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  const email = parsed.data.email.toLowerCase().trim();

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: "Email already registered" }, { status: 409 });

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await prisma.user.create({
    data: {
      email, passwordHash,
      wallet: { create: { coins: WELCOME_POINTS } },
      // Logged as BONUS (not DEPOSIT) so welcome Points can never qualify for a refund.
      transactions: { create: { type: "BONUS", coinsDelta: WELCOME_POINTS, note: "Welcome Points" } },
    },
  });
  return NextResponse.json({ id: user.id, email: user.email });
}
