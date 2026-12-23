"use client";

import React, { useMemo, useState } from "react";
import { Menu, FlaskConical, Pill, UserPlus } from "lucide-react";
import { useHospital } from "@/components/hospital-provider";
import { LoginScreen } from "@/components/login-screen";
import { AppSidebar } from "@/components/app-sidebar";
import { OpSection } from "@/components/op/op-section";
import { LabSection } from "@/components/lab/lab-section";
import { PharmaSection } from "@/components/pharma/pharma-section";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function HospitalApp({
  initialLoginError = null,
}: {
  initialLoginError?: string | null;
}) {
  const {
    isAuthenticated,
    activeSection,
    opSubView,
    labFilter,
    pharmaSubView,
    pendingLabCount,
    openOpView,
    openLabView,
    openPharmaView,
  } = useHospital();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pageMeta = useMemo(() => {
    if (activeSection === "op") {
      if (opSubView === "tests") {
        return { section: "OP", page: "Add Lab Tests" };
      }
      if (opSubView === "old") {
        return { section: "OP", page: "Old Patient Records" };
      }
      return { section: "OP", page: "New Patient" };
    }
    if (activeSection === "lab") {
      if (labFilter === "pending") {
        return { section: "LAB", page: "Pending / Awaiting Upload" };
      }
      if (labFilter === "completed") {
        return { section: "LAB", page: "Completed & Synced Reports" };
      }
      return { section: "LAB", page: "All Sent Tests" };
    }
    if (pharmaSubView === "receipts") {
      return { section: "PHARMA", page: "Pharmacy Receipts" };
    }
    if (pharmaSubView === "catalog") {
      return { section: "PHARMA", page: "Medicine Catalog (A–Z)" };
    }
    return { section: "PHARMA", page: "New Bill" };
  }, [activeSection, opSubView, labFilter, pharmaSubView]);

  if (!isAuthenticated) {
    return <LoginScreen initialError={initialLoginError} />;
  }

  return (
    <div className="min-h-screen flex bg-background">
      <AppSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Minimal Context Bar (no top OP / LAB / PHARMA nav tabs) */}
        <header className="sticky top-0 z-10 h-16 bg-white/95 backdrop-blur border-b border-border px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden shrink-0"
              aria-label="Open menu"
            >
              <Menu className="size-4" />
            </Button>

            <div className="lg:hidden shrink-0">
              <BrandLogo variant="mark" className="h-6" />
            </div>

            <div className="min-w-0 flex items-center gap-2 text-sm">
              <span className="font-extrabold tracking-wider text-brand-teal shrink-0">
                {pageMeta.section}
              </span>
              <span className="text-muted-foreground">/</span>
              <span className="font-semibold text-foreground truncate">
                {pageMeta.page}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pendingLabCount > 0 && activeSection !== "lab" && (
              <button
                type="button"
                onClick={() => openLabView("pending")}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-orange-soft border border-brand-orange/25 text-brand-orange-dark text-xs font-bold hover:bg-brand-orange/15 transition-colors"
              >
                <FlaskConical className="size-3.5" />
                <span>{pendingLabCount} Lab Pending</span>
              </button>
            )}

            {activeSection === "op" && opSubView !== "new" && (
              <Button
                type="button"
                size="sm"
                onClick={() => openOpView("new")}
                className="bg-brand-teal hover:bg-brand-teal-dark text-white font-bold"
              >
                <UserPlus className="size-3.5" />
                <span className="hidden sm:inline">New Patient</span>
              </Button>
            )}

            {activeSection === "pharma" && pharmaSubView !== "billing" && (
              <Button
                type="button"
                size="sm"
                onClick={() => openPharmaView("billing")}
                className="bg-brand-teal hover:bg-brand-teal-dark text-white font-bold"
              >
                <Pill className="size-3.5" />
                <span className="hidden sm:inline">New Bill</span>
              </Button>
            )}

            <Badge
              variant="outline"
              className="hidden md:inline-flex font-mono text-[11px] font-semibold text-brand-charcoal border-border"
            >
              Swetha Hospitals
            </Badge>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-6 py-6">
          {activeSection === "op" && <OpSection />}
          {activeSection === "lab" && <LabSection />}
          {activeSection === "pharma" && <PharmaSection />}
        </main>
      </div>
    </div>
  );
}
