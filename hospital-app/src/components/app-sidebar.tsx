"use client";

import React, { useState } from "react";
import {
  Stethoscope,
  FlaskConical,
  Pill,
  UserPlus,
  FolderSearch,
  ListChecks,
  Clock,
  CheckCheck,
  ReceiptText,
  BookOpen,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  RotateCcw,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useHospital } from "@/components/hospital-provider";
import { MEDICINES } from "@/data/catalog";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { AppSection } from "@/types/hospital";

interface NavItem {
  id: string;
  label: string;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  active: boolean;
  badge?: number;
  badgeTone?: "orange" | "teal" | "muted";
  onClick: () => void;
}

interface NavGroup {
  id: AppSection;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: "teal" | "orange";
  items: NavItem[];
}

interface AppSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AppSidebarProps) {
  const {
    activeSection,
    opSubView,
    labFilter,
    pharmaSubView,
    openOpView,
    openLabView,
    openPharmaView,
    patients,
    labOrders,
    pendingLabCount,
    completedLabReportsCount,
    pharmacyReceiptsCount,
    resetDemoData,
    logout,
  } = useHospital();

  const [expandedGroups, setExpandedGroups] = useState<
    Record<AppSection, boolean>
  >({
    op: true,
    lab: true,
    pharma: true,
  });

  const toggleGroup = (id: AppSection) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelect = (fn: () => void) => {
    fn();
    onCloseMobile();
  };

  const handleReset = () => {
    if (
      window.confirm(
        "Reset all demo patients, receipts, and lab reports back to default sample records?"
      )
    ) {
      resetDemoData();
      toast.success("Sample demo data restored.");
      onCloseMobile();
    }
  };

  const groups: NavGroup[] = [
    {
      id: "op",
      title: "OP",
      subtitle: "Outpatient Desk",
      icon: Stethoscope,
      accent: "teal",
      items: [
        {
          id: "op-new",
          label: "New Patient",
          hint: "Registration & Doctor Bill",
          icon: UserPlus,
          active: activeSection === "op" && opSubView === "new",
          onClick: () => handleSelect(() => openOpView("new")),
        },
        {
          id: "op-tests",
          label: "Add Lab Tests",
          hint: "Shortcut search & Send",
          icon: FlaskConical,
          active: activeSection === "op" && opSubView === "tests",
          onClick: () => handleSelect(() => openOpView("tests")),
        },
        {
          id: "op-old",
          label: "Old Patient",
          hint: "Reports & Dated Bills",
          icon: FolderSearch,
          active: activeSection === "op" && opSubView === "old",
          badge: patients.length,
          badgeTone: "muted",
          onClick: () => handleSelect(() => openOpView("old")),
        },
      ],
    },
    {
      id: "lab",
      title: "LAB",
      subtitle: "Diagnostic Laboratory",
      icon: FlaskConical,
      accent: "teal",
      items: [
        {
          id: "lab-all",
          label: "All Sent Tests",
          hint: "Full lab queue",
          icon: ListChecks,
          active: activeSection === "lab" && labFilter === "all",
          badge: labOrders.length,
          badgeTone: "muted",
          onClick: () => handleSelect(() => openLabView("all")),
        },
        {
          id: "lab-pending",
          label: "Pending / Upload",
          hint: "Complete & attach photos",
          icon: Clock,
          active: activeSection === "lab" && labFilter === "pending",
          badge: pendingLabCount,
          badgeTone: pendingLabCount > 0 ? "orange" : "muted",
          onClick: () => handleSelect(() => openLabView("pending")),
        },
        {
          id: "lab-completed",
          label: "Completed Reports",
          hint: "Synced to OP",
          icon: CheckCheck,
          active: activeSection === "lab" && labFilter === "completed",
          badge: completedLabReportsCount,
          badgeTone: "teal",
          onClick: () => handleSelect(() => openLabView("completed")),
        },
      ],
    },
    {
      id: "pharma",
      title: "PHARMA",
      subtitle: "Pharmacy Counter",
      icon: Pill,
      accent: "orange",
      items: [
        {
          id: "pharma-billing",
          label: "New Bill",
          hint: "A–Z medicine billing",
          icon: Pill,
          active: activeSection === "pharma" && pharmaSubView === "billing",
          onClick: () => handleSelect(() => openPharmaView("billing")),
        },
        {
          id: "pharma-receipts",
          label: "Pharmacy Receipts",
          hint: "All bills & reprint",
          icon: ReceiptText,
          active: activeSection === "pharma" && pharmaSubView === "receipts",
          badge: pharmacyReceiptsCount,
          badgeTone: "muted",
          onClick: () => handleSelect(() => openPharmaView("receipts")),
        },
        {
          id: "pharma-catalog",
          label: "Medicine Catalog",
          hint: "Browse A–Z rates",
          icon: BookOpen,
          active: activeSection === "pharma" && pharmaSubView === "catalog",
          badge: MEDICINES.length,
          badgeTone: "muted",
          onClick: () => handleSelect(() => openPharmaView("catalog")),
        },
      ],
    },
  ];

  const renderSidebarBody = (isCollapsed: boolean, isMobile: boolean) => (
    <div className="flex h-full flex-col bg-white select-none">
      {/* Thin Swetha Hospitals dual-brand top stripe */}
      <div className="h-1 w-full flex shrink-0">
        <div className="w-1/3 bg-brand-orange" />
        <div className="w-2/3 bg-brand-teal" />
      </div>

      {/* Brand Header */}
      <div
        className={cn(
          "h-16 px-3.5 border-b border-border flex items-center shrink-0",
          isCollapsed ? "justify-center px-2" : "justify-between gap-2"
        )}
      >
        <button
          type="button"
          onClick={() => handleSelect(() => openOpView("new"))}
          className="focus:outline-none min-w-0 shrink overflow-hidden"
          aria-label="Swetha Hospitals Home"
        >
          {isCollapsed ? (
            <BrandLogo variant="mark" className="h-7" />
          ) : (
            <BrandLogo variant="sidebar" />
          )}
        </button>

        {isMobile ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="text-muted-foreground hover:text-foreground shrink-0"
          >
            <X className="size-4" />
          </Button>
        ) : (
          !isCollapsed && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="text-muted-foreground hover:text-brand-teal shrink-0"
            >
              <PanelLeftClose className="size-4" />
            </Button>
          )
        )}
      </div>

      {/* Expand toggle when collapsed on desktop */}
      {!isMobile && isCollapsed && (
        <div className="px-2 pt-3 flex justify-center">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapse}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="text-muted-foreground hover:text-brand-teal"
          >
            <PanelLeftOpen className="size-4" />
          </Button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav
        aria-label="Hospital Navigation"
        className={cn(
          "flex-1 overflow-y-auto py-3 space-y-3",
          isCollapsed ? "px-2" : "px-3"
        )}
      >
        {groups.map((group) => {
          const GroupIcon = group.icon;
          const isGroupActive = activeSection === group.id;
          const isExpanded = expandedGroups[group.id];

          if (isCollapsed) {
            return (
              <div
                key={group.id}
                className="flex flex-col items-center gap-1 pb-3 border-b border-border/60 last:border-b-0"
              >
                <button
                  type="button"
                  onClick={() => handleSelect(group.items[0].onClick)}
                  title={`${group.title} — ${group.subtitle}`}
                  className={cn(
                    "relative size-11 rounded-xl flex items-center justify-center transition-all",
                    isGroupActive
                      ? group.accent === "orange"
                        ? "bg-brand-orange text-white shadow-sm"
                        : "bg-brand-teal text-white shadow-sm"
                      : "text-brand-charcoal hover:bg-muted"
                  )}
                >
                  <GroupIcon className="size-5" />
                  {group.id === "lab" && pendingLabCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-orange text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
                      {pendingLabCount}
                    </span>
                  )}
                </button>
                <span
                  className={cn(
                    "text-[10px] font-extrabold tracking-wider",
                    isGroupActive
                      ? group.accent === "orange"
                        ? "text-brand-orange"
                        : "text-brand-teal"
                      : "text-muted-foreground"
                  )}
                >
                  {group.title}
                </span>
              </div>
            );
          }

          return (
            <div key={group.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className="w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 hover:bg-muted/70 transition-colors group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "size-6 rounded-md flex items-center justify-center shrink-0",
                      isGroupActive
                        ? group.accent === "orange"
                          ? "bg-brand-orange text-white"
                          : "bg-brand-teal text-white"
                        : group.accent === "orange"
                        ? "bg-brand-orange-soft text-brand-orange"
                        : "bg-brand-teal-soft text-brand-teal"
                    )}
                  >
                    <GroupIcon className="size-3.5" />
                  </span>
                  <div className="text-left min-w-0">
                    <p
                      className={cn(
                        "text-xs font-extrabold tracking-wider leading-none",
                        isGroupActive
                          ? group.accent === "orange"
                            ? "text-brand-orange-dark"
                            : "text-brand-teal"
                          : "text-foreground"
                      )}
                    >
                      {group.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                      {group.subtitle}
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={cn(
                    "size-3.5 text-muted-foreground transition-transform shrink-0",
                    isExpanded ? "rotate-0" : "-rotate-90"
                  )}
                />
              </button>

              {isExpanded && (
                <div className="ml-3 pl-2.5 border-l-2 border-border/70 space-y-0.5">
                  {group.items.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={item.onClick}
                        className={cn(
                          "w-full px-2.5 py-1.5 rounded-lg flex items-center justify-between gap-2 text-left transition-all",
                          item.active
                            ? group.accent === "orange"
                              ? "bg-brand-orange text-white shadow-xs"
                              : "bg-brand-teal text-white shadow-xs"
                            : "text-foreground hover:bg-muted/80"
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <ItemIcon
                            className={cn(
                              "size-4 shrink-0",
                              item.active
                                ? "text-white"
                                : group.accent === "orange"
                                ? "text-brand-orange"
                                : "text-brand-teal"
                            )}
                          />
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold leading-tight truncate">
                              {item.label}
                            </p>
                            <p
                              className={cn(
                                "text-[10px] leading-tight mt-0.5 truncate",
                                item.active
                                  ? "text-white/80"
                                  : "text-muted-foreground"
                              )}
                            >
                              {item.hint}
                            </p>
                          </div>
                        </div>

                        {typeof item.badge === "number" && (
                          <span
                            className={cn(
                              "min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums shrink-0",
                              item.active
                                ? "bg-white/25 text-white"
                                : item.badgeTone === "orange"
                                ? "bg-brand-orange text-white"
                                : item.badgeTone === "teal"
                                ? "bg-brand-teal-soft text-brand-teal"
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer: Logged-in Desk Account + Reset + Sign Out */}
      <div
        className={cn(
          "border-t border-border p-2.5 bg-muted/30 shrink-0",
          isCollapsed && "px-2 flex flex-col items-center gap-2"
        )}
      >
        {isCollapsed ? (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleReset}
              title="Reset sample demo data"
              aria-label="Reset sample demo data"
              className="text-muted-foreground hover:text-brand-orange"
            >
              <RotateCcw className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              onClick={logout}
              title="Sign Out"
              aria-label="Sign Out"
              className="text-brand-charcoal hover:bg-brand-orange-soft hover:text-brand-orange-dark hover:border-brand-orange/30"
            >
              <LogOut className="size-4" />
            </Button>
          </>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white border border-border/80">
              <div className="flex items-center gap-2 min-w-0">
                <span className="size-2 rounded-full bg-brand-teal shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-mono font-bold text-brand-teal truncate">
                    swethahospitals
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Authorized Desk
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={handleReset}
                title="Reset sample demo data"
                aria-label="Reset sample demo data"
                className="text-muted-foreground hover:text-brand-orange shrink-0"
              >
                <RotateCcw className="size-3.5" />
              </Button>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={logout}
              className="w-full h-9 bg-white border-border text-brand-charcoal hover:bg-brand-orange-soft hover:text-brand-orange-dark hover:border-brand-orange/30 font-semibold"
            >
              <LogOut className="size-3.5" />
              Sign Out
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={cn(
          "hidden lg:block sticky top-0 h-screen shrink-0 border-r border-border bg-white transition-[width] duration-200 no-print z-20",
          collapsed ? "w-[74px]" : "w-[276px]"
        )}
      >
        {renderSidebarBody(collapsed, false)}
      </aside>

      {/* Mobile Overlay Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full border-r border-border shadow-xl">
            {renderSidebarBody(false, true)}
          </aside>
        </div>
      )}
    </>
  );
}
