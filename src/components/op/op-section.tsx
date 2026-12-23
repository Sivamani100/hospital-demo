"use client";

import React from "react";
import {
  UserPlus,
  FolderSearch,
  FlaskConical,
  Printer,
  ArrowRight,
} from "lucide-react";
import { useHospital } from "@/components/hospital-provider";
import { NewPatientConsultation } from "@/components/op/new-patient-consultation";
import { AddTestsPanel } from "@/components/op/add-tests-panel";
import { OldPatientPanel } from "@/components/op/old-patient-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, formatINRWithSlash } from "@/lib/format";
import { cn } from "@/lib/utils";

export function OpSection() {
  const {
    patients,
    receipts,
    completedLabReportsCount,
    pendingLabCount,
    opSubView,
    openOpView,
    preselectedTestRefNo,
    preselectedOldRefNo,
    navigateToAddTests,
    navigateToPatientProfile,
    openPrintDocument,
  } = useHospital();

  const recentPatients = [...patients]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Section Header with the 2 primary buttons: [New Patient] [Old Patient] */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-xl border border-border shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-foreground tracking-tight">
            {opSubView === "new" && "OP — New Patient Registration"}
            {opSubView === "tests" && "OP — Add Prescribed Lab Tests"}
            {opSubView === "old" && "OP — Old Patient Records"}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {opSubView === "new" &&
              "Auto-generated 6-digit Ref. No, personal details, consultant doctor selection & bill."}
            {opSubView === "tests" &&
              "Search by Ref. No, quickly type shortcuts like CUE / CBC, print test bill & send to LAB."}
            {opSubView === "old" &&
              "Search patient by Ref. No to print lab reports received from LAB and view dated receipts."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            size="lg"
            onClick={() => openOpView("new")}
            className={cn(
              "h-10 px-4 font-bold text-sm transition-all",
              opSubView === "new" || opSubView === "tests"
                ? "bg-brand-teal hover:bg-brand-teal-dark text-white shadow-sm"
                : "bg-brand-teal-soft text-brand-teal hover:bg-brand-teal/15 border border-brand-teal/20"
            )}
          >
            <UserPlus className="size-4" />
            New Patient
          </Button>
          <Button
            type="button"
            size="lg"
            onClick={() => openOpView("old")}
            className={cn(
              "h-10 px-4 font-bold text-sm transition-all",
              opSubView === "old"
                ? "bg-brand-orange hover:bg-brand-orange-dark text-white shadow-sm"
                : "bg-brand-orange-soft text-brand-orange-dark hover:bg-brand-orange/15 border border-brand-orange/25"
            )}
          >
            <FolderSearch className="size-4" />
            Old Patient
          </Button>
        </div>
      </div>

      {/* Compact Live Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => openOpView("old")}
          className="text-left bg-white border border-border hover:border-brand-teal/40 rounded-xl px-4 py-3 flex items-center justify-between transition-colors"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Registered Patients
            </p>
            <p className="text-xl font-extrabold text-foreground tabular-nums mt-0.5">
              {patients.length}
            </p>
          </div>
          <span className="size-9 rounded-lg bg-brand-teal-soft text-brand-teal flex items-center justify-center">
            <UserPlus className="size-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => openOpView("tests")}
          className="text-left bg-white border border-border hover:border-brand-orange/40 rounded-xl px-4 py-3 flex items-center justify-between transition-colors"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Sent to Lab (Pending)
            </p>
            <p className="text-xl font-extrabold text-brand-orange tabular-nums mt-0.5">
              {pendingLabCount}
            </p>
          </div>
          <span className="size-9 rounded-lg bg-brand-orange-soft text-brand-orange flex items-center justify-center">
            <FlaskConical className="size-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => openOpView("old")}
          className="text-left bg-white border border-border hover:border-brand-teal/40 rounded-xl px-4 py-3 flex items-center justify-between transition-colors"
        >
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Reports Ready to Print
            </p>
            <p className="text-xl font-extrabold text-brand-teal tabular-nums mt-0.5">
              {completedLabReportsCount}
            </p>
          </div>
          <span className="size-9 rounded-lg bg-brand-teal-soft text-brand-teal flex items-center justify-center">
            <FolderSearch className="size-4" />
          </span>
        </button>
      </div>

      {/* Main Active Sub-View */}
      {opSubView === "new" && (
        <div className="space-y-6">
          <NewPatientConsultation onGoToAddTests={navigateToAddTests} />

          {/* Recent OP Registrations Quick Table */}
          <Card className="bg-white border-border shadow-xs py-0 gap-0 overflow-hidden">
            <CardHeader className="px-6 py-4 border-b border-border flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold">
                  Recent OP Registrations
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Quickly add lab tests, open profile/reports, or reprint doctor
                  bill.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openOpView("old")}
                className="text-brand-teal border-brand-teal/30 hover:bg-brand-teal-soft font-semibold"
              >
                View All Patients
                <ArrowRight className="size-3.5" />
              </Button>
            </CardHeader>

            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm min-w-[680px]">
                <thead className="bg-muted/50 text-[11px] uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="py-2.5 px-5 text-left font-bold">Ref. No</th>
                    <th className="py-2.5 px-4 text-left font-bold">Patient</th>
                    <th className="py-2.5 px-4 text-left font-bold">Consultant</th>
                    <th className="py-2.5 px-4 text-right font-bold">Fee</th>
                    <th className="py-2.5 px-5 text-right font-bold">Quick Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {recentPatients.map((p) => {
                    const consultReceipt = receipts.find(
                      (r) => r.refNo === p.refNo && r.type === "consultation"
                    );
                    return (
                      <tr key={p.refNo} className="hover:bg-muted/30">
                        <td className="py-3 px-5">
                          <Badge
                            variant="outline"
                            className="font-mono font-bold text-brand-teal border-brand-teal/30 bg-brand-teal-soft/50"
                          >
                            {p.refNo}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-foreground">{p.name}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {p.age} yrs · <span className="font-mono">{p.phone}</span>{" "}
                            · {formatDateTime(p.createdAt)}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-foreground font-medium">
                          {p.primaryDoctorName}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-brand-teal tabular-nums">
                          {formatINRWithSlash(p.consultationFee)}
                        </td>
                        <td className="py-3 px-5">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              onClick={() => navigateToAddTests(p.refNo)}
                              className="border-brand-orange/35 text-brand-orange-dark hover:bg-brand-orange-soft font-semibold"
                            >
                              <FlaskConical className="size-3" />
                              Add Tests
                            </Button>
                            <Button
                              type="button"
                              size="xs"
                              variant="outline"
                              onClick={() => navigateToPatientProfile(p.refNo)}
                              className="border-brand-teal/30 text-brand-teal hover:bg-brand-teal-soft font-semibold"
                            >
                              Profile
                            </Button>
                            {consultReceipt && (
                              <Button
                                type="button"
                                size="icon-xs"
                                variant="ghost"
                                title="Reprint consultation bill"
                                onClick={() =>
                                  openPrintDocument({
                                    kind: "receipt",
                                    receipt: consultReceipt,
                                  })
                                }
                                className="text-muted-foreground hover:text-brand-teal"
                              >
                                <Printer className="size-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      )}

      {opSubView === "tests" && (
        <AddTestsPanel
          key={preselectedTestRefNo ?? "default-tests"}
          initialRefNo={preselectedTestRefNo}
        />
      )}

      {opSubView === "old" && (
        <OldPatientPanel
          key={preselectedOldRefNo ?? "default-old"}
          initialRefNo={preselectedOldRefNo}
          onAddTests={navigateToAddTests}
        />
      )}
    </div>
  );
}
