import { prisma } from "./db";
import { AppError } from "./errors";
import { FEATURE_KEYS, resolveFeatures, featureEnabled } from "./features";

export async function spendCredits(workspaceId: string, amount: number, reason: string, refId?: string) {
  if (amount <= 0) return;
  const features = await resolveFeatures({ workspaceId });
  if (!featureEnabled(features, FEATURE_KEYS.credits_spend)) {
    // Feature off = open floor (legacy DARY behaviour)
    return;
  }
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace || !workspace.isActive) throw new AppError(403, "Workspace inactive", "WORKSPACE_INACTIVE");
  if (workspace.credits < amount) throw new AppError(402, "Not enough credits", "NO_CREDITS");
  await prisma.$transaction([
    prisma.workspace.update({
      where: { id: workspaceId },
      data: { credits: { decrement: amount } },
    }),
    prisma.creditLedger.create({
      data: { workspaceId, delta: -amount, reason, refId },
    }),
  ]);
}

export async function refundCredits(workspaceId: string, amount: number, reason: string, refId?: string) {
  if (amount <= 0) return;
  await prisma.$transaction([
    prisma.workspace.update({
      where: { id: workspaceId },
      data: { credits: { increment: amount } },
    }),
    prisma.creditLedger.create({
      data: { workspaceId, delta: amount, reason, refId },
    }),
  ]);
}

export function creditCost(kind: "photo" | "video") {
  return kind === "video" ? 3 : 1;
}

export async function grantCredits(workspaceId: string, amount: number, reason: string, refId?: string) {
  if (amount <= 0) return;
  await prisma.$transaction([
    prisma.workspace.update({
      where: { id: workspaceId },
      data: { credits: { increment: amount } },
    }),
    prisma.creditLedger.create({
      data: { workspaceId, delta: amount, reason, refId },
    }),
  ]);
}
