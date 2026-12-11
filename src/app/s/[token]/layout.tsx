import type { Metadata } from "next";
import { env } from "@/lib/env";
import { BRAND } from "@/lib/brand";
import { copy } from "@/lib/kiosk-copy";
import { readEventSession } from "@/lib/event-guest";
import { ACTIVE_PRINT_PROFILE } from "@/lib/print-profile";
import { getBoothPrintProfileByToken } from "@/lib/print-settings";

type Props = { params: Promise<{ token: string }> };

function abs(path: string) {
  return `${env.APP_URL.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  let title = copy.entering.fr;
  let image: string | undefined;
  let width = ACTIVE_PRINT_PROFILE.widthPx;
  let height = ACTIVE_PRINT_PROFILE.heightPx;

  const local = await readEventSession(token);
  if (local) {
    const photo = local.generations.find((item) => item.kind === "photo" && (item.brandedPath || item.outputPath));
    const still = photo?.brandedPath || photo?.outputPath;
    image = still ? abs(`/api/media/${still}`) : undefined;
    title = photo?.promptTitle || title;
    try {
      const profile = await getBoothPrintProfileByToken(local.booth.publicToken);
      width = profile.widthPx;
      height = profile.heightPx;
    } catch {
      /* env/default profile */
    }
  }

  const description = copy.defaultSubtitle.fr;
  const url = abs(`/s/${token}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      locale: "fr_TD",
      type: "website",
      siteName: BRAND.name,
      url,
      images: image
        ? [
            {
              url: image,
              width,
              height,
              type: "image/jpeg",
              alt: title,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : [],
    },
    appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: title.slice(0, 12) },
  };
}

export default function SouvenirLayout({ children }: { children: React.ReactNode }) {
  return children;
}
