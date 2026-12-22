"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { HealthChat } from "@/components/ai-assistant/health-chat";

export default function AiAssistantPage() {
  return (
    <AuthGuard>
      <HealthChat />
    </AuthGuard>
  );
}
