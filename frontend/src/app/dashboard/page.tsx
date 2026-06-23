"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import api, { StudentProfile, PredictionResult } from "@/lib/api";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function Dashboard() {
  const router = useRouter();
  const [profile, setProfile] = useState<StudentProfile>({
    attendance: 80.0,
    study_hours: 10.0,
    sleep_hours: 7.0,
    participation: 75.0,
    previous_gpa: 7.5,
    internal_marks: 70.0,
    assignment_marks: 75.0,
    project_score: 75.0,
  });

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    const user = api.getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoadingProfile(true);
      const prof = await api.getProfile();
      if (prof) setProfile(prof);

      const hist = await api.getPredictionHistory();
      if (hist && hist.length > 0) {
        setHistory(
          hist
            .map((h) => ({
              date: new Date(h.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              }),
              gpa: h.predicted_gpa,
            }))
            .reverse()
        );
        setPrediction(hist[0]);
      }
    } catch (err) {
      console.error("Error loading profile or predictions: ", err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setToast(null);
    try {
      await api.updateProfile(profile);
      setToast({ type: "success", msg: "Academic profile successfully saved!" });
    } catch (err: any) {
      setToast({ type: "error", msg: err.message || "Failed to update profile." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePredict = async () => {
    setPredicting(true);
    setToast(null);
    try {
      // Auto save current profile factors before prediction
      await api.updateProfile(profile);
      const res = await api.runPrediction();
      setPrediction(res);
      setToast({ type: "success", msg: "Prediction completed! Model output verified." });
      
      // Reload history chart
      const hist = await api.getPredictionHistory();
      if (hist) {
        setHistory(
          hist
            .map((h) => ({
              date: new Date(h.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              }),
              gpa: h.predicted_gpa,
            }))
            .reverse()
        );
      }
    } catch (err: any) {
      setToast({ type: "error", msg: err.message || "Error running inference." });
    } finally {
      setPredicting(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-white">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center space-x-3 text-indigo-400 font-semibold">
            <svg className="h-6 w-6 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Loading academic data profile...</span>
          </div>
        </div>
      </div>
    );
  }

  // Choose risk display format
  const getRiskColor = (score: number) => {
    if (score < 30) return "text-emerald-400";
    if (score < 60) return "text-yellow-400";
    return "text-rose-400";
  };

  const getRiskBg = (score: number) => {
    if (score < 30) return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
    if (score < 60) return "bg-yellow-500/10 border-yellow-500/20 text-yellow-400";
    return "bg-rose-500/10 border-rose-500/20 text-rose-400";
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white">Student Dashboard</h1>
            <p className="text-muted text-sm mt-1">Configure academic parameters and run predictive modeling</p>
          </div>
          <Button variant="secondary" onClick={handlePredict} loading={predicting} className="shadow-lg shadow-emerald-500/15">
            🔮 Run AI Prediction
          </Button>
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
          {/* LEFT: Academic Profile Form */}
          <div className="lg:col-span-7">
            <Card className="border border-white/5 h-full">
              <CardHeader>
                <CardTitle>Academic Factors Profile</CardTitle>
                <CardDescription>Adjust variables representing your current university performance</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                        Attendance (%)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        value={profile.attendance}
                        onChange={(e) => setProfile({ ...profile, attendance: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                        Weekly Study Hours
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="168"
                        value={profile.study_hours}
                        onChange={(e) => setProfile({ ...profile, study_hours: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                        Avg Sleep Hours (Daily)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="24"
                        value={profile.sleep_hours}
                        onChange={(e) => setProfile({ ...profile, sleep_hours: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                        Class Participation (%)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="100"
                        value={profile.participation}
                        onChange={(e) => setProfile({ ...profile, participation: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                        Previous Semester GPA (0-10)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={profile.previous_gpa}
                        onChange={(e) => setProfile({ ...profile, previous_gpa: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                        Internal Exam Marks (%)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="100"
                        value={profile.internal_marks}
                        onChange={(e) => setProfile({ ...profile, internal_marks: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                        Assignment Score (%)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="100"
                        value={profile.assignment_marks}
                        onChange={(e) => setProfile({ ...profile, assignment_marks: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
                        Project Score (%)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="100"
                        value={profile.project_score}
                        onChange={(e) => setProfile({ ...profile, project_score: parseFloat(e.target.value) || 0 })}
                        className="w-full rounded-xl border border-white/10 bg-white/[0.01] px-4 py-3 text-white focus:border-indigo-500/50 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <Button type="submit" loading={savingProfile} variant="outline" className="px-6 py-2.5">
                      Save Profile Parameters
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT: Model Outputs & Analytics */}
          <div className="lg:col-span-5 flex flex-col space-y-8">
            {prediction ? (
              <>
                <Card className="border border-white/5 relative overflow-hidden" glow="primary">
                  <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-br from-indigo-500/10 to-transparent blur-md" />
                  <CardHeader>
                    <CardTitle>AI Prediction Output</CardTitle>
                    <CardDescription>Model Version: {prediction.model_version}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <div className="bg-white/[0.01] border border-white/5 rounded-2xl p-4 text-center">
                        <span className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">Predicted GPA</span>
                        <span className="text-4xl font-extrabold text-white">{prediction.predicted_gpa}</span>
                        <div className="w-full bg-white/5 rounded-full h-1.5 mt-3 overflow-hidden">
                          <div
                            className="bg-indigo-500 h-full rounded-full transition-all duration-1000"
                            style={{ width: `${prediction.predicted_gpa * 10}%` }}
                          />
                        </div>
                      </div>

                      <div className="bg-white/[0.01] border border-white/5 rounded-2xl p-4 text-center">
                        <span className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">Pass Probability</span>
                        <span className="text-4xl font-extrabold text-emerald-400">
                          {Math.round(prediction.pass_probability * 100)}%
                        </span>
                        <div className="w-full bg-white/5 rounded-full h-1.5 mt-3 overflow-hidden">
                          <div
                            className="bg-emerald-400 h-full rounded-full transition-all duration-1000"
                            style={{ width: `${prediction.pass_probability * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className={`p-4 rounded-xl border flex justify-between items-center ${getRiskBg(prediction.risk_score)}`}>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold uppercase tracking-wider opacity-80">Risk Status</span>
                          <span className="text-sm font-semibold mt-0.5">
                            {prediction.risk_score < 30 ? "Minimal At-Risk" : prediction.risk_score < 60 ? "Elevated At-Risk" : "Critical At-Risk"}
                          </span>
                        </div>
                        <span className="text-3xl font-black">{prediction.risk_score}%</span>
                      </div>

                      <div className="flex justify-between items-center text-sm py-2 px-1 border-b border-white/5">
                        <span className="text-muted">Prediction Confidence</span>
                        <span className="font-semibold text-white">{Math.round(prediction.confidence_score * 100)}%</span>
                      </div>

                      <div className="pt-2 flex justify-between items-center gap-4">
                        <Button variant="outline" onClick={() => router.push("/explainable-ai")} className="flex-1 py-3 text-xs">
                          📊 SHAP Explanations
                        </Button>
                        <Button variant="outline" onClick={() => router.push("/planner")} className="flex-1 py-3 text-xs">
                          📅 AI Study Planner
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {history.length > 1 && (
                  <Card className="border border-white/5">
                    <CardHeader>
                      <CardTitle>GPA Performance Trend</CardTitle>
                      <CardDescription>Timeline of historical predicted scores</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[200px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={history} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                            <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} tickLine={false} />
                            <YAxis domain={[0, 10]} stroke="#9ca3af" fontSize={11} tickLine={false} />
                            <Tooltip
                              contentStyle={{
                                background: "#0c0f1d",
                                border: "1px solid rgba(255,255,255,0.08)",
                                borderRadius: "8px",
                              }}
                              labelStyle={{ color: "#9ca3af" }}
                              itemStyle={{ color: "#818cf8" }}
                            />
                            <Line
                              type="monotone"
                              dataKey="gpa"
                              stroke="#6366f1"
                              strokeWidth={3}
                              dot={{ fill: "#6366f1", r: 4 }}
                              activeDot={{ r: 6 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </>
            ) : (
              <Card className="border border-white/5 h-full flex flex-col items-center justify-center p-8 text-center bg-white/[0.01]">
                <span className="text-5xl mb-4">🔮</span>
                <h3 className="text-xl font-bold text-white mb-2">No Prediction Yet</h3>
                <p className="text-sm text-muted leading-relaxed max-w-sm mb-6">
                  Set your academic variables in the profile form and click "Run AI Prediction" above to execute modeling.
                </p>
                <Button onClick={handlePredict} loading={predicting}>
                  Run Prediction Now
                </Button>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
