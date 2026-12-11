import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "lumen-dev-secret-change-in-production-32");

type Payload = {
  userId?: string;
  workspaceId?: string;
  platformRole?: string;
  accountKind?: string;
  role?: string;
};

async function readPayload(request: NextRequest): Promise<Payload | null> {
  const token = request.cookies.get("lumen_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as Payload;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isSuper = path.startsWith("/super");
  const isApp = path.startsWith("/app");
  const isAccount = path.startsWith("/account");
  if (!isSuper && !isApp && !isAccount) return NextResponse.next();

  const payload = await readPayload(request);
  if (!payload?.userId) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", path);
    return NextResponse.redirect(login);
  }

  if (isSuper && payload.platformRole !== "platform") {
    return NextResponse.redirect(new URL(payload.accountKind === "customer" ? "/account" : "/app", request.url));
  }

  if (isApp && payload.accountKind === "customer" && !payload.workspaceId && payload.platformRole !== "platform") {
    return NextResponse.redirect(new URL("/account", request.url));
  }

  if (isAccount && payload.platformRole === "platform") {
    // Super admins may open customer portal; allow.
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/super/:path*", "/account/:path*"],
};
