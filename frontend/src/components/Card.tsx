import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glow?: "primary" | "secondary" | "none";
}

export function Card({ children, className = "", glow = "none", ...props }: CardProps) {
  const glowClass =
    glow === "primary" ? "glow-primary" : glow === "secondary" ? "glow-secondary" : "";
  
  return (
    <div
      className={`glass-panel rounded-2xl p-6 transition-all duration-300 hover:scale-[1.01] hover:border-white/15 ${glowClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mb-4 flex flex-col space-y-1.5 ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h3 className={`text-xl font-bold tracking-tight text-white ${className}`}>{children}</h3>;
}

export function CardDescription({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-sm text-muted ${className}`}>{children}</p>;
}

export function CardContent({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
