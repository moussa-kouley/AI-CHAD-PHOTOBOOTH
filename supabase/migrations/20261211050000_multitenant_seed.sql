-- Seed plans, feature flags, and default super admin (password: ChangeMeSuperAdmin1!)
-- bcrypt hash generated for ChangeMeSuperAdmin1!

INSERT INTO feature_flags (id, key, name, description, category, "isActive", "createdAt")
VALUES
  ('feat_camera', 'camera', 'Camera capture', 'Allow live camera on kiosk', 'capture', true, NOW()),
  ('feat_upload', 'upload', 'Upload capture', 'Allow photo upload on kiosk', 'capture', true, NOW()),
  ('feat_video', 'video', 'Video generation', 'Allow AI video souvenirs', 'media', true, NOW()),
  ('feat_frames_create', 'frames_create', 'Create frames', 'Upload/create custom frames', 'frames', true, NOW()),
  ('feat_frames_use', 'frames_use', 'Use frames', 'Apply branded frames to outputs', 'frames', true, NOW()),
  ('feat_prompts_customize', 'prompts_customize', 'Customize prompts', 'Create/edit custom looks', 'prompts', true, NOW()),
  ('feat_prompts_system', 'prompts_system', 'System prompts', 'Use platform system looks', 'prompts', true, NOW()),
  ('feat_credits_spend', 'credits_spend', 'Spend credits', 'Deduct credits on generation', 'billing', true, NOW()),
  ('feat_customer_portal', 'customer_portal', 'Customer portal', 'End-guest account gallery', 'portal', true, NOW()),
  ('feat_booth_create', 'booth_create', 'Create booths', 'Open new photobooths', 'studio', true, NOW()),
  ('feat_members_manage', 'members_manage', 'Manage members', 'Invite and manage workspace members', 'studio', true, NOW())
ON CONFLICT (key) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  "isActive" = true;

INSERT INTO plans (id, key, name, description, "creditsGrant", "isActive", "sortOrder", "createdAt")
VALUES
  ('plan_free', 'free', 'Free', 'Starter booth with camera + upload and system looks', 40, true, 0, NOW()),
  ('plan_pro', 'pro', 'Pro', 'Custom prompts, frames, video, members', 200, true, 1, NOW()),
  ('plan_enterprise', 'enterprise', 'Enterprise', 'All capabilities unlocked', 1000, true, 2, NOW())
ON CONFLICT (key) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  "creditsGrant" = EXCLUDED."creditsGrant",
  "isActive" = true,
  "sortOrder" = EXCLUDED."sortOrder";

-- Free plan features
INSERT INTO plan_features (id, "planId", "featureId", enabled)
SELECT 'pf_free_' || f.key, p.id, f.id, true
FROM plans p
JOIN feature_flags f ON f.key IN ('camera','upload','frames_use','prompts_system','booth_create','customer_portal')
WHERE p.key = 'free'
ON CONFLICT ("planId", "featureId") DO UPDATE SET enabled = true;

-- Pro plan features
INSERT INTO plan_features (id, "planId", "featureId", enabled)
SELECT 'pf_pro_' || f.key, p.id, f.id, true
FROM plans p
JOIN feature_flags f ON f.key IN (
  'camera','upload','video','frames_create','frames_use','prompts_customize','prompts_system',
  'credits_spend','customer_portal','booth_create','members_manage'
)
WHERE p.key = 'pro'
ON CONFLICT ("planId", "featureId") DO UPDATE SET enabled = true;

-- Enterprise = all features
INSERT INTO plan_features (id, "planId", "featureId", enabled)
SELECT 'pf_ent_' || f.key, p.id, f.id, true
FROM plans p
CROSS JOIN feature_flags f
WHERE p.key = 'enterprise'
ON CONFLICT ("planId", "featureId") DO UPDATE SET enabled = true;

-- Link existing workspaces to free plan when missing
UPDATE workspaces w
SET "planId" = p.id, plan = 'free'
FROM plans p
WHERE p.key = 'free' AND w."planId" IS NULL;

-- Super admin user (email superadmin@abbaly.local / ChangeMeSuperAdmin1!)
-- Hash from bcryptjs cost 12 for ChangeMeSuperAdmin1!
INSERT INTO users (id, email, "passwordHash", name, "platformRole", "isActive", "isCustomer", "createdAt")
VALUES (
  'user_superadmin',
  'superadmin@abbaly.local',
  '$2b$12$ONpQilUSmSl8Q2L9LNIkK.xX2ZDbg8q/NGOc6Q6OIvlLuC/ZfAoKq',
  'Super Admin',
  'platform',
  true,
  true,
  NOW()
)
ON CONFLICT (email) DO UPDATE SET
  "platformRole" = 'platform',
  "isActive" = true,
  "isCustomer" = true;
