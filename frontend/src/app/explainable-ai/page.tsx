"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import api, { PredictionResult } from "@/lib/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from "recharts";

const FEATURE_LABELS: Record<string, string> = {
  attendance: "Attendance Rate",
  study_hours: "Weekly Study Hours",
  sleep_hours: "Avg Sleep Hours",
  participation: "Class Participation",
  previous_gpa: "Previous Term GPA",
  internal_marks: "Internal Exam Marks",
  assignment_marks: "Assignment Scores",
  project_score: "Project Performance",
};

export default function ExplainableAi() {
  const router = useRouter();
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const user = api.getCurrentUser();
    if (!user) {
      router.push("/login");
      return;
    }
    loadPrediction();
  }, []);

  const loadPrediction = async () => {
    try {
      setLoading(true);
      const hist = await api.getPredictionHistory();
      if (hist && hist.length > 0) {
        const latest = hist[0];
        setPrediction(latest);

        // Format SHAP values for Recharts
        if (latest.shap_explanation && latest.shap_explanation.contributions) {
          const contribs = latest.shap_explanation.contributions;
          const formatted = Object.entries(contribs).map(([feat, val]) => ({
            name: FEATURE_LABELS[feat] || feat,
            value: Math.round(val * 100) / 100, // round to 2 decimals
          }));
          // Sort features by impact magnitude
          formatted.sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
          setChartData(formatted);
        }
      }
    } catch (err) {
      console.error("Error fetching predictions for SHAP: ", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-white">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex items-center space-x-3 text-indigo-400 font-semibold">
            <svg className="h-6 w-6 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Analyzing SHAP feature weights...</span>
          </div>
        </div>
      </div>
    );
  }

  // Calculate positive and negative contributors
  const positiveDrivers = chartData.filter((d) => d.value > 0);
  const negativeDrivers = chartData.filter((d) => d.value < 0);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-white">Explainable AI (SHAP)</h1>
            <p className="text-muted text-sm mt-1">Interpreting model outputs to understand how factors impact your GPA</p>
          </div>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            &larr; Back to Dashboard
          </Button>
        </div>

        {prediction ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Metrics & Dynamic Drivers Explanation */}
            <div className="lg:col-span-4 flex flex-col space-y-8">
              <Card className="border border-white/5">
                <CardHeader>
                  <CardTitle>Base & Predicted GPA</CardTitle>
                  <CardDescription>How the model arrived at your score</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <span className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Expected Base GPA
                    </span>
                    <span className="text-3xl font-bold text-white">
                      {prediction.shap_explanation?.base_value || 7.15}
                    </span>
                    <p className="text-xs text-muted mt-1">
                      The average GPA predicted by the model across all students.
                    </p>
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-muted uppercase tracking-wider mb-1">
                      Your Predicted GPA
                    </span>
                    <span className="text-3xl font-extrabold text-indigo-400">
                      {prediction.predicted_gpa}
                    </span>
                    <p className="text-xs text-muted mt-1">
                      Your customized GPA output after adding individual feature contributions.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Dynamic explanations */}
              <Card className="border border-white/5">
                <CardHeader>
                  <CardTitle>Impact Drivers</CardTitle>
                  <CardDescription>Primary variables driving your prediction</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Positive Contributors */}
                  {positiveDrivers.length > 0 && (
                    <div>
                      <span className="block text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2">
                        🚀 Positive Contributors (GPA Boosters)
                      </span>
                      <ul className="text-sm space-y-2">
                        {positiveDrivers.slice(0, 3).map((d) => (
                          <li key={d.name} className="flex justify-between items-center text-white/90">
                            <span>{d.name}</span>
                            <span className="font-semibold text-emerald-400">+{d.value}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Negative Contributors */}
                  {negativeDrivers.length > 0 && (
                    <div>
                      <span className="block text-xs font-bold text-rose-400 uppercase tracking-wider mb-2">
                        ⚠️ Negative Contributors (GPA Detractors)
                      </span>
                      <ul className="text-sm space-y-2">
                        {negativeDrivers.slice(0, 3).map((d) => (
                          <li key={d.name} className="flex justify-between items-center text-white/90">
                            <span>{d.name}</span>
                            <span className="font-semibold text-rose-400">{d.value}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {positiveDrivers.length === 0 && negativeDrivers.length === 0 && (
                    <p className="text-sm text-muted">No contribution weights computed.</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right Column: SHAP Waterfall Bar Chart */}
            <div className="lg:col-span-8">
              <Card className="border border-white/5 h-full">
                <CardHeader>
                  <CardTitle>SHAP Contribution Value Chart</CardTitle>
                  <CardDescription>
                    Horizontal view of feature weights. Positives push predictions right; negatives pull left.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[450px] w-full mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        layout="vertical"
                        margin={{ top: 10, right: 30, left: 30, bottom: 10 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                        <XAxis type="number" stroke="#9ca3af" fontSize={11} />
                        <YAxis dataKey="name" type="category" stroke="#9ca3af" fontSize={11} width={130} />
                        <Tooltip
                          contentStyle={{
                            background: "#0c0f1d",
                            border: "1px solid rgba(255,255,255,0.08)",
                            borderRadius: "8px",
                          }}
                          itemStyle={{ color: "#fff" }}
                          labelStyle={{ color: "#9ca3af" }}
                        />
                        <ReferenceLine x={0} stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                          {chartData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={entry.value >= 0 ? "rgba(16, 185, 129, 0.85)" : "rgba(244, 63, 94, 0.85)"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : (
          <Card className="border border-white/5 p-12 text-center flex flex-col items-center justify-center">
            <span className="text-5xl mb-4">🔮</span>
            <h3 className="text-xl font-bold text-white mb-2">No Model Data Available</h3>
            <p className="text-sm text-muted max-w-sm mb-6">
              You must run your performance prediction models from the dashboard before we can compute SHAP explanations.
            </p>
            <Button onClick={() => router.push("/dashboard")}>Go to Dashboard</Button>
          </Card>
        )}
      </main>
    </div>
  );
}
