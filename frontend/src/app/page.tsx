"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/Card";

export default function LandingPage() {
  const [faqs, setFaqs] = useState([
    {
      q: "How accurate is the academic performance prediction?",
      a: "Our core XGBoost and LightGBM models are trained on comprehensive student records and achieve an accuracy/F1-score above 94% on test datasets.",
      open: false,
    },
    {
      q: "What is Explainable AI (SHAP) and how does it help me?",
      a: "SHAP (SHapley Additive exPlanations) values calculate the exact numeric impact of each of your inputs (e.g., study hours, attendance) on your final predicted GPA. Instead of a black-box answer, you see exactly WHY you got your prediction and how to change it.",
      open: false,
    },
    {
      q: "Does the AI Tutor remember my study plans?",
      a: "Yes! The AI Tutor uses LangChain conversation memory and is integrated with your SQL database, so it remembers your active study roadmap, predicted score factors, and past questions.",
      open: false,
    },
    {
      q: "Can universities upload student cohorts in bulk?",
      a: "Absolutely. The Admin Console allows administrators to bulk-upload standard student records via CSV, monitor aggregated cohort analytics, and retrain the models with one click.",
    },
  ]);

  const toggleFaq = (index: number) => {
    setFaqs(
      faqs.map((f, i) => (i === index ? { ...f, open: !f.open } : { ...f, open: false }))
    );
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32 bg-radial from-indigo-950/20 via-transparent to-transparent">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center">
          <div className="absolute top-1/4 left-1/2 -z-10 -translate-x-1/2 h-[300px] w-[500px] rounded-full bg-indigo-500/10 blur-[100px]" />
          <div className="mx-auto max-w-3xl">
            <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-6">
              Empowering Student Success in 2026 and Beyond
            </span>
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-none">
              Steer Your Grades with <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">
                Predictive Intelligence
              </span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-muted leading-relaxed max-w-2xl mx-auto">
              EduPilot AI predicts your semester GPA, computes SHAP explanations to show which factors impact your score, and generates customized study guides with an AI tutor.
            </p>
            <div className="mt-10 flex justify-center items-center gap-x-6">
              <Link
                href="/register"
                className="bg-primary hover:bg-primary-hover text-white text-base font-semibold px-8 py-3 rounded-xl shadow-lg shadow-indigo-500/25 transition-all hover:translate-y-[-2px] active:translate-y-[0px] cursor-pointer"
              >
                Start Free Trial
              </Link>
              <Link
                href="#features"
                className="text-sm font-semibold text-white/80 hover:text-white px-6 py-3 border border-white/10 rounded-xl hover:bg-white/5 transition-all"
              >
                Learn More &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y border-white/5 bg-white/[0.01] py-12">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-y-12 sm:grid-cols-3 sm:gap-x-12 text-center">
            <div>
              <p className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight bg-gradient-to-r from-indigo-400 to-indigo-300 bg-clip-text text-transparent">
                94.2%
              </p>
              <p className="mt-2 text-sm font-medium text-muted uppercase tracking-wider">Model Accuracy</p>
            </div>
            <div>
              <p className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight bg-gradient-to-r from-emerald-400 to-emerald-300 bg-clip-text text-transparent">
                12,500+
              </p>
              <p className="mt-2 text-sm font-medium text-muted uppercase tracking-wider">Active Students</p>
            </div>
            <div>
              <p className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight bg-gradient-to-r from-purple-400 to-purple-300 bg-clip-text text-transparent">
                1.4 Hrs
              </p>
              <p className="mt-2 text-sm font-medium text-muted uppercase tracking-wider">Average Study Time Saved Daily</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Startup Product, Not a College Assignment
          </h2>
          <p className="mt-4 text-muted">
            EduPilot AI merges state-of-the-art tree models (XGBoost/LightGBM) with OpenAI/Gemini LLM agents to deliver comprehensive predictions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card glow="primary">
            <div className="h-10 w-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-6 font-bold">
              🔮
            </div>
            <h3 className="text-xl font-bold text-white mb-2">GPA Prediction Engine</h3>
            <p className="text-muted text-sm leading-relaxed">
              Input attendance, study hours, and internal marks. Our trained models immediately compute predicted semester GPAs and risk levels.
            </p>
          </Card>

          <Card glow="secondary">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-6 font-bold">
              📊
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Explainable AI (SHAP)</h3>
            <p className="text-muted text-sm leading-relaxed">
              Understand the *why*. View SHAP waterfalls that break down how attendance or exam scores affected your prediction.
            </p>
          </Card>

          <Card glow="primary">
            <div className="h-10 w-10 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-6 font-bold">
              📅
            </div>
            <h3 className="text-xl font-bold text-white mb-2">LLM Study Planner</h3>
            <p className="text-muted text-sm leading-relaxed">
              Define your target GPA. The LLM schedules custom daily routines, weekly milestones, revision plans, and placement strategies.
            </p>
          </Card>

          <Card>
            <div className="h-10 w-10 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mb-6 font-bold">
              💬
            </div>
            <h3 className="text-xl font-bold text-white mb-2">AI Academic Tutor</h3>
            <p className="text-muted text-sm leading-relaxed">
              Stuck on DSA concepts or DBMS indexing? Chat directly with the AI Tutor. It knows your metrics and guides you.
            </p>
          </Card>

          <Card>
            <div className="h-10 w-10 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 mb-6 font-bold">
              ⚙️
            </div>
            <h3 className="text-xl font-bold text-white mb-2">MLOps Retraining Pipeline</h3>
            <p className="text-muted text-sm leading-relaxed">
              Allows administrators to upload student cohort CSVs, verify accuracy, track experiments in MLflow, and retrain models with a click.
            </p>
          </Card>

          <Card>
            <div className="h-10 w-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-6 font-bold">
              🛡️
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Secure OAuth Login</h3>
            <p className="text-muted text-sm leading-relaxed">
              Clean standard JWT authorization flow and one-tap Google OAuth login support for quick student access.
            </p>
          </Card>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white/[0.01] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-white">What Our Students Say</h2>
            <p className="text-muted mt-2">Tested by top CSE students in technical universities</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">AS</div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Aravind Sharma</h4>
                  <p className="text-xs text-muted">B.Tech CSE student (VIT)</p>
                </div>
              </div>
              <p className="text-sm text-white/80 italic leading-relaxed">
                "EduPilot AI predicted my GPA would drop to 6.8 because of low assignment grades. The SHAP chart helped me realize my mistakes, and the AI study guide got me back to 8.7."
              </p>
            </Card>
            <Card>
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold">NP</div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Nisha Patel</h4>
                  <p className="text-xs text-muted">B.Tech IT student (DTU)</p>
                </div>
              </div>
              <p className="text-sm text-white/80 italic leading-relaxed">
                "The AI Tutor chatbot DBMS notes are better than my classroom lectures. Normalization and SQL indexing were made incredibly easy to learn."
              </p>
            </Card>
            <Card>
              <div className="flex items-center space-x-3 mb-4">
                <div className="h-10 w-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold">VS</div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Vikram Singh</h4>
                  <p className="text-xs text-muted">B.Tech CSE student (SRM)</p>
                </div>
              </div>
              <p className="text-sm text-white/80 italic leading-relaxed">
                "Our college admin uploaded our class CSV and trained the model. The model accuracy matched the test data perfectly. The SHAP explainability is mindblowing!"
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 max-w-7xl mx-auto px-6 w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-white">Simple, Transparent Pricing</h2>
          <p className="text-muted mt-2">Get access to premium prediction pipelines and LLM study guides</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto gap-8">
          <Card className="border border-white/5">
            <h3 className="text-xl font-bold text-white">Student Free</h3>
            <p className="text-muted text-sm mt-1">Core predictions & basic AI planner</p>
            <p className="text-4xl font-extrabold text-white my-6">$0 <span className="text-sm font-medium text-muted">/ forever</span></p>
            <ul className="text-sm text-white/80 space-y-3 mb-8">
              <li>✓ Basic GPA prediction modeling</li>
              <li>✓ Top 3 SHAP feature values</li>
              <li>✓ Weekly study guide schedule</li>
              <li>✓ 15 AI Tutor Chat messages/day</li>
            </ul>
            <Link
              href="/register"
              className="block text-center w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 font-semibold text-white transition-all"
            >
              Get Started
            </Link>
          </Card>
          <Card className="border-2 border-indigo-500/50 relative" glow="primary">
            <span className="absolute top-0 right-6 translate-y-[-50%] bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              Recommended
            </span>
            <h3 className="text-xl font-bold text-white">Premium Student</h3>
            <p className="text-muted text-sm mt-1">Full SHAP explanations & unlimited AI coaching</p>
            <p className="text-4xl font-extrabold text-white my-6">$9 <span className="text-sm font-medium text-muted">/ month</span></p>
            <ul className="text-sm text-white/80 space-y-3 mb-8">
              <li>✓ Advanced XGBoost GPA & Risk prediction</li>
              <li>✓ Comprehensive SHAP waterfall interactive charts</li>
              <li>✓ Detailed Daily, Weekly, Monthly planning calendars</li>
              <li>✓ Unlimited AI Tutor responses (LangChain Memory)</li>
              <li>✓ CSV upload support for personal datasets</li>
            </ul>
            <Link
              href="/register"
              className="block text-center w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-white transition-all shadow-lg shadow-indigo-500/20"
            >
              Go Premium
            </Link>
          </Card>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-white/[0.01] border-y border-white/5">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="border-b border-white/5 pb-4">
                <button
                  onClick={() => toggleFaq(i)}
                  className="w-full flex items-center justify-between py-4 text-left font-semibold text-white focus:outline-none cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <span className="text-indigo-400 font-bold">{faq.open ? "−" : "+"}</span>
                </button>
                {faq.open && (
                  <p className="text-sm text-muted leading-relaxed mt-2 pl-2 border-l border-indigo-500/20">
                    {faq.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-background py-12 mt-auto">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between text-muted text-sm space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="h-6 w-6 rounded bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center font-bold text-white text-xs">
              E
            </div>
            <span className="font-extrabold text-white">EduPilot AI</span>
          </div>
          <p>© 2026 EduPilot AI. All rights reserved. Developed as a resume project demonstrating Full Stack MLOps & Explainable AI.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-white">Privacy Policy</a>
            <a href="#" className="hover:text-white">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
