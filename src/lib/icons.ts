import {
  Activity,
  Baby,
  Bone,
  Brain,
  Ear,
  Eye,
  HeartPulse,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  "general-medicine": Stethoscope,
  cardiology: HeartPulse,
  dermatology: Sparkles,
  neurology: Brain,
  pediatrics: Baby,
  orthopedics: Bone,
  psychiatry: Brain,
  gynecology: Baby,
  ent: Ear,
  ophthalmology: Eye,
};

export function departmentIcon(slug: string | null | undefined, fallback?: string | null): LucideIcon {
  if (slug && ICON_MAP[slug]) return ICON_MAP[slug];
  const key = (fallback ?? "").toLowerCase();
  if (key.includes("heart") || key.includes("cardio")) return HeartPulse;
  if (key.includes("brain") || key.includes("neuro") || key.includes("psych")) return Brain;
  if (key.includes("eye")) return Eye;
  if (key.includes("ear") || key.includes("ent")) return Ear;
  if (key.includes("bone") || key.includes("ortho")) return Bone;
  if (key.includes("child") || key.includes("baby") || key.includes("pedi") || key.includes("gyn")) return Baby;
  return Activity;
}
