import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SYSTEM_PROMPTS } from "../src/lib/prompts";
import { DEFAULT_FEATURES } from "../src/lib/features";

const prisma = new PrismaClient();

const PLAN_KEYS = [
  {
    key: "free",
    name: "Free",
    description: "Starter booth with camera + upload and system looks",
    creditsGrant: 40,
    sortOrder: 0,
    features: [
      "camera",
      "upload",
      "frames_use",
      "prompts_system",
      "booth_create",
      "customer_portal",
    ],
  },
  {
    key: "pro",
    name: "Pro",
    description: "Custom prompts, frames, video, members",
    creditsGrant: 200,
    sortOrder: 1,
    features: [
      "camera",
      "upload",
      "video",
      "frames_create",
      "frames_use",
      "prompts_customize",
      "prompts_system",
      "credits_spend",
      "customer_portal",
      "booth_create",
      "members_manage",
    ],
  },
  {
    key: "enterprise",
    name: "Enterprise",
    description: "All capabilities unlocked",
    creditsGrant: 1000,
    sortOrder: 2,
    features: DEFAULT_FEATURES.map((f) => f.key),
  },
] as const;

async function main() {
  await prisma.prompt.deleteMany({ where: { scope: "system" } });
  await prisma.prompt.createMany({
    data: SYSTEM_PROMPTS.map((prompt) => ({
      scope: "system",
      category: prompt.category,
      title: prompt.title,
      body: prompt.body,
      videoHint: prompt.videoHint,
      isActive: true,
    })),
  });

  for (const feature of DEFAULT_FEATURES) {
    await prisma.featureFlag.upsert({
      where: { key: feature.key },
      create: feature,
      update: {
        name: feature.name,
        description: feature.description,
        category: feature.category,
        isActive: true,
      },
    });
  }

  const flags = await prisma.featureFlag.findMany();
  const flagByKey = Object.fromEntries(flags.map((f) => [f.key, f]));

  for (const plan of PLAN_KEYS) {
    const row = await prisma.plan.upsert({
      where: { key: plan.key },
      create: {
        key: plan.key,
        name: plan.name,
        description: plan.description,
        creditsGrant: plan.creditsGrant,
        sortOrder: plan.sortOrder,
        isActive: true,
      },
      update: {
        name: plan.name,
        description: plan.description,
        creditsGrant: plan.creditsGrant,
        sortOrder: plan.sortOrder,
        isActive: true,
      },
    });
    for (const key of plan.features) {
      const feature = flagByKey[key];
      if (!feature) continue;
      await prisma.planFeature.upsert({
        where: { planId_featureId: { planId: row.id, featureId: feature.id } },
        create: { planId: row.id, featureId: feature.id, enabled: true },
        update: { enabled: true },
      });
    }
  }

  const superEmail = (process.env.SUPER_ADMIN_EMAIL || "superadmin@abbaly.local").toLowerCase();
  const superPassword = process.env.SUPER_ADMIN_PASSWORD || "ChangeMeSuperAdmin1!";
  const hash = await bcrypt.hash(superPassword, 12);
  await prisma.user.upsert({
    where: { email: superEmail },
    create: {
      email: superEmail,
      name: "Super Admin",
      passwordHash: hash,
      platformRole: "platform",
      isActive: true,
      isCustomer: true,
    },
    update: {
      platformRole: "platform",
      isActive: true,
      isCustomer: true,
      passwordHash: hash,
    },
  });

  // Link existing workspaces missing planId to free plan
  const free = await prisma.plan.findUnique({ where: { key: "free" } });
  if (free) {
    await prisma.workspace.updateMany({
      where: { planId: null },
      data: { planId: free.id, plan: "free" },
    });
  }

  console.log(`Seeded prompts, features, plans, super admin (${superEmail})`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
