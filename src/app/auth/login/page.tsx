"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Lock, Mail, ArrowRight } from "lucide-react";
import { BunoLogo } from "@/components/ui/BunoLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const tId = toast.loading("Signing in...");

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", email, password }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Welcome back!", { id: tId });
        if (data.isAdmin) {
          router.push("/admin");
        } else {
          router.push("/dashboard");
        }
        router.refresh();
      } else {
        toast.error(data.error || "Invalid email or password", { id: tId });
      }
    } catch {
      toast.error("An error occurred during login", { id: tId });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main id="main-content" className="min-h-screen bg-[#FAFAF8] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center justify-center mb-2">
            <BunoLogo size="lg" />
          </Link>
          <h1 className="text-xl font-serif font-bold text-[#202124]">
            Sign in to your account
          </h1>
          <p className="text-xs text-[#70757A]">
            Create, manage, and export studio-quality invoices in seconds
          </p>
        </div>

        {/* Credentials Form */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E8E8E5] shadow-subtle space-y-4">
          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label htmlFor="login-email" className="block font-medium text-[#202124] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#70757A] absolute left-3 top-3" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl border border-[#E8E8E5] focus:outline-none focus:ring-2 focus:ring-[#4468E8]/20"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label htmlFor="login-password" className="font-medium text-[#202124]">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs text-[#4468E8] font-medium hover:underline py-1"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#70757A] absolute left-3 top-3" />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full min-h-[44px] pl-9 pr-3 py-2.5 rounded-xl border border-[#E8E8E5] focus:outline-none focus:ring-2 focus:ring-[#4468E8]/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] py-2.5 px-4 bg-[#202124] hover:bg-black text-white text-sm sm:text-xs font-semibold rounded-xl shadow-xs transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>{isLoading ? "Signing in..." : "Sign In"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 text-center text-xs text-[#70757A] border-t border-[#F0F0EE]">
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/register"
              className="text-[#4468E8] font-semibold hover:underline inline-block py-1"
            >
              Create an account
            </Link>
          </div>
        </div>

        <div className="text-center">
          <Link href="/" className="text-xs text-[#70757A] hover:text-[#202124] py-2 inline-block">
            ← Back to Home &amp; Free PDF Tools
          </Link>
        </div>
      </div>
    </main>
  );
}
