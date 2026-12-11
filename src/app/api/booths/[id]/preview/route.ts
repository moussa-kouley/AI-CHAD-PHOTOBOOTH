import sharp from "sharp";
import { requireBoothAccess } from "@/lib/auth";
import { brandSchema, composeBrandedStill, parseBrand } from "@/lib/branding";
import { jsonError } from "@/lib/errors";
import { env } from "@/lib/env";
import { prisma } from "@/lib/db";
import { getBoothPrintProfile } from "@/lib/print-settings";
import { ACTIVE_PRINT_PROFILE, type PrintProfile } from "@/lib/print-profile";
import { readStored } from "@/lib/storage";

async function syntheticGuest(profile: PrintProfile = ACTIVE_PRINT_PROFILE) {
  const W = profile.widthPx;
  const H = profile.heightPx;
  const svg = Buffer.from(`
    <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="key" cx="50%" cy="30%" r="48%">
          <stop offset="0%" stop-color="#f0d4b0"/>
          <stop offset="42%" stop-color="#c49a72"/>
          <stop offset="100%" stop-color="#1c1410"/>
        </radialGradient>
      </defs>
      <rect width="${W}" height="${H}" fill="#120e0c"/>
      <rect y="${Math.round(H * 0.56)}" width="${W}" height="${Math.round(H * 0.44)}" fill="#1a1614"/>
      <ellipse cx="${Math.round(W / 2)}" cy="${Math.round(H * 0.385)}" rx="${Math.round(W * 0.26)}" ry="${Math.round(H * 0.25)}" fill="url(#key)"/>
    </svg>`);
  return sharp(svg).jpeg({ quality: 90 }).toBuffer();
}

async function proofSource(boothId: string, profile: PrintProfile) {
  const latest = await prisma.generation.findFirst({
    where: { boothId, kind: "photo", status: "ready", outputPath: { not: null } },
    orderBy: { createdAt: "desc" },
    select: { outputPath: true, promptTitle: true },
  });
  if (latest?.outputPath) {
    return { buffer: await readStored(latest.outputPath), themeTitle: latest.promptTitle };
  }
  return { buffer: await syntheticGuest(profile), themeTitle: "Proof guest" };
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { booth } = await requireBoothAccess(id);
    const contentType = request.headers.get("content-type") || "";
    let brand = parseBrand(booth.brand);
    let printProfile = await getBoothPrintProfile(booth);

    if (contentType.includes("application/json")) {
      const body = await request.json().catch(() => ({}));
      if (body.brand) brand = brandSchema.parse(body.brand);
      if (body.printSettings) {
        const { resolvePrintProfile, parsePrintSettings } = await import("@/lib/print-profile");
        printProfile = resolvePrintProfile({
          ...parsePrintSettings(booth.printSettings),
          ...body.printSettings,
        });
      }
    }

    const source = await proofSource(booth.id, printProfile);
    const branded = await composeBrandedStill(source.buffer, brand, `${env.APP_URL}/s/preview`, {
      themeTitle: brand.subtitle || source.themeTitle,
      dateLabel: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase(),
      printProfile,
    });
    return new Response(new Uint8Array(branded), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" },
    });
  } catch (error) {
    return jsonError(error);
  }
}
