"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import api from "@/lib/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";

const PIE_COLORS = ["#10b981", "#fbbf24", "#f43f5e"];

export default function AdminConsole() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loadingCheck, setLoadingCheck] = useState(true);

  // Admin stats states
  const [stats, setStats] = useState<any>({
    total_students: 0,
    average_gpa: 0.0,
    pass_rate: 0.0,
    at_risk_count: 0,
    gpa_distribution: [],
    risk_distribution: [],
    performance_trend: [],
  });

  const [modelDetails, setModelDetails] = useState<any>({
    version: "xgboost-v1.0",
    rmse: 0.22,
    mae: 0.16,
    r2: 0.92,
  });

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [retraining, setRetraining] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    const user = api.getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role !== "admin") {
      setLoadingCheck(false);
      return;
    }
    setIsAdmin(true);
    setLoadingCheck(false);
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const data = await api.getAdminAnalytics();
      if (data) setStats(data);
    } catch (err) {
      console.error("Error loading admin stats: ", err);
    }
  };

  const handleCsvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCsvFile(e.target.files[0]);
    }
  };

  const handleUploadCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) return;
    setUploading(true);
    setToast(null);
    try {
      await api.uploadCSV(csvFile);
      setToast({ type: "success", msg: "CSV cohort successfully uploaded and imported!" });
      setCsvFile(null);
      // Reset input element
      const el = document.getElementById("csv-file-input") as HTMLInputElement;
      if (el) el.value = "";
      loadAnalytics();
    } catch (err: any) {
      setToast({ type: "error", msg: err.message || "Failed to process CSV file." });
    } finally {
      setUploading(false);
    }
  };

  const handleRetrain = async () => {
    setRetraining(true);
    setToast(null);
    try {
      const res = await api.retrainModel();
      setModelDetails({
        version: res.version,
        rmse: res.rmse,
        mae: res.mae,
        r2: res.r2,
      });
      setToast({ type: "success", msg: `Model retraining completed. Registered version ${res.version}.` });
      loadAnalytics();
    } catch (err: any) {
      setToast({ type: "error", msg: err.message || "Model retraining failed." });
    } finally {
      setRetraining(false);
    }
  };

  if (loadingCheck) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-white">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <span>Verifying administrator authority...</span>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-white">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center p-6 text-center">
          <span className="text-5xl mb-4">⛔</span>
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-muted max-w-sm mb-6">
            You do not have administrative privileges to access this console. Please sign in with an admin account.
          </p>
          <Button onClick={() => router.push("/dashboard")}>Back to Student Dashboard</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-white">Admin Console</h1>
          <p className="text-muted text-sm mt-1">Monitor aggregated cohorts, import datasets, and retrain ML pipelines</p>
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

        {/* Aggregated stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border border-white/5">
            <span className="block text-2xs font-bold text-muted uppercase tracking-wider mb-1">Total Enrolled</span>
            <span className="text-3xl font-extrabold text-white">{stats.total_students}</span>
            <span className="block text-2xs text-muted mt-1.5">Students in Database</span>
          </Card>
          <Card className="border border-white/5">
            <span className="block text-2xs font-bold text-muted uppercase tracking-wider mb-1">Average GPA</span>
            <span className="text-3xl font-extrabold text-white">{stats.average_gpa}</span>
            <span className="block text-2xs text-emerald-400 mt-1.5">Cohort Performance</span>
          </Card>
          <Card className="border border-white/5">
            <span className="block text-2xs font-bold text-muted uppercase tracking-wider mb-1">Pass Ratio</span>
            <span className="text-3xl font-extrabold text-emerald-400">
              {Math.round(stats.pass_rate * 100)}%
            </span>
            <span className="block text-2xs text-muted mt-1.5">GPA above 5.0 threshold</span>
          </Card>
          <Card className="border border-white/5">
            <span className="block text-2xs font-bold text-muted uppercase tracking-wider mb-1">At Risk Cohort</span>
            <span className="text-3xl font-extrabold text-rose-400">{stats.at_risk_count}</span>
            <span className="block text-2xs text-rose-400/80 mt-1.5">Risk Factor &gt; 50%</span>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          {/* Retrain Panel */}
          <div className="lg:col-span-6">
            <Card className="border border-white/5 h-full">
              <CardHeader>
                <CardTitle>MLOps Retraining Engine</CardTitle>
                <CardDescription>Trigger models fit runs and update production serialization weights</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl border border-white/5 bg-white/[0.01]">
                  <div>
                    <span className="block text-2xs text-muted font-bold uppercase tracking-wider mb-0.5">Active Version</span>
                    <span className="text-sm font-bold text-white">{modelDetails.version}</span>
                  </div>
                  <div>
                    <span className="block text-2xs text-muted font-bold uppercase tracking-wider mb-0.5">R2 Score</span>
                    <span className="text-sm font-bold text-emerald-400">{modelDetails.r2}</span>
                  </div>
                  <div>
                    <span className="block text-2xs text-muted font-bold uppercase tracking-wider mb-0.5">RMSE</span>
                    <span className="text-sm font-bold text-white">{modelDetails.rmse}</span>
                  </div>
                  <div>
                    <span className="block text-2xs text-muted font-bold uppercase tracking-wider mb-0.5">MAE</span>
                    <span className="text-sm font-bold text-white">{modelDetails.mae}</span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleRetrain} loading={retraining} className="px-6 py-2.5">
                    ⚙️ Trigger Retraining Run
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* CSV Upload Panel */}
          <div className="lg:col-span-6">
            <Card className="border border-white/5 h-full">
              <CardHeader>
                <CardTitle>Bulk Student Imports</CardTitle>
                <CardDescription>Upload class registry files to add or update student records</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUploadCsv} className="space-y-5">
                  <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:bg-white/[0.01] transition-all relative">
                    <input
                      type="file"
                      id="csv-file-input"
                      accept=".csv"
                      onChange={handleCsvChange}
                      required
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <span className="block text-3xl mb-2">📁</span>
                    <span className="block text-xs font-semibold text-indigo-300">
                      {csvFile ? csvFile.name : "Drag and drop student CSV or click to browse"}
                    </span>
                    <span className="block text-2xs text-muted mt-1.5">
                      Columns: email, full_name, attendance, study_hours, sleep_hours, participation, previous_gpa, internal_marks, assignment_marks, project_score
                    </span>
                  </div>
                  <div className="flex justify-end">
                    <Button type="submit" loading={uploading} disabled={!csvFile} className="px-6 py-2.5">
                      📤 Upload cohort CSV
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* GPA Distribution */}
          <div className="lg:col-span-5">
            <Card className="border border-white/5">
              <CardHeader>
                <CardTitle className="text-base">GPA Distribution</CardTitle>
                <CardDescription>Number of students by predicted grade ranges</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.gpa_distribution} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="range" stroke="#9ca3af" fontSize={10} tickLine={false} />
                      <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: "#0c0f1d",
                          border: "1px solid rgba(255,255,255,0.08)",
                          borderRadius: "8px",
                        }}
                        labelStyle={{ color: "#9ca3af" }}
                      />
                      <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Risk Distribution Pie Chart */}
          <div className="lg:col-span-4">
            <Card className="border border-white/5">
              <CardHeader>
                <CardTitle className="text-base">At-Risk Categories</CardTitle>
                <CardDescription>Proportional split of student risk metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[220px] w-full flex items-center justify-center">
                  {stats.risk_distribution.length > 0 ? (
                    <div className="w-full flex justify-around items-center">
                      <div className="h-[180px] w-[180px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={stats.risk_distribution}
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={65}
                              paddingAngle={4}
                              dataKey="count"
                            >
                              {stats.risk_distribution.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                background: "#0c0f1d",
                                border: "1px solid rgba(255,255,255,0.08)",
                                borderRadius: "8px",
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex flex-col space-y-2 text-2xs font-semibold text-white/90">
                        {stats.risk_distribution.map((entry: any, idx: number) => (
                          <div key={idx} className="flex items-center space-x-2">
                            <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                            <span>{entry.risk_level.split(" (")[0]}: {entry.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-muted">No distribution computed.</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Area Trend */}
          <div className="lg:col-span-3">
            <Card className="border border-white/5">
              <CardHeader>
                <CardTitle className="text-base">GPA Progress Trend</CardTitle>
                <CardDescription>Average GPA track across cohort runs</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.performance_trend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                      <XAxis dataKey="week" stroke="#9ca3af" fontSize={10} tickLine={false} />
                      <YAxis domain={[5, 10]} stroke="#9ca3af" fontSize={10} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: "#0c0f1d",
                          border: "1px solid rgba(255,255,255,0.08)",
                          borderRadius: "8px",
                        }}
                      />
                      <Area type="monotone" dataKey="avg_gpa" stroke="#10b981" fill="rgba(16, 185, 129, 0.15)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
