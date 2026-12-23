"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Search,
  CheckCircle2,
  Clock,
  Upload,
  FlaskConical,
  Trash2,
  ImagePlus,
  CheckCheck,
  User,
  ZoomIn,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useHospital } from "@/components/hospital-provider";
import { compressImageToDataUrl } from "@/lib/image-utils";
import { formatDateTime } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { LabOrder, LabOrderTest, LabReportPhoto } from "@/types/hospital";

function TestUploadRow({
  orderId,
  test,
  onZoomPhoto,
}: {
  orderId: string;
  test: LabOrderTest;
  onZoomPhoto: (photo: LabReportPhoto) => void;
}) {
  const { markLabTestCompleted, addLabReportPhotos, removeLabReportPhoto } =
    useHospital();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const imageFiles = Array.from(files).filter((f) =>
      f.type.startsWith("image/")
    );
    if (imageFiles.length === 0) {
      toast.error("Please upload valid image files (JPG, PNG, or WEBP).");
      return;
    }

    setUploading(true);
    try {
      const processed = await Promise.all(
        imageFiles.map(async (file) => ({
          dataUrl: await compressImageToDataUrl(file),
          fileName: file.name,
          testCode: test.code,
          testName: test.name,
        }))
      );
      addLabReportPhotos(orderId, test.testId, processed);
      toast.success(
        `${processed.length} report photo(s) uploaded for ${test.code} & automatically synced to OP!`
      );
    } catch {
      toast.error("Could not process one or more photos.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const isCompleted = test.status === "completed";

  return (
    <div
      className={cn(
        "rounded-xl border p-4 transition-all",
        isCompleted
          ? "border-brand-teal/25 bg-brand-teal-soft/30"
          : "border-border bg-white"
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <span className="font-mono text-[11px] font-extrabold px-2 py-0.5 rounded bg-brand-teal text-white shrink-0 mt-0.5">
            {test.code}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-foreground">{test.name}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {test.category}
              {test.completedAt
                ? ` · Completed ${formatDateTime(test.completedAt)}`
                : " · Awaiting test completion"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!isCompleted ? (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                markLabTestCompleted(orderId, test.testId);
                toast.success(
                  `${test.code} marked completed! Upload report photos now.`
                );
              }}
              className="bg-brand-teal hover:bg-brand-teal-dark text-white font-bold"
            >
              <CheckCircle2 className="size-3.5" />
              Completed
            </Button>
          ) : (
            <>
              <Badge className="bg-brand-teal text-white hover:bg-brand-teal text-[11px]">
                <CheckCircle2 className="size-3" />
                Completed
              </Badge>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
              <Button
                type="button"
                size="sm"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="bg-brand-orange hover:bg-brand-orange-dark text-white font-bold"
              >
                <Upload className="size-3.5" />
                {uploading
                  ? "Uploading..."
                  : test.photos.length > 0
                  ? "Upload More Photos"
                  : "Upload Photos"}
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Upload Dropzone appears immediately after clicking Completed */}
      {isCompleted && test.photos.length === 0 && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className="mt-3 rounded-lg border-2 border-dashed border-brand-orange/40 bg-brand-orange-soft/50 hover:bg-brand-orange-soft cursor-pointer px-4 py-5 text-center transition-colors"
        >
          <ImagePlus className="size-6 text-brand-orange mx-auto mb-1.5" />
          <p className="text-xs font-bold text-brand-orange-dark">
            Click to upload photos of the {test.code} report (or drag &amp; drop)
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Uploaded photos automatically sync to OP → Old Patient for printing.
          </p>
        </div>
      )}

      {/* Uploaded Report Photos Grid */}
      {test.photos.length > 0 && (
        <div className="mt-3 pt-3 border-t border-brand-teal/15 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-brand-teal inline-flex items-center gap-1">
              <CheckCheck className="size-3.5" />
              {test.photos.length} photo(s) synced automatically to OP · Old Patient
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {test.photos.map((photo) => (
              <div
                key={photo.id}
                className="group relative border border-border rounded-lg overflow-hidden bg-white"
              >
                <button
                  type="button"
                  onClick={() => onZoomPhoto(photo)}
                  className="block w-full h-24 overflow-hidden bg-white"
                  title="Preview photo"
                >
                  <img
                    src={photo.dataUrl}
                    alt={photo.fileName}
                    className="w-full h-full object-contain"
                  />
                </button>
                <div className="px-2 py-1 bg-muted/50 border-t border-border flex items-center justify-between gap-1 text-[10px]">
                  <span className="truncate font-medium text-foreground">
                    {photo.fileName}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onZoomPhoto(photo)}
                      className="text-brand-teal hover:text-brand-teal-dark"
                      aria-label="Zoom photo"
                    >
                      <ZoomIn className="size-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        removeLabReportPhoto(orderId, test.testId, photo.id);
                        toast.info("Photo removed.");
                      }}
                      className="text-muted-foreground hover:text-destructive"
                      aria-label="Remove photo"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function LabSection() {
  const {
    labOrders,
    labFilter: filter,
    setLabFilter: setFilter,
    markAllLabTestsCompleted,
  } = useHospital();
  const [refQuery, setRefQuery] = useState("");
  const [zoomPhoto, setZoomPhoto] = useState<LabReportPhoto | null>(null);

  const stats = useMemo(() => {
    const total = labOrders.length;
    const pending = labOrders.filter(
      (o) => o.status !== "completed" || !o.syncedToOpAt
    ).length;
    const synced = labOrders.filter((o) => Boolean(o.syncedToOpAt)).length;
    return { total, pending, synced };
  }, [labOrders]);

  const filteredOrders: LabOrder[] = useMemo(() => {
    const q = refQuery.trim().toLowerCase();
    const list = labOrders.filter((o) => {
      if (filter === "pending" && o.status === "completed" && o.syncedToOpAt) {
        return false;
      }
      if (filter === "completed" && !o.syncedToOpAt) {
        return false;
      }
      if (!q) return true;
      return (
        o.refNo.toLowerCase().includes(q) ||
        o.patientName.toLowerCase().includes(q) ||
        o.patientPhone.toLowerCase().includes(q) ||
        o.tests.some(
          (t) =>
            t.code.toLowerCase().includes(q) ||
            t.name.toLowerCase().includes(q)
        )
      );
    });

    // Prioritize exact Ref. No match and pending orders at top
    return [...list].sort((a, b) => {
      if (q) {
        const aExact = a.refNo.toLowerCase() === q ? 1 : 0;
        const bExact = b.refNo.toLowerCase() === q ? 1 : 0;
        if (bExact !== aExact) return bExact - aExact;
      }
      return new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime();
    });
  }, [labOrders, refQuery, filter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-border shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <FlaskConical className="size-5 text-brand-teal" />
            LAB — Diagnostic Laboratory
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Search by Ref. No, mark completed tests, and upload report photos —
            reports sync automatically to OP.
          </p>
        </div>

        {/* Search Ref. No */}
        <div className="relative w-full lg:w-[340px] shrink-0">
          <Search className="size-4 text-brand-teal absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            placeholder="Search Ref. No (e.g. 209344)..."
            value={refQuery}
            onChange={(e) => setRefQuery(e.target.value)}
            className="h-11 pl-9 pr-9 font-mono text-sm bg-white border-brand-teal/35 focus-visible:border-brand-teal"
          />
          {refQuery && (
            <button
              type="button"
              onClick={() => setRefQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Pills + Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 bg-white p-1 rounded-xl border border-border">
          {(
            [
              { id: "all", label: `All Sent Tests (${stats.total})` },
              { id: "pending", label: `Pending / Awaiting Upload (${stats.pending})` },
              { id: "completed", label: `Reports Sent to OP (${stats.synced})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all",
                filter === tab.id
                  ? tab.id === "pending"
                    ? "bg-brand-orange text-white shadow-xs"
                    : "bg-brand-teal text-white shadow-xs"
                  : "text-brand-charcoal hover:bg-muted"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {refQuery.trim() && (
          <p className="text-xs text-muted-foreground">
            Showing <strong>{filteredOrders.length}</strong> order(s) matching{" "}
            <span className="font-mono font-bold text-brand-teal">
              {refQuery.trim()}
            </span>
          </p>
        )}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Card className="bg-white border-border">
          <CardContent className="py-14 text-center space-y-2">
            <FlaskConical className="size-8 text-muted-foreground/60 mx-auto" />
            <p className="text-base font-bold text-foreground">
              No matching lab orders
            </p>
            <p className="text-sm text-muted-foreground">
              {refQuery.trim()
                ? "Try clearing your Ref. No search or switching filter tabs."
                : "Tests sent from OP will appear here automatically."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const hasPending = order.tests.some((t) => t.status === "pending");
            const photoTotal = order.tests.reduce(
              (s, t) => s + t.photos.length,
              0
            );
            const highlightedExact =
              refQuery.trim().length >= 3 &&
              order.refNo.toLowerCase() === refQuery.trim().toLowerCase();

            return (
              <Card
                key={order.id}
                className={cn(
                  "bg-white shadow-xs py-0 gap-0 overflow-hidden transition-all",
                  highlightedExact
                    ? "border-2 border-brand-orange ring-4 ring-brand-orange/10"
                    : "border-border"
                )}
              >
                <div
                  className={cn(
                    "h-1 w-full",
                    order.syncedToOpAt ? "bg-brand-teal" : "bg-brand-orange"
                  )}
                />
                <CardHeader className="px-5 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="size-10 rounded-full bg-brand-teal-soft text-brand-teal flex items-center justify-center shrink-0">
                      <User className="size-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-base font-extrabold text-foreground">
                          {order.patientName}
                        </CardTitle>
                        <Badge className="font-mono font-bold bg-brand-teal text-white hover:bg-brand-teal">
                          REF: {order.refNo}
                        </Badge>
                        {order.syncedToOpAt ? (
                          <Badge className="bg-brand-teal-soft text-brand-teal hover:bg-brand-teal-soft border border-brand-teal/20 text-[10px]">
                            <CheckCheck className="size-3" />
                            Report Synced to OP ({photoTotal})
                          </Badge>
                        ) : (
                          <Badge className="bg-brand-orange-soft text-brand-orange-dark hover:bg-brand-orange-soft border border-brand-orange/25 text-[10px]">
                            <Clock className="size-3" />
                            {hasPending ? "Test Pending" : "Awaiting Report Photo"}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Age: <strong>{order.patientAge} yrs</strong> · Ph:{" "}
                        <strong className="font-mono">{order.patientPhone}</strong>{" "}
                        · {order.doctorName} · Sent: {formatDateTime(order.sentAt)}
                      </p>
                    </div>
                  </div>

                  {hasPending && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        markAllLabTestsCompleted(order.id);
                        toast.success(
                          `All tests for ${order.patientName} marked completed. Upload photos below.`
                        );
                      }}
                      className="border-brand-teal/30 text-brand-teal hover:bg-brand-teal-soft font-bold shrink-0"
                    >
                      <CheckCircle2 className="size-3.5" />
                      Mark All Completed
                    </Button>
                  )}
                </CardHeader>

                <CardContent className="p-5 space-y-3 bg-muted/20">
                  {order.tests.map((test) => (
                    <TestUploadRow
                      key={test.testId}
                      orderId={order.id}
                      test={test}
                      onZoomPhoto={(p) => setZoomPhoto(p)}
                    />
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Lightbox for zooming uploaded photos */}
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
