"use client";

import React, { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Printer, X, CheckCircle2 } from "lucide-react";
import { useHospital } from "@/components/hospital-provider";
import { HOSPITAL_INFO } from "@/data/catalog";
import { formatDateTime, formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { LabOrder, PrintDocument, Receipt } from "@/types/hospital";

function getReceiptLabel(type: Receipt["type"]) {
  if (type === "consultation") return "OP Consultation Bill";
  if (type === "lab") return "Diagnostic Lab Test Bill";
  return "Pharmacy Cash Bill";
}

function PrintableReceiptContent({ receipt }: { receipt: Receipt }) {
  return (
    <div className="bg-white text-[#111827] p-6 sm:p-8 rounded-lg border border-border print:border-0 print:p-0">
      {/* Top Accent Bar */}
      <div className="h-1.5 w-full flex mb-5 rounded-full overflow-hidden print:rounded-none">
        <div className="w-1/3 bg-[#e86028]" />
        <div className="w-2/3 bg-[#206868]" />
      </div>

      {/* Letterhead */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#dce5e5]">
        <div className="flex items-center gap-3">
          <img
            src="/images/swetha-mark.png"
            alt="Swetha Hospitals"
            className="h-10 w-auto object-contain"
          />
          <div>
            <div className="text-xl font-extrabold tracking-tight leading-none">
              <span className="text-[#e86028]">SWETHA</span>{" "}
              <span className="text-[#206868]">HOSPITALS</span>
            </div>
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#505050] mt-1">
              {HOSPITAL_INFO.tagline}
            </p>
            <p className="text-[11px] text-[#546464] mt-0.5">
              {HOSPITAL_INFO.address} · {HOSPITAL_INFO.phone}
            </p>
          </div>
        </div>
        <div className="text-right">
          <span className="inline-block px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider bg-[#eef5f5] text-[#206868]">
            {getReceiptLabel(receipt.type)}
          </span>
          <p className="text-xs font-mono font-semibold text-[#142424] mt-1.5">
            Bill No: {receipt.receiptNo}
          </p>
          <p className="text-[11px] text-[#546464]">
            {formatDateTime(receipt.createdAt)}
          </p>
        </div>
      </div>

      {/* Patient Meta Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-b border-[#dce5e5] text-xs">
        <div>
          <p className="text-[#546464] uppercase tracking-wider text-[10px] font-semibold">
            Ref. No
          </p>
          <p className="font-mono text-sm font-bold text-[#206868] mt-0.5">
            {receipt.refNo}
          </p>
        </div>
        <div>
          <p className="text-[#546464] uppercase tracking-wider text-[10px] font-semibold">
            Patient Name
          </p>
          <p className="font-bold text-[#142424] mt-0.5 text-sm">
            {receipt.patientName}
          </p>
        </div>
        <div>
          <p className="text-[#546464] uppercase tracking-wider text-[10px] font-semibold">
            Age / Phone
          </p>
          <p className="font-medium text-[#142424] mt-0.5">
            {receipt.patientAge} yrs · {receipt.patientPhone}
          </p>
        </div>
        <div>
          <p className="text-[#546464] uppercase tracking-wider text-[10px] font-semibold">
            Consultant
          </p>
          <p className="font-medium text-[#142424] mt-0.5">
            {receipt.doctorName || "—"}
          </p>
        </div>
      </div>

      {/* Line Items Table */}
      <div className="py-4">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b-2 border-[#206868] text-left text-[11px] uppercase tracking-wider text-[#206868]">
              <th className="py-2 pr-2 font-bold w-10">#</th>
              <th className="py-2 px-2 font-bold">
                {receipt.type === "lab"
                  ? "Test Name"
                  : receipt.type === "pharmacy"
                  ? "Medicine"
                  : "Description"}
              </th>
              <th className="py-2 px-2 font-bold text-center w-16">Qty</th>
              <th className="py-2 px-2 font-bold text-right w-24">Rate</th>
              <th className="py-2 pl-2 font-bold text-right w-28">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef3f3]">
            {receipt.items.map((item, idx) => (
              <tr key={`${item.name}-${idx}`} className="align-top">
                <td className="py-2.5 pr-2 text-[#546464] tabular-nums">
                  {idx + 1}
                </td>
                <td className="py-2.5 px-2">
                  <div className="font-semibold text-[#142424] flex flex-wrap items-center gap-1.5">
                    {item.code && item.code !== "OPD" && (
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#eef5f5] text-[#206868]">
                        {item.code}
                      </span>
                    )}
                    {item.form && (
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#fdf2ed] text-[#d14e1b]">
                        {item.form}
                      </span>
                    )}
                    <span>{item.name}</span>
                  </div>
                </td>
                <td className="py-2.5 px-2 text-center tabular-nums text-[#374151]">
                  {item.qty}
                </td>
                <td className="py-2.5 px-2 text-right tabular-nums text-[#374151]">
                  {formatINR(item.rate)}
                </td>
                <td className="py-2.5 pl-2 text-right font-semibold tabular-nums text-[#142424]">
                  {formatINR(item.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t-2 border-[#dce5e5]">
        <div className="flex items-center gap-2 text-xs font-semibold">
          {receipt.paid ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef5f5] text-[#206868] border border-[#cde0e0]">
              <CheckCircle2 className="size-3.5" />
              PAID
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#fdf2ed] text-[#d14e1b] border border-[#f5d3c4]">
              PAYMENT PENDING
            </span>
          )}
          <span className="text-[#546464] font-normal">
            Keep this Ref. No for lab tests &amp; pharmacy.
          </span>
        </div>

        <div className="text-right min-w-[180px]">
          <p className="text-[11px] uppercase tracking-wider font-semibold text-[#546464]">
            Grand Total
          </p>
          <p className="text-2xl font-extrabold tabular-nums text-[#206868]">
            {formatINR(receipt.totalAmount)}/-
          </p>
        </div>
      </div>

      {/* Footer Signature */}
      <div className="flex items-end justify-between mt-10 pt-4 border-t border-dashed border-[#dce5e5] text-[11px] text-[#546464]">
        <span>Get well soon · Thank you for choosing Swetha Hospitals.</span>
        <span className="font-semibold text-[#142424]">Authorized Signatory</span>
      </div>
    </div>
  );
}

function PrintableLabReportContent({
  order,
  selectedTestId,
}: {
  order: LabOrder;
  selectedTestId?: string;
}) {
  const photos = useMemo(() => {
    const relevantTests = selectedTestId
      ? order.tests.filter((t) => t.testId === selectedTestId)
      : order.tests;
    return relevantTests.flatMap((t) =>
      t.photos.map((p) => ({
        ...p,
        testCode: p.testCode ?? t.code,
        testName: p.testName ?? t.name,
      }))
    );
  }, [order, selectedTestId]);

  const testNames = useMemo(() => {
    const relevantTests = selectedTestId
      ? order.tests.filter((t) => t.testId === selectedTestId)
      : order.tests;
    return relevantTests.map((t) => `${t.code} — ${t.name}`);
  }, [order, selectedTestId]);

  return (
    <div className="bg-white text-[#111827] p-6 sm:p-8 rounded-lg border border-border print:border-0 print:p-0 space-y-5">
      <div className="h-1.5 w-full flex rounded-full overflow-hidden print:rounded-none">
        <div className="w-1/3 bg-[#e86028]" />
        <div className="w-2/3 bg-[#206868]" />
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#dce5e5]">
        <div className="flex items-center gap-3">
          <img
            src="/images/swetha-mark.png"
            alt="Swetha Hospitals"
            className="h-10 w-auto object-contain"
          />
          <div>
            <div className="text-xl font-extrabold tracking-tight leading-none">
              <span className="text-[#e86028]">SWETHA</span>{" "}
              <span className="text-[#206868]">HOSPITALS</span>
            </div>
            <p className="text-[10px] font-semibold tracking-[0.14em] text-[#505050] mt-1">
              DIAGNOSTIC LABORATORY REPORT
            </p>
          </div>
        </div>
        <div className="text-right text-xs">
          <p className="font-mono font-bold text-[#206868] text-sm">
            REF: {order.refNo}
          </p>
          <p className="text-[#546464] mt-0.5">
            {order.syncedToOpAt
              ? formatDateTime(order.syncedToOpAt)
              : formatDateTime(order.sentAt)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pb-3 border-b border-[#dce5e5]">
        <div>
          <p className="text-[#546464] text-[10px] uppercase font-semibold">
            Patient Name
          </p>
          <p className="font-bold text-sm text-[#142424]">
            {order.patientName}
          </p>
        </div>
        <div>
          <p className="text-[#546464] text-[10px] uppercase font-semibold">
            Age / Phone
          </p>
          <p className="font-medium text-[#142424]">
            {order.patientAge} yrs · {order.patientPhone}
          </p>
        </div>
        <div>
          <p className="text-[#546464] text-[10px] uppercase font-semibold">
            Consultant
          </p>
          <p className="font-medium text-[#142424]">{order.doctorName}</p>
        </div>
        <div>
          <p className="text-[#546464] text-[10px] uppercase font-semibold">
            Receipt No
          </p>
          <p className="font-mono font-semibold text-[#142424]">
            {order.receiptNo}
          </p>
        </div>
      </div>

      <div className="text-xs">
        <p className="text-[#546464] font-semibold uppercase tracking-wider text-[10px] mb-1.5">
          Included Tests
        </p>
        <div className="flex flex-wrap gap-1.5">
          {testNames.map((t) => (
            <span
              key={t}
              className="px-2 py-0.5 rounded bg-[#eef5f5] text-[#206868] font-medium"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {photos.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#546464] border border-dashed border-[#dce5e5] rounded-lg">
            No report photos uploaded yet for this selection.
          </div>
        ) : (
          photos.map((photo, idx) => (
            <div
              key={photo.id}
              className="border border-[#dce5e5] rounded-lg overflow-hidden break-inside-avoid"
            >
              <div className="px-3 py-2 bg-[#f5f8f8] border-b border-[#dce5e5] flex items-center justify-between text-xs">
                <span className="font-semibold text-[#142424]">
                  Report {idx + 1}: {photo.testCode} — {photo.testName}
                </span>
                <span className="text-[#546464]">
                  {formatDateTime(photo.uploadedAt)}
                </span>
              </div>
              <div className="p-2 bg-white flex justify-center">
                <img
                  src={photo.dataUrl}
                  alt={photo.fileName}
                  className="max-w-full max-h-[820px] object-contain"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function PrintSheetContent({ doc }: { doc: PrintDocument }) {
  if (doc.kind === "receipt") {
    return <PrintableReceiptContent receipt={doc.receipt} />;
  }
  return (
    <PrintableLabReportContent
      order={doc.order}
      selectedTestId={doc.selectedTestId}
    />
  );
}

export function PrintDocumentDialog() {
  const { printDoc, closePrintDocument } = useHospital();

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (printDoc) {
      document.body.classList.add("has-print-sheet");
    } else {
      document.body.classList.remove("has-print-sheet");
    }
    return () => {
      document.body.classList.remove("has-print-sheet");
    };
  }, [printDoc]);

  const handlePrint = () => {
    window.print();
  };

  if (!printDoc) return null;

  const title =
    printDoc.kind === "receipt"
      ? `${getReceiptLabel(printDoc.receipt.type)} — ${printDoc.receipt.receiptNo}`
      : `Lab Report — ${printDoc.order.patientName} (Ref ${printDoc.order.refNo})`;

  return (
    <>
      <Dialog
        open={Boolean(printDoc)}
        onOpenChange={(open) => {
          if (!open) closePrintDocument();
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-3xl max-h-[92vh] flex flex-col gap-0 p-0 overflow-hidden no-print"
        >
          <DialogHeader className="px-5 py-3.5 border-b border-border flex flex-row items-center justify-between gap-3 bg-white">
            <DialogTitle className="text-sm sm:text-base font-bold text-foreground truncate">
              {title}
            </DialogTitle>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                onClick={handlePrint}
                className="bg-brand-teal hover:bg-brand-teal-dark text-white"
                size="sm"
              >
                <Printer className="size-4" />
                Print Now
              </Button>
              <Button
                variant="outline"
                size="icon-sm"
                onClick={closePrintDocument}
                aria-label="Close print preview"
              >
                <X className="size-4" />
              </Button>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto bg-muted/60 p-4 sm:p-6">
            <PrintSheetContent doc={printDoc} />
          </div>
        </DialogContent>
      </Dialog>

      {/* Dedicated portal target visible ONLY during window.print() */}
      {typeof document !== "undefined" &&
        createPortal(
          <div id="swetha-print-sheet">
            <PrintSheetContent doc={printDoc} />
          </div>,
          document.body
        )}
    </>
  );
}
