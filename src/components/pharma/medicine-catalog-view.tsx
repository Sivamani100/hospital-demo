"use client";

import React, { useMemo, useState } from "react";
import { Search, BookOpen, X, Pill } from "lucide-react";
import { useHospital } from "@/components/hospital-provider";
import { MEDICINES } from "@/data/catalog";
import { searchMedicines } from "@/lib/search";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type FormFilter = "ALL" | "TAB" | "SYRUP" | "CAP" | "OTHER";

export function MedicineCatalogView() {
  const { openPharmaView } = useHospital();
  const [query, setQuery] = useState("");
  const [formFilter, setFormFilter] = useState<FormFilter>("ALL");

  const filtered = useMemo(() => {
    const base = searchMedicines(MEDICINES, query, MEDICINES.length);
    return base.filter((m) => {
      if (formFilter === "ALL") return true;
      if (formFilter === "TAB" || formFilter === "SYRUP" || formFilter === "CAP") {
        return m.form === formFilter;
      }
      return m.form !== "TAB" && m.form !== "SYRUP" && m.form !== "CAP";
    });
  }, [query, formFilter]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border border-border shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
            <BookOpen className="size-5 text-brand-teal" />
            PHARMA — Medicine Catalog (A–Z)
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Alphabetical hospital pharmacy directory — check medicine forms,
            composition, pack sizes, and unit prices.
          </p>
        </div>

        <Button
          type="button"
          onClick={() => openPharmaView("billing")}
          className="h-10 bg-brand-orange hover:bg-brand-orange-dark text-white font-bold shrink-0"
        >
          <Pill className="size-4" />
          Go to Billing Counter
        </Button>
      </div>

      <Card className="bg-white border-border shadow-xs py-0 gap-0 overflow-hidden">
        <CardHeader className="px-6 py-4 border-b border-border space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-base font-bold">
              Available Medicines ({filtered.length})
            </CardTitle>
            <div className="relative w-full sm:w-80">
              <Search className="size-4 text-brand-orange absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                placeholder="Search medicine or salt (e.g. do, para, syrup)..."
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
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "ALL", label: "All Forms" },
                { id: "TAB", label: "Tablets (TAB)" },
                { id: "SYRUP", label: "Syrups" },
                { id: "CAP", label: "Capsules (CAP)" },
                { id: "OTHER", label: "Drops / Gel / Spray / Sachet" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormFilter(f.id)}
                className={cn(
                  "px-3 py-1 rounded-lg text-xs font-bold border transition-colors",
                  formFilter === f.id
                    ? "bg-brand-teal text-white border-brand-teal"
                    : "bg-white text-brand-charcoal border-border hover:bg-muted"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No medicines found matching &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <table className="w-full text-sm min-w-[660px]">
              <thead className="bg-brand-teal-soft/60 text-[11px] uppercase tracking-wider text-brand-teal">
                <tr>
                  <th className="py-2.5 px-5 text-left font-bold">Form</th>
                  <th className="py-2.5 px-4 text-left font-bold">Medicine Name</th>
                  <th className="py-2.5 px-4 text-left font-bold">Composition</th>
                  <th className="py-2.5 px-4 text-left font-bold">Pack / Unit</th>
                  <th className="py-2.5 px-5 text-right font-bold">MRP / Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {filtered.map((med) => (
                  <tr key={med.id} className="hover:bg-muted/30">
                    <td className="py-2.5 px-5 w-24">
                      <span
                        className={cn(
                          "font-mono text-[10px] font-bold px-2 py-0.5 rounded inline-block",
                          med.form === "SYRUP"
                            ? "bg-brand-orange-soft text-brand-orange-dark"
                            : "bg-brand-teal-soft text-brand-teal"
                        )}
                      >
                        {med.form}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-bold text-foreground">
                      {med.name}
                    </td>
                    <td className="py-2.5 px-4 text-muted-foreground text-xs">
                      {med.composition}
                    </td>
                    <td className="py-2.5 px-4 text-foreground/80 text-xs">
                      {med.unit}
                    </td>
                    <td className="py-2.5 px-5 text-right font-mono font-bold text-brand-teal tabular-nums">
                      {formatINR(med.price)}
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
