import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "EduPilot AI | Student Performance Prediction & Learning Assistant",
  description: "EduPilot AI is a production-grade academic coach that predicts student grades, identifies at-risk milestones using Explainable AI (SHAP), and creates custom study planners.",
  keywords: ["AI Student Predictor", "SHAP Explainable AI", "Student Dashboard", "FastAPI ML", "NextJS 15", "Study Planner LLM"],
  authors: [{ name: "EduPilot AI Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} dark`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-background text-foreground min-h-screen font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
