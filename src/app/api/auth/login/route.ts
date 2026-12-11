import { prisma } from "@/lib/db";
import { createSession, sessionForUser, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { AppError, jsonError } from "@/lib/errors";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { apiCopy } from "@/lib/studio-copy";

export async function POST(request: Request) {
  try {
    rateLimit(`login:${clientIp(request)}`, 12);
    const body = loginSchema.parse(await request.json());
    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
    });
    if (!user || !user.isActive || !(await verifyPassword(body.password, user.passwordHash))) {
      throw new AppError(401, apiCopy.badCredentials, "BAD_CREDENTIALS");
    }
    const payload = await sessionForUser(user.id);
    await createSession(payload);
    const redirectTo =
      payload.platformRole === "platform"
        ? "/super"
        : payload.accountKind === "customer" && !payload.workspaceId
          ? "/account"
          : "/app";
    return Response.json({ ok: true, redirectTo, platformRole: payload.platformRole, accountKind: payload.accountKind });
  } catch (error) {
    return jsonError(error);
  }
}
