import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { closeAccount, notifyClosure } from "@/lib/refunds";

// refund=false only for closure due to fraud or a reversed payment (Terms, "Closing by us").
const schema = z.object({ refund: z.boolean() });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const result = await closeAccount(id, {
    refund: parsed.data.refund,
    reason: parsed.data.refund ? "closed by company" : "closed by company: fraud or reversed payment",
  });
  if (!result) return NextResponse.json({ error: "User not found or already closed" }, { status: 409 });
  await notifyClosure(result, true).catch((e) => console.error("[close] mail failed", e));

  return NextResponse.json({ ok: true, refunds: result.refunds.length });
}
