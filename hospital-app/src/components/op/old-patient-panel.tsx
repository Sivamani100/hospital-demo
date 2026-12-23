"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  FileText,
  Printer,
  Receipt as ReceiptIcon,
  User,
  FlaskConical,
  CheckCircle2,
  Clock,
  ZoomIn,
  Plus,
} from "lucide-react";
import { useHospital } from "@/components/hospital-provider";
import { searchPatients } from "@/lib/search";
import { formatDate, formatDateTime, formatINRWithSlash } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { LabReportPhoto, Patient, Receipt } from "@/types/hospital";

interface OldPatientPanelProps {
  initialRefNo?: string;
  onAddTests: (refNo: string) => void;
}

function receiptTypeLabel(type: Receipt["type"]) {
  if (type === "consultation") return "OP Consultation";
  if (type === "lab") return "Lab Tests";
  return "Pharmacy";
}

function receiptTypeClass(type: Receipt["type"]) {
  if (type === "consultation")
    return "bg-brand-teal-soft text-brand-teal border-brand-teal/20";
  if (type === "lab")
    return "bg-brand-orange-soft text-brand-orange-dark border-brand-orange/25";
  return "bg-muted text-brand-charcoal border-border";
}

export function OldPatientPanel({
  initialRefNo,
  onAddTests,
}: OldPatientPanelProps) {
  const {
    patients,
    getReceiptsForPatient,
    getLabOrdersForPatient,
    openPrintDocument,
  } = useHospital();

  const [query, setQuery] = useState(initialRefNo ?? "");
  const [selectedRefNo, setSelectedRefNo] = useState<string | null>(
    initialRefNo ?? null
  );
  const [zoomPhoto, setZoomPhoto] = useState<LabReportPhoto | null>(null);

  const results = useMemo(
    () => searchPatients(patients, query),
    [patients, query]
  );

  const selectedPatient: Patient | null = useMemo(() => {
    if (!selectedRefNo) return null;
    return patients.find((p) => p.refNo === selectedRefNo) ?? null;
  }, [patients, selectedRefNo]);

  const patientReceipts = useMemo(
    () => (selectedPatient ? getReceiptsForPatient(selectedPatient.refNo) : []),
    [selectedPatient, getReceiptsForPatient]
  );

  const patientLabOrders = useMemo(
    () => (selectedPatient ? getLabOrdersForPatient(selectedPatient.refNo) : []),
    [selectedPatient, getLabOrdersForPatient]
  );

  const totalReportsCount = useMemo(
    () =>
      patientLabOrders.reduce(
        (sum, o) => sum + o.tests.reduce((s, t) => s + t.photos.length, 0),
        0
      ),
    [patientLabOrders]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Search Ref. No + Patient Profile List */}
      <Card className="lg:col-span-4 bg-white border-border shadow-xs py-0 gap-0">
        <CardHeader className="px-5 py-4 border-b border-border">
          <CardTitle className="text-base font-bold">
            Find Old Patient
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            Enter 6-digit Ref. No — matching profile appears on top.
          </p>
          <div className="relative mt-3">
            <Search className="size-4 text-brand-teal absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Search Ref. No, name, or phone..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 pl-9 font-mono text-sm bg-white"
            />
          </div>
        </CardHeader>

        <CardContent className="p-3 space-y-2 max-h-[560px] overflow-y-auto">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              No patient matches &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((p, idx) => {
              const active = selectedRefNo === p.refNo;
              const receiptsCount = getReceiptsForPatient(p.refNo).length;
              const orders = getLabOrdersForPatient(p.refNo);
              const photoCount = orders.reduce(
                (s, o) => s + o.tests.reduce((ts, t) => ts + t.photos.length, 0),
                0
              );

              return (
                <button
                  key={p.refNo}
                  type="button"
                  onClick={() => setSelectedRefNo(p.refNo)}
                  className={cn(
                    "w-full text-left p-3.5 rounded-xl border transition-all",
                    active
                      ? "border-brand-teal bg-brand-teal-soft/80 shadow-xs"
                      : "border-border bg-white hover:border-brand-teal/40 hover:bg-muted/40"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-foreground truncate">
                          {p.name}
                        </span>
                        {query.trim() && idx === 0 && (
                          <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-brand-orange text-white shrink-0">
                            Top
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {p.age} yrs · <span className="font-mono">{p.phone}</span>
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="font-mono text-[11px] font-bold text-brand-teal border-brand-teal/30 bg-white shrink-0"
                    >
                      {p.refNo}
                    </Badge>
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{formatDate(p.createdAt)}</span>
                    <div className="flex items-center gap-2">
                      <span>{receiptsCount} receipts</span>
                      <span>·</span>
                      <span
                        className={cn(
                          "font-semibold",
                          photoCount > 0 ? "text-brand-teal" : "text-muted-foreground"
                        )}
                      >
                        {photoCount} reports
                      </span>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Right: Selected Patient Profile — Reports (Print Only) & Receipts with Dates */}
      <div className="lg:col-span-8">
        {!selectedPatient ? (
          <Card className="bg-white border-border shadow-xs">
            <CardContent className="py-16 text-center space-y-2">
              <div className="size-12 rounded-full bg-brand-teal-soft text-brand-teal mx-auto flex items-center justify-center">
                <User className="size-6" />
              </div>
              <p className="text-base font-bold text-foreground">
                Select a patient profile
              </p>
              <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                Search by 6-digit Ref. No on the left and click the patient to view
                all lab reports (ready to print) and dated receipts.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-white border-border shadow-xs py-0 gap-0 overflow-hidden">
            <div className="h-1.5 w-full flex">
              <div className="w-1/4 bg-brand-orange" />
              <div className="w-3/4 bg-brand-teal" />
            </div>

            <CardHeader className="px-6 py-5 border-b border-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="size-12 rounded-full bg-brand-teal text-white flex items-center justify-center font-bold text-lg shrink-0">
                  {selectedPatient.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-foreground">
                      {selectedPatient.name}
                    </h2>
                    <Badge className="font-mono font-bold bg-brand-teal text-white hover:bg-brand-teal">
                      REF: {selectedPatient.refNo}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Age: <strong>{selectedPatient.age} yrs</strong> · Ph:{" "}
                    <strong className="font-mono">{selectedPatient.phone}</strong> ·{" "}
                    Consultant: <strong>{selectedPatient.primaryDoctorName}</strong>
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    First Registered: {formatDateTime(selectedPatient.createdAt)}
                  </p>
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                onClick={() => onAddTests(selectedPatient.refNo)}
                className="bg-brand-orange hover:bg-brand-orange-dark text-white font-bold shrink-0"
              >
                <Plus className="size-3.5" />
                Add Lab Tests
              </Button>
            </CardHeader>

            <CardContent className="p-6">
              <Tabs defaultValue="reports" className="w-full space-y-4">
                <TabsList className="w-full sm:w-auto h-10 p-1 bg-muted rounded-xl">
                  <TabsTrigger
                    value="reports"
                    className="px-4 py-1.5 font-semibold rounded-lg data-active:bg-white data-active:text-brand-teal"
                  >
                    <FlaskConical className="size-4" />
                    Lab Reports ({totalReportsCount})
                  </TabsTrigger>
                  <TabsTrigger
                    value="receipts"
                    className="px-4 py-1.5 font-semibold rounded-lg data-active:bg-white data-active:text-brand-teal"
                  >
                    <ReceiptIcon className="size-4" />
                    Receipts &amp; Bills ({patientReceipts.length})
                  </TabsTrigger>
                </TabsList>

                {/* Tab 1: Lab Reports (Read-Only / Print Only in OP) */}
                <TabsContent value="reports" className="space-y-4">
                  <div className="rounded-lg bg-brand-teal-soft/60 border border-brand-teal/15 px-3.5 py-2 text-xs text-brand-teal-dark flex items-center gap-2">
                    <FileText className="size-4 shrink-0" />
                    <span>
                      Reports uploaded by <strong>LAB</strong> appear here
                      automatically. OP desk has <strong>print-only</strong> access.
                    </span>
                  </div>

                  {patientLabOrders.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-border rounded-xl text-sm text-muted-foreground">
                      No lab test orders have been sent for this patient yet.
                    </div>
                  ) : (
                    patientLabOrders.map((order) => {
                      const allPhotos = order.tests.flatMap((t) =>
                        t.photos.map((p) => ({
                          ...p,
                          testCode: p.testCode ?? t.code,
                          testName: p.testName ?? t.name,
                        }))
                      );
                      const hasReports = allPhotos.length > 0;

                      return (
                        <div
                          key={order.id}
                          className="border border-border rounded-xl overflow-hidden bg-white"
                        >
                          <div className="px-4 py-3 bg-muted/40 border-b border-border flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-foreground">
                                  {order.receiptNo}
                                </span>
                                {hasReports ? (
                                  <Badge className="bg-brand-teal text-white hover:bg-brand-teal text-[10px]">
                                    <CheckCircle2 className="size-3" />
                                    Report Received
                                  </Badge>
                                ) : (
                                  <Badge className="bg-brand-orange-soft text-brand-orange-dark hover:bg-brand-orange-soft text-[10px] border border-brand-orange/25">
                                    <Clock className="size-3" />
                                    Pending at Lab
                                  </Badge>
                                )}
                              </div>
                              <p className="text-[11px] text-muted-foreground mt-0.5">
                                Sent: {formatDateTime(order.sentAt)}
                                {order.syncedToOpAt &&
                                  ` · Report Received: ${formatDateTime(
                                    order.syncedToOpAt
                                  )}`}
                              </p>
                            </div>

                            {hasReports && (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() =>
                                  openPrintDocument({
                                    kind: "lab-report",
                                    order,
                                  })
                                }
                                className="bg-brand-teal hover:bg-brand-teal-dark text-white font-bold"
                              >
                                <Printer className="size-3.5" />
                                Print Report
                              </Button>
                            )}
                          </div>

                          <div className="p-4 space-y-3">
                            <div className="flex flex-wrap gap-1.5">
                              {order.tests.map((t) => (
                                <span
                                  key={t.testId}
                                  className="px-2 py-0.5 rounded-md text-xs font-medium bg-brand-teal-soft text-brand-teal border border-brand-teal/15"
                                >
                                  <strong className="font-mono">{t.code}</strong> ·{" "}
                                  {t.name}
                                </span>
                              ))}
                            </div>

                            {hasReports ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                {allPhotos.map((photo) => (
                                  <div
                                    key={photo.id}
                                    className="group relative border border-border rounded-lg overflow-hidden bg-muted/20"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => setZoomPhoto(photo)}
                                      className="block w-full h-44 overflow-hidden bg-white"
                                      title="Click to enlarge"
                                    >
                                      <img
                                        src={photo.dataUrl}
                                        alt={photo.fileName}
                                        className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform"
                                      />
                                    </button>
                                    <div className="px-3 py-2 border-t border-border bg-white flex items-center justify-between gap-2 text-xs">
                                      <div className="min-w-0">
                                        <p className="font-semibold text-foreground truncate">
                                          {photo.testCode} — {photo.fileName}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground">
                                          {formatDateTime(photo.uploadedAt)}
                                        </p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => setZoomPhoto(photo)}
                                        className="text-brand-teal hover:text-brand-teal-dark shrink-0"
                                        aria-label="Zoom report"
                                      >
                                        <ZoomIn className="size-4" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-muted-foreground pt-1">
                                Waiting for LAB to mark completed and upload report photos.
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </TabsContent>

                {/* Tab 2: Dated Receipts (Consultation / Lab / Pharmacy) */}
                <TabsContent value="receipts" className="space-y-3">
                  {patientReceipts.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-border rounded-xl text-sm text-muted-foreground">
                      No receipts recorded for this patient yet.
                    </div>
                  ) : (
                    patientReceipts.map((r) => (
                      <div
                        key={r.id}
                        className="border border-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-brand-teal/30 transition-colors"
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-foreground">
                              {r.receiptNo}
                            </span>
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px] font-bold uppercase",
                                receiptTypeClass(r.type)
                              )}
                            >
                              {receiptTypeLabel(r.type)}
                            </Badge>
                            {r.paid && (
                              <Badge className="bg-brand-teal-soft text-brand-teal hover:bg-brand-teal-soft text-[10px]">
                                Paid
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {formatDateTime(r.createdAt)}
                            {r.doctorName ? ` · ${r.doctorName}` : ""}
                          </p>
                          <p className="text-xs text-foreground/85 truncate">
                            {r.items
                              .map((i) =>
                                i.qty > 1 ? `${i.name} (×${i.qty})` : i.name
                              )
                              .join(", ")}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono text-lg font-extrabold text-brand-teal tabular-nums">
                            {formatINRWithSlash(r.totalAmount)}
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              openPrintDocument({ kind: "receipt", receipt: r })
                            }
                            className="border-brand-teal/30 text-brand-teal hover:bg-brand-teal-soft font-bold"
                          >
                            <Printer className="size-3.5" />
                            Print
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Lightbox Dialog for Viewing Lab Report Photo */}
      <Dialog
        open={Boolean(zoomPhoto)}
        onOpenChange={(open) => {
          if (!open) setZoomPhoto(null);
        }}
      >
        <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-sm font-bold truncate">
              {zoomPhoto?.testCode} — {zoomPhoto?.fileName}
            </DialogTitle>
          </DialogHeader>
          {zoomPhoto && (
            <div className="flex-1 overflow-auto flex justify-center bg-muted/40 rounded-lg p-3">
              <img
                src={zoomPhoto.dataUrl}
                alt={zoomPhoto.fileName}
                className="max-w-full max-h-[70vh] object-contain"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
