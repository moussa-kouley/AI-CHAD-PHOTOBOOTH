import { prisma } from "@/lib/db";
import { requireCustomer } from "@/lib/auth";
import { jsonError, AppError } from "@/lib/errors";
import { writeAudit } from "@/lib/features";
import { readEventSession } from "@/lib/event-guest";
import { ensureEventBooth } from "@/lib/event-booth";
import { z } from "zod";

export async function GET() {
  try {
    const { user } = await requireCustomer();
    const sessions = await prisma.session.findMany({
      where: {
        OR: [{ customerUserId: user.id }, { email: user.email }],
      },
      include: {
        booth: { select: { name: true, publicToken: true } },
        generations: {
          orderBy: { createdAt: "desc" },
          take: 6,
          select: {
            id: true,
            kind: true,
            status: true,
            promptTitle: true,
            brandedPath: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 40,
    });

    // Claim any email matches not yet linked
    await prisma.session.updateMany({
      where: { email: user.email, customerUserId: null },
      data: { customerUserId: user.id },
    });

    return Response.json({
      sessions: sessions.map((s) => ({
        id: s.id,
        shareToken: s.shareToken,
        sharePath: `/s/${s.shareToken}`,
        booth: s.booth.name,
        createdAt: s.createdAt,
        generations: s.generations.map((g) => ({
          ...g,
          image: g.brandedPath ? `/api/media/${g.brandedPath}` : null,
        })),
      })),
    });
  } catch (error) {
    return jsonError(error);
  }
}

const linkSchema = z.object({
  shareToken: z.string().min(6),
});

/** Claim a guest share session into the customer account. */
export async function POST(request: Request) {
  try {
    const { user } = await requireCustomer();
    const body = linkSchema.parse(await request.json());
    const token = body.shareToken.trim();

    let session = await prisma.session.findUnique({ where: { shareToken: token } });
    if (!session) {
      const event = await readEventSession(token);
      if (!event) throw new AppError(404, "Session not found", "NOT_FOUND");
      const booth = await ensureEventBooth(event.booth.publicToken);
      session = await prisma.session.create({
        data: {
          id: event.id,
          boothId: booth.id,
          shareToken: event.shareToken,
          status: event.status,
          email: event.email || user.email,
          sourcePath: event.sourcePath,
          offlineId: event.offlineId,
          customerUserId: user.id,
          generations: {
            create: event.generations.map((g) => ({
              id: g.id,
              boothId: booth.id,
              kind: g.kind,
              status: g.status,
              promptTitle: g.promptTitle,
              promptBody: g.promptBody,
              inputPath: g.inputPath,
              outputPath: g.outputPath,
              brandedPath: g.brandedPath,
              error: g.error,
            })),
          },
        },
      });
    } else {
      session = await prisma.session.update({
        where: { id: session.id },
        data: {
          customerUserId: user.id,
          email: session.email || user.email,
        },
      });
    }

    await writeAudit({
      actorId: user.id,
      action: "customer.link_session",
      entityType: "session",
      entityId: session.id,
    });
    return Response.json({ ok: true, sessionId: session.id });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const { user } = await requireCustomer();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new AppError(400, "Missing id", "BAD_REQUEST");
    const session = await prisma.session.findFirst({
      where: { id, customerUserId: user.id },
    });
    if (!session) throw new AppError(404, "Not found", "NOT_FOUND");
    await prisma.session.update({
      where: { id },
      data: { customerUserId: null },
    });
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
