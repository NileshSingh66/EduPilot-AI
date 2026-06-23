"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import api from "@/lib/api";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setUser(api.getCurrentUser());
  }, [pathname]);

  const handleLogout = () => {
    api.logout();
    setUser(null);
    router.push("/");
  };

  const navLinks = user
    ? [
        { name: "Dashboard", href: "/dashboard" },
        { name: "Explainable AI", href: "/explainable-ai" },
        { name: "AI Planner", href: "/planner" },
        { name: "AI Tutor", href: "/tutor" },
        ...(user.role === "admin" ? [{ name: "Admin Console", href: "/admin" }] : []),
      ]
    : [
        { name: "Features", href: "#features" },
        { name: "FAQs", href: "#faq" },
        { name: "Pricing", href: "#pricing" },
      ];

  return (
    <nav className="glass-panel sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-md px-6 py-4">
      <div className="mx-auto max-w-7xl flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-emerald-400 flex items-center justify-center font-black text-white shadow-md">
            E
          </div>
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            EduPilot <span className="text-indigo-400">AI</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-white ${
                pathname === link.href ? "text-indigo-400 font-semibold" : "text-muted"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-4">
              <div className="flex flex-col text-right">
                <span className="text-sm font-medium text-white">{user.full_name}</span>
                <span className="text-xs text-indigo-400 capitalize">{user.role}</span>
              </div>
              <button
                onClick={handleLogout}
                className="text-xs font-semibold px-4 py-2 rounded-lg border border-white/10 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                href="/login"
                className="text-sm font-semibold text-white/80 hover:text-white px-4 py-2"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="text-sm font-semibold bg-primary text-white hover:bg-primary-hover px-4 py-2 rounded-xl transition-all shadow-md shadow-indigo-500/10 active:scale-[0.98]"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden text-white/80 hover:text-white focus:outline-none"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {isOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden mt-4 pt-4 border-t border-white/5 flex flex-col space-y-4">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={`text-sm font-medium ${
                pathname === link.href ? "text-indigo-400" : "text-muted"
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-white/5">
            {user ? (
              <div className="flex flex-col space-y-3">
                <span className="text-sm font-medium text-white">{user.full_name} ({user.role})</span>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="w-full text-center px-4 py-2 border border-rose-500/20 text-rose-400 rounded-lg hover:bg-rose-500/10"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="flex flex-col space-y-2">
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-2 text-white/80"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="w-full text-center py-2 bg-primary text-white rounded-lg"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
