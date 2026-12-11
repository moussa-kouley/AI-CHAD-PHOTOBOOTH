import { prisma } from "@/lib/db";
import { createSession, hashPassword } from "@/lib/auth";
import { customerRegisterSchema } from "@/lib/validators";
import { jsonError, AppError } from "@/lib/errors";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { writeAudit } from "@/lib/features";

export async function POST(request: Request) {
  try {
    rateLimit(`customer-register:${clientIp(request)}`, 8);
    const body = customerRegisterSchema.parse(await request.json());
    const email = body.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      if (!existing.isCustomer) {
        await prisma.user.update({
          where: { id: existing.id },
          data: { isCustomer: true },
        });
        await createSession({
          userId: existing.id,
          workspaceId: "",
          role: "customer",
          platformRole: (existing.platformRole as "platform" | "none") || "none",
          accountKind: "customer",
        });
        return Response.json({ ok: true, redirectTo: "/account" });
      }
      throw new AppError(409, "Email already registered", "EMAIL_TAKEN");
    }

    const user = await prisma.user.create({
      data: {
        email,
        name: body.name,
        passwordHash: await hashPassword(body.password),
        isCustomer: true,
        platformRole: "none",
      },
    });

    await createSession({
      userId: user.id,
      workspaceId: "",
      role: "customer",
      platformRole: "none",
      accountKind: "customer",
    });
    await writeAudit({
      actorId: user.id,
      action: "customer.register",
      entityType: "user",
      entityId: user.id,
    });
    return Response.json({ ok: true, redirectTo: "/account" });
  } catch (error) {
    return jsonError(error);
  }
}
