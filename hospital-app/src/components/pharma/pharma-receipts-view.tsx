"use client";

import React, { useMemo, useState } from "react";
import { Search, Printer, ReceiptText, X, Pill } from "lucide-react";
import { useHospital } from "@/components/hospital-provider";
import { formatDateTime, formatINRWithSlash } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export function PharmaReceiptsView() {
  const { receipts, openPrintDocument, openPharmaView } = useHospital();
  const [query, setQuery] = useState("");

  const pharmaReceipts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return receipts
      .filter((r) => r.type === "pharmacy")
      .filter((r) => {
        if (!q) return true;
        return (
          r.receiptNo.toLowerCase().includes(q) ||
          r.refNo.toLowerCase().includes(q) ||
          r.patientName.toLowerCase().includes(q) ||
          r.items.some((i) => i.name.toLowerCase().includes(q))
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [receipts, query]);

  const totalRevenue = useMemo(
    () => pharmaReceipts.reduce((sum, r) => sum + r.totalAmount, 0),
    [pharmaReceipts]
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-border shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <ReceiptText className="size-5 text-brand-orange" />
            PHARMA — Pharmacy Receipts
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Search issued medicine bills by Ref. No, patient name, bill number,
            or medicine and reprint anytime.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-brand-teal-soft border border-brand-teal/20 text-right">
            <p className="text-[10px] uppercase font-bold tracking-wider text-brand-teal">
              Shown Total
            </p>
            <p className="font-mono text-base font-extrabold text-brand-teal tabular-nums">
              {formatINRWithSlash(totalRevenue)}
            </p>
          </div>
          <Button
            type="button"
            onClick={() => openPharmaView("billing")}
            className="h-10 bg-brand-orange hover:bg-brand-orange-dark text-white font-bold"
          >
            <Pill className="size-4" />
            New Bill
          </Button>
        </div>
      </div>

      <Card className="bg-white border-border shadow-xs py-0 gap-0 overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-base font-bold">
            Issued Bills ({pharmaReceipts.length})
          </CardTitle>
          <div className="relative w-full sm:w-80">
            <Search className="size-4 text-brand-teal absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              placeholder="Search Ref. No, patient, or medicine..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 pl-9 pr-9 text-sm bg-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          {pharmaReceipts.length === 0 ? (
            <div className="py-14 text-center text-sm text-muted-foreground">
              No pharmacy receipts match your search.
            </div>
          ) : (
            <table className="w-full text-sm min-w-[760px]">
              <thead className="bg-brand-teal-soft/60 text-[11px] uppercase tracking-wider text-brand-teal">
                <tr>
                  <th className="py-2.5 px-5 text-left font-bold">Bill No / Date</th>
                  <th className="py-2.5 px-4 text-left font-bold">Ref. No</th>
                  <th className="py-2.5 px-4 text-left font-bold">Patient</th>
                  <th className="py-2.5 px-4 text-left font-bold">Medicines</th>
                  <th className="py-2.5 px-4 text-right font-bold">Amount</th>
                  <th className="py-2.5 px-5 text-right font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {pharmaReceipts.map((r) => (
                  <tr key={r.id} className="hover:bg-muted/30 align-top">
                    <td className="py-3 px-5">
                      <p className="font-mono font-bold text-foreground">
                        {r.receiptNo}
                      </p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {formatDateTime(r.createdAt)}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant="outline"
                        className="font-mono font-bold text-brand-teal border-brand-teal/30 bg-brand-teal-soft/50"
                      >
                        {r.refNo}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-foreground">
                        {r.patientName}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {r.patientAge} yrs ·{" "}
                        <span className="font-mono">{r.patientPhone}</span>
                      </p>
                    </td>
                    <td className="py-3 px-4 max-w-[280px]">
                      <div className="flex flex-wrap gap-1">
                        {r.items.map((item, idx) => (
                          <span
                            key={`${item.name}-${idx}`}
                            className="text-[11px] px-2 py-0.5 rounded bg-muted text-foreground font-medium"
                          >
                            {item.name} ×{item.qty}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-extrabold text-brand-teal tabular-nums">
                      {formatINRWithSlash(r.totalAmount)}
                    </td>
                    <td className="py-3 px-5 text-right">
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
