"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock, User, AlertCircle } from "lucide-react";
import { useHospital } from "@/components/hospital-provider";
import { BrandLogo } from "@/components/brand-logo";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginScreen({
  initialError = null,
}: {
  initialError?: string | null;
}) {
  const { login } = useHospital();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  const attemptLogin = (userVal: string, passVal: string) => {
    setError(null);
    if (!userVal.trim() || !passVal.trim()) {
      setError("Please enter both username and password.");
      return;
    }
    const ok = login(userVal, passVal);
    if (!ok) {
      setError("Invalid username or password.");
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const finalUsername = String(formData.get("username") ?? username);
    const finalPassword = String(formData.get("password") ?? password);
    attemptLogin(finalUsername, finalPassword);
  };

  return (
    <div className="min-h-screen w-full bg-background flex flex-col">
      {/* Thin Swetha Hospitals dual-brand top stripe */}
      <div className="h-1.5 w-full flex shrink-0">
        <div className="w-1/3 bg-brand-orange" />
        <div className="w-2/3 bg-brand-teal" />
      </div>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-[420px]">
          <Card className="border-border shadow-lg shadow-brand-teal/5 overflow-hidden bg-white py-0 gap-0">
            {/* Logo Header */}
            <div className="px-8 pt-10 pb-6 bg-white flex flex-col items-center text-center border-b border-border/70">
              <BrandLogo variant="full" className="w-full max-w-[235px]" />
            </div>

            {/* Clean Sign In Form */}
            <CardContent className="px-8 py-7">
              <h1 className="text-lg font-bold text-foreground tracking-tight mb-5">
                Sign In
              </h1>

              <form
                method="post"
                action="/api/auth"
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label
                    htmlFor="login-username"
                    className="text-xs font-semibold text-foreground"
                  >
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
                  <Label
                    htmlFor="login-password"
                    className="text-xs font-semibold text-foreground"
                  >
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

                <button
                  type="submit"
                  className="w-full h-10 rounded-lg bg-brand-teal hover:bg-brand-teal-dark active:translate-y-px text-white font-semibold text-sm shadow-sm mt-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand-teal/35"
                >
                  Sign In
                </button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
