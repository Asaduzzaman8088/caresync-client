"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  HeartPulse,
  Loader2,
  Send,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { apiPost } from "@/lib/api";
import { extractErrorMessage } from "@/lib/utils";
import type { AiResult } from "@/types";
import { AuthGuard } from "@/components/auth/auth-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/field";

interface HistoryEntry {
  role: "user" | "assistant";
  content: string;
}

interface ConversationItem {
  role: "user" | "assistant";
  text: string;
  result?: AiResult;
}

const URGENCY_STYLES: Record<
  AiResult["urgency"],
  { badge: "danger" | "warning" | "brand" | "mint"; panel: string; label: string }
> = {
  Emergency: {
    badge: "danger",
    panel: "border-red-200 bg-red-50 text-red-900",
    label: "Emergency warning",
  },
  Urgent: {
    badge: "warning",
    panel: "border-amber-200 bg-amber-50 text-amber-900",
    label: "Prompt attention advised",
  },
  Routine: {
    badge: "brand",
    panel: "border-brand-200 bg-brand-50 text-brand-900",
    label: "Routine consultation suggested",
  },
  "Self-care": {
    badge: "mint",
    panel: "border-mint-200 bg-mint-50 text-mint-900",
    label: "General self-care information",
  },
};

function AssistantWorkspace() {
  const [profile, setProfile] = useState({
    age: "",
    gender: "",
    duration: "",
    additionalContext: "",
  });
  const [symptoms, setSymptoms] = useState("");
  const [followUp, setFollowUp] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [conversation, setConversation] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function ask(prompt: string, isFollowUp: boolean) {
    setError("");
    if (prompt.trim().length < 10) {
      setError("Describe your question in at least 10 characters.");
      return;
    }

    setLoading(true);
    if (isFollowUp) {
      setFollowUp("");
    }

    try {
      const payload = {
        symptoms: prompt.trim(),
        ...(profile.age ? { age: Number(profile.age) } : {}),
        ...(profile.gender ? { gender: profile.gender } : {}),
        ...(profile.duration.trim() ? { duration: profile.duration.trim() } : {}),
        ...(profile.additionalContext.trim()
          ? { additionalContext: profile.additionalContext.trim() }
          : {}),
        ...(history.length > 0 ? { history: history.slice(-10) } : {}),
      };
      const data = await apiPost<{ result: AiResult }>("/ai/chat", payload);
      const result = data.result;

      setConversation((items) => [
        ...items,
        { role: "user", text: prompt.trim() },
        {
          role: "assistant",
          text: result.summary,
          result,
        },
      ]);
      setHistory((entries) => [
        ...entries,
        { role: "user", content: prompt.trim() },
        {
          role: "assistant",
          content: `${result.summary} Urgency: ${result.urgency}. Possible conditions: ${
            result.possibleConditions.join(", ") || "not specified"
          }.`,
        },
      ]);
      if (!isFollowUp) {
        setSymptoms("");
      }
    } catch (err) {
      const message = extractErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  function handleInitialSubmit(event: React.FormEvent) {
    event.preventDefault();
    void ask(symptoms, false);
  }

  function handleFollowUp(event: React.FormEvent) {
    event.preventDefault();
    void ask(followUp, true);
  }

  function resetConversation() {
    setConversation([]);
    setHistory([]);
    setError("");
    setFollowUp("");
    toast.success("Started a new conversation.");
  }

  const latestResult = [...conversation].reverse().find((item) => item.result)?.result;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div>
          <Badge variant="brand" className="mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            Gemini-powered health guide
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            AI Health Assistant
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">
            Describe your symptoms or ask a general health question. The assistant offers cautious
            educational information, highlights warning signs, and suggests relevant CareSync
            departments and verified doctors.
          </p>
        </div>
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <strong>Medical safety notice:</strong> This tool does not diagnose conditions or
            prescribe medication. For severe, sudden, or life-threatening symptoms, contact
            emergency services immediately.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Tell us what you are experiencing</CardTitle>
              <CardDescription>
                Do not include your name, contact details, or other identifying information.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleInitialSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="ai-symptoms">Symptoms or health question *</Label>
                  <Textarea
                    id="ai-symptoms"
                    rows={4}
                    minLength={10}
                    maxLength={2000}
                    value={symptoms}
                    onChange={(event) => setSymptoms(event.target.value)}
                    placeholder="Example: I have had frequent headaches and dizziness for three days."
                    required
                  />
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>At least 10 characters</span>
                    <span>{symptoms.length}/2000</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="ai-age">Age (optional)</Label>
                    <Input
                      id="ai-age"
                      type="number"
                      min={0}
                      max={120}
                      value={profile.age}
                      onChange={(event) => setProfile({ ...profile, age: event.target.value })}
                      placeholder="e.g. 34"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ai-gender">Gender (optional)</Label>
                    <Select
                      id="ai-gender"
                      value={profile.gender}
                      onChange={(event) => setProfile({ ...profile, gender: event.target.value })}
                    >
                      <option value="">Prefer not to say</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ai-duration">How long have you had this? (optional)</Label>
                  <Input
                    id="ai-duration"
                    value={profile.duration}
                    onChange={(event) => setProfile({ ...profile, duration: event.target.value })}
                    placeholder="e.g. 3 days"
                    maxLength={100}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ai-context">Additional context (optional)</Label>
                  <Textarea
                    id="ai-context"
                    rows={2}
                    value={profile.additionalContext}
                    onChange={(event) =>
                      setProfile({ ...profile, additionalContext: event.target.value })
                    }
                    placeholder="Relevant triggers, existing conditions, or context."
                    maxLength={1000}
                  />
                </div>

                <FieldError>{error}</FieldError>
                <Button type="submit" variant="brand" className="w-full" disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <BrainCircuit className="h-4 w-4" />
                  )}
                  {loading ? "Thinking carefully..." : "Get general guidance"}
                </Button>
                <p className="text-center text-[11px] leading-relaxed text-slate-500">
                  Rate-limited and private. Only the symptom text you enter is sent to the AI
                  provider — never your CareSync profile details.
                </p>
              </form>
            </CardContent>
          </Card>

          {conversation.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Ask a follow-up</CardTitle>
                <CardDescription>
                  Build on the previous answer. Up to 10 recent messages are sent for context.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleFollowUp} className="space-y-3">
                  <Label htmlFor="ai-followup" className="sr-only">
                    Follow-up question
                  </Label>
                  <Textarea
                    id="ai-followup"
                    rows={2}
                    value={followUp}
                    onChange={(event) => setFollowUp(event.target.value)}
                    placeholder="Example: Should I see a doctor sooner if the headache wakes me at night?"
                    maxLength={2000}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" variant="brand" disabled={loading || followUp.trim().length < 10}>
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      Send follow-up
                    </Button>
                    <Button type="button" variant="outline" onClick={resetConversation} disabled={loading}>
                      New conversation
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-5">
          {conversation.length === 0 && !loading && (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center px-6 py-12 text-center">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                  <Bot className="h-7 w-7" />
                </span>
                <h2 className="mt-4 text-lg font-bold text-navy-900">How the assistant can help</h2>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                  Share what you are feeling and the assistant will return a structured summary,
                  possible general explanations, urgency guidance, self-care tips, and relevant
                  specialties on CareSync.
                </p>
                <div className="mt-6 grid w-full gap-3 text-left sm:grid-cols-2">
                  {[
                    {
                      title: "Symptom triage",
                      text: "Cautious general possibilities — never a definitive diagnosis.",
                    },
                    {
                      title: "Department suggestions",
                      text: "Matched to real active departments in the CareSync directory.",
                    },
                    {
                      title: "Red-flag detection",
                      text: "Emergency symptoms are surfaced with urgent-care guidance.",
                    },
                    {
                      title: "Verified doctor discovery",
                      text: "Jump from a suggested department to verified specialists.",
                    },
                  ].map((item) => (
                    <div key={item.title} className="rounded-xl border border-navy-100 bg-white p-3">
                      <p className="text-xs font-bold text-navy-900">{item.title}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{item.text}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {loading && conversation.length === 0 && (
            <Card>
              <CardContent className="flex items-center gap-3 p-6 text-sm text-slate-600">
                <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
                Reviewing your symptoms with safety checks...
              </CardContent>
            </Card>
          )}

          {conversation.map((item, index) =>
            item.role === "user" ? (
              <div key={`user-${index}`} className="flex justify-end">
                <div className="max-w-[90%] rounded-2xl rounded-br-md bg-navy-900 px-4 py-3 text-sm text-white">
                  <p className="mb-1 flex items-center justify-end gap-1.5 text-[10px] font-medium uppercase tracking-wide text-white/50">
                    You <UserRound className="h-3 w-3" />
                  </p>
                  {item.text}
                </div>
              </div>
            ) : (
              item.result && (
                <Card key={`assistant-${index}`} className="overflow-hidden">
                  <div className={`flex items-center justify-between gap-3 border-b px-5 py-3 ${URGENCY_STYLES[item.result.urgency].panel}`}>
                    <span className="flex items-center gap-2 text-sm font-bold">
                      {item.result.urgency === "Emergency" ? (
                        <AlertTriangle className="h-4 w-4" />
                      ) : (
                        <HeartPulse className="h-4 w-4" />
                      )}
                      {URGENCY_STYLES[item.result.urgency].label}
                    </span>
                    <Badge variant={URGENCY_STYLES[item.result.urgency].badge}>
                      Urgency: {item.result.urgency}
                    </Badge>
                  </div>
                  <CardContent className="space-y-5 p-5">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Summary
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-navy-900">{item.result.summary}</p>
                    </div>

                    {item.result.urgency === "Emergency" && (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
                        The assistant detected possible emergency warning signs. Please seek urgent
                        medical attention now rather than waiting for an online appointment.
                      </div>
                    )}

                    {item.result.possibleConditions.length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Possible general explanations
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {item.result.possibleConditions.map((condition) => (
                            <span key={condition} className="rounded-full bg-navy-50 px-2.5 py-1 text-xs font-medium text-navy-700">
                              {condition}
                            </span>
                          ))}
                        </div>
                        <p className="mt-2 text-[11px] text-slate-400">
                          Educational possibilities only — not a diagnosis.
                        </p>
                      </div>
                    )}

                    {item.result.redFlags.length > 0 && (
                      <div className="rounded-xl border border-red-100 bg-red-50/60 p-4">
                        <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Seek care promptly if you notice
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-red-900">
                          {item.result.redFlags.map((flag) => (
                            <li key={flag} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                              {flag}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {item.result.recommendedDepartments.length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Explore CareSync departments
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {item.result.recommendedDepartments.map((department) => (
                            <Button key={department.id} asChild variant="brand" size="sm">
                              <Link href={`/doctors?department=${department.slug}`}>
                                <Stethoscope className="h-4 w-4" />
                                {department.name}
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.result.recommendedSpecialties.length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Recommended specialties
                        </h3>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {item.result.recommendedSpecialties.map((specialty) => (
                            <Button
                              key={specialty}
                              asChild
                              variant="outline"
                              size="sm"
                            >
                              <Link href={`/doctors?search=${encodeURIComponent(specialty)}`}>
                                {specialty}
                              </Link>
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.result.selfCareTips.length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          General self-care information
                        </h3>
                        <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                          {item.result.selfCareTips.map((tip) => (
                            <li key={tip} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-600" />
                              {tip}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="rounded-xl bg-navy-50/70 p-3 text-xs leading-relaxed text-slate-600">
                      {item.result.disclaimer}
                    </div>
                  </CardContent>
                </Card>
              )
            ),
          )}

          {latestResult && (
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="brand">
                <Link href="/doctors">
                  Browse verified specialists <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/how-it-works">How booking works</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AiAssistantPage() {
  return (
    <AuthGuard>
      <AssistantWorkspace />
    </AuthGuard>
  );
}
