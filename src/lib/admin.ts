import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * Sessions are JWTs that live up to 30 days, so the role inside the token can be stale.
 * Re-read the user on every admin request: a closed or demoted admin loses access at once.
 */
export async function requireAdmin() {
  const session = await auth();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!session || !userId) return null;
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true, closedAt: true } });
  if (!user || user.closedAt || user.role !== "ADMIN") return null;
  return session;
}
