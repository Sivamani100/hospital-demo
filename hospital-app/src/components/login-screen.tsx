"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock, User, AlertCircle, ShieldCheck } from "lucide-react";
import { useHospital } from "@/components/hospital-provider";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginScreen() {
  const { login } = useHospital();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    const finalUsername = String(formData.get("username") ?? username);
    const finalPassword = String(formData.get("password") ?? password);
    if (!finalUsername.trim() || !finalPassword) {
      setError("Please enter both username and password.");
      return;
    }
    const ok = login(finalUsername, finalPassword);
    if (!ok) {
      setError("Invalid username or password. Access is restricted to the authorized desk account.");
    }
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col">
      {/* Thin Swetha Hospitals dual-brand top stripe */}
      <div className="h-1.5 w-full flex shrink-0">
        <div className="w-1/3 bg-brand-orange" />
        <div className="w-2/3 bg-brand-teal" />
      </div>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-[440px]">
          <Card className="border-border shadow-lg shadow-brand-teal/5 overflow-hidden bg-white py-0 gap-0">
            {/* Logo Header */}
            <div className="px-8 pt-9 pb-6 bg-white flex flex-col items-center text-center border-b border-border/70">
              <BrandLogo variant="full" className="w-full max-w-[235px]" />
              <div className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-brand-teal-soft px-3 py-1 text-[11px] font-semibold tracking-wide text-brand-teal uppercase">
                <ShieldCheck className="size-3.5" />
                Hospital Desk Portal · OP · LAB · PHARMA
              </div>
            </div>

            {/* Sign In Form — single authorized account only, no signup */}
            <CardContent className="px-8 py-7">
              <div className="mb-5">
                <h1 className="text-lg font-bold text-foreground tracking-tight">
                  Sign in to continue
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Use the authorized Swetha Hospitals account.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="login-username" className="text-xs font-semibold text-foreground">
                    Username
                  </Label>
                  <div className="relative">
                    <User className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="login-username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      placeholder="Enter username"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value);
                        if (error) setError(null);
                      }}
                      className="pl-9 h-10 bg-white border-input focus-visible:border-brand-teal focus-visible:ring-brand-teal/20"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-password" className="text-xs font-semibold text-foreground">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      className="pl-9 pr-10 h-10 bg-white border-input focus-visible:border-brand-teal focus-visible:ring-brand-teal/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-xs font-medium text-destructive"
                  >
                    <AlertCircle className="size-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full h-10 bg-brand-teal hover:bg-brand-teal-dark text-white font-semibold text-sm shadow-sm mt-2"
                >
                  Sign In
                </Button>
              </form>

              <div className="mt-6 pt-4 border-t border-border/70 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Single authorized login only</span>
                <span className="font-mono text-brand-teal font-medium">
                  No new accounts
                </span>
              </div>
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground mt-4">
            Demo access: <code className="font-mono font-semibold text-foreground">swethahospitals</code> / <code className="font-mono font-semibold text-foreground">1234</code>
          </p>
        </div>
      </main>
    </div>
  );
}
