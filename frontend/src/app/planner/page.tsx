"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import api, { StudyPlanResult } from "@/lib/api";

export default function StudyPlanner() {
  const router = useRouter();
  const [targetGpa, setTargetGpa] = useState(8.5);
  const [weakSubjects, setWeakSubjects] = useState("Data Structures & Algorithms, DBMS");
  const [hours, setHours] = useState(20);
  
  const [generating, setGenerating] = useState(false);
  const [plan, setPlan] = useState<StudyPlanResult | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    const user = api.getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    loadLatestPlan();
  }, []);

  const loadLatestPlan = async () => {
    try {
      const latest = await api.getLatestStudyPlan();
      if (latest) {
        setPlan(latest);
        setTargetGpa(latest.target_gpa);
        setWeakSubjects(latest.weak_subjects);
        setHours(latest.hours_available);
      }
    } catch (err) {
      console.log("No previous plan found in DB.");
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setToast(null);
    try {
      const res = await api.generateStudyPlan(targetGpa, weakSubjects, hours);
      setPlan(res);
      setToast({ type: "success", msg: "AI Study Plan successfully generated!" });
    } catch (err: any) {
      setToast({ type: "error", msg: err.message || "Failed to generate study plan." });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-white">AI Study Planner</h1>
          <p className="text-muted text-sm mt-1">Generate dynamic academic roadmaps using LLM capabilities</p>
        </div>

        {toast && (
          <div
            className={`mb-8 p-4 rounded-xl border text-sm transition-all duration-300 ${
              toast.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
                : "bg-rose-500/10 border-rose-500/25 text-rose-400"
            }`}
          >
            {toast.msg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: Target Configuration Form */}
          <div className="lg:col-span-4">
            <Card className="border border-white/5">
              <CardHeader>
                <CardTitle>Planner Settings</CardTitle>
                <CardDescription>Specify your targets for the LLM scheduler</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleGenerate} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                      Target GPA (0-10)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={targetGpa}
                      onChange={(e) => setTargetGpa(parseFloat(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                      Weak Subjects / Topics
                    </label>
                    <input
                      type="text"
                      value={weakSubjects}
                      onChange={(e) => setWeakSubjects(e.target.value)}
                      required
                      placeholder="e.g. DSA, Database Management, OS"
                      className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                      Weekly Available Hours
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="168"
                      value={hours}
                      onChange={(e) => setHours(parseInt(e.target.value) || 0)}
                      required
                      className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                    />
                  </div>

                  <Button type="submit" loading={generating} className="w-full py-3 mt-4">
                    📅 Generate Study Plan
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT: Study Plan Schedule Visualizer */}
          <div className="lg:col-span-8">
            {plan ? (
              <div className="space-y-8">
                {/* Daily slots timeline */}
                <Card className="border border-white/5">
                  <CardHeader>
                    <CardTitle>Daily Study Routine</CardTitle>
                    <CardDescription>Recommended hourly allocations for your study days</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="relative border-l border-white/10 pl-6 ml-2 space-y-6">
                      {plan.schedule.daily_routine?.map((item: any, idx: number) => (
                        <div key={idx} className="relative">
                          <div className="absolute left-[-30px] top-1 h-3 w-3 rounded-full bg-indigo-500 ring-4 ring-indigo-500/10" />
                          <span className="block text-xs font-bold text-indigo-400 mb-1">{item.time}</span>
                          <span className="text-sm font-semibold text-white">{item.activity}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Week-by-week goals */}
                <Card className="border border-white/5">
                  <CardHeader>
                    <CardTitle>4-Week Progression Roadmap</CardTitle>
                    <CardDescription>Granular targets to overcome weakness blocks</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {plan.schedule.weekly_plan?.map((wk: any, idx: number) => (
                        <div key={idx} className="p-4 rounded-xl border border-white/5 bg-white/[0.01]">
                          <span className="inline-block text-xs font-bold px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md mb-2">
                            {wk.week}
                          </span>
                          <h4 className="text-sm font-bold text-white mb-2">{wk.goal}</h4>
                          <ul className="text-xs text-muted space-y-1.5 list-disc pl-4">
                            {wk.actions?.map((act: string, i: number) => (
                              <li key={i}>{act}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Monthly checkpoints */}
                  <Card className="border border-white/5">
                    <CardHeader>
                      <CardTitle>3-Month Milestones</CardTitle>
                      <CardDescription>Term checkpoints to evaluate GPA growth</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {plan.schedule.monthly_milestones?.map((m: any, idx: number) => (
                        <div key={idx} className="flex space-x-3 items-start border-b border-white/5 pb-3 last:border-0 last:pb-0">
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 border border-emerald-500/20 rounded">
                            {m.month}
                          </span>
                          <p className="text-xs font-semibold text-white/90 leading-relaxed">{m.milestone}</p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Revision & Interview tips */}
                  <div className="flex flex-col space-y-6">
                    <Card className="border border-white/5 flex-1">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Revision Strategy</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <span className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
                          {plan.schedule.revision_strategy?.technique}
                        </span>
                        <p className="text-xs text-muted leading-relaxed mb-3">
                          {plan.schedule.revision_strategy?.description}
                        </p>
                        <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-lg">
                          <span className="block text-2xs font-bold text-indigo-400 uppercase tracking-wider mb-0.5">Quick Tip</span>
                          <p className="text-2xs text-indigo-300 leading-tight">
                            {plan.schedule.revision_strategy?.practical_tip}
                          </p>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border border-white/5 flex-1">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base">Placement Interview Focus</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <span className="block text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
                          {plan.schedule.interview_prep?.focus}
                        </span>
                        <ol className="text-xs text-muted list-decimal pl-4 space-y-1.5">
                          {plan.schedule.interview_prep?.steps?.map((step: string, idx: number) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            ) : (
              <Card className="border border-white/5 h-[350px] flex flex-col items-center justify-center p-8 text-center bg-white/[0.01]">
                <span className="text-5xl mb-4">📅</span>
                <h3 className="text-xl font-bold text-white mb-2">No Study Plan Active</h3>
                <p className="text-sm text-muted leading-relaxed max-w-sm mb-6">
                  Adjust your study target hours and weak subject parameters on the left, then trigger the AI Planner to build a timeline roadmap.
                </p>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
