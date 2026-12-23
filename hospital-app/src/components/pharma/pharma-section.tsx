"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Search,
  Pill,
  Plus,
  Minus,
  Trash2,
  Printer,
  User,
  X,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { useHospital } from "@/components/hospital-provider";
import { MEDICINES } from "@/data/catalog";
import { searchMedicines, searchPatients } from "@/lib/search";
import { formatDateTime, formatINR, formatINRWithSlash } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PharmaReceiptsView } from "@/components/pharma/pharma-receipts-view";
import { MedicineCatalogView } from "@/components/pharma/medicine-catalog-view";
import { cn } from "@/lib/utils";
import type { MedicineCatalogItem, Patient, Receipt, ReceiptItem } from "@/types/hospital";

interface CartLine {
  medicine: MedicineCatalogItem;
  qty: number;
}

const QUICK_MED_SEARCHES = ["do", "syrup", "pan", "az", "ce"];

export function PharmaSection() {
  const {
    patients,
    pharmaSubView,
    getPatientByRefNo,
    createPharmacyReceipt,
    openPrintDocument,
  } = useHospital();

  const [refQuery, setRefQuery] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const [medQuery, setMedQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const [cart, setCart] = useState<CartLine[]>([]);
  const [savedReceipt, setSavedReceipt] = useState<Receipt | null>(null);

  const medInputRef = useRef<HTMLInputElement>(null);

  const patientMatches = useMemo(() => {
    if (!refQuery.trim()) return patients.slice(0, 4);
    return searchPatients(patients, refQuery).slice(0, 5);
  }, [patients, refQuery]);

  // Alphabetical smart autocomplete (prefix matches first A-Z, then substring A-Z)
  const medicineSuggestions = useMemo(
    () => searchMedicines(MEDICINES, medQuery, 18),
    [medQuery]
  );

  const grandTotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.medicine.price * line.qty, 0),
    [cart]
  );

  if (pharmaSubView === "receipts") {
    return <PharmaReceiptsView />;
  }
  if (pharmaSubView === "catalog") {
    return <MedicineCatalogView />;
  }

  const handleSelectPatient = (p: Patient) => {
    setSelectedPatient(p);
    setRefQuery(p.refNo);
    setCart([]);
    setSavedReceipt(null);
    setTimeout(() => medInputRef.current?.focus(), 60);
  };

  const handleRefSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = refQuery.trim();
    if (!trimmed) return;
    const exact = getPatientByRefNo(trimmed);
    if (exact) {
      handleSelectPatient(exact);
      return;
    }
    if (patientMatches.length > 0) {
      handleSelectPatient(patientMatches[0]);
    } else {
      toast.error(`No patient found with Ref. No "${trimmed}".`);
    }
  };

  const addMedicine = (med: MedicineCatalogItem) => {
    setSavedReceipt(null);
    setCart((prev) => {
      const existing = prev.find((l) => l.medicine.id === med.id);
      if (existing) {
        return prev.map((l) =>
          l.medicine.id === med.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [...prev, { medicine: med, qty: 1 }];
    });
    setMedQuery("");
    setActiveIndex(0);
    medInputRef.current?.focus();
    toast.success(`Added ${med.name} (${med.form})`);
  };

  const updateQty = (medId: string, nextQty: number) => {
    setSavedReceipt(null);
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((l) => l.medicine.id !== medId));
      return;
    }
    setCart((prev) =>
      prev.map((l) =>
        l.medicine.id === medId ? { ...l, qty: Math.min(999, nextQty) } : l
      )
    );
  };

  const removeLine = (medId: string) => {
    setSavedReceipt(null);
    setCart((prev) => prev.filter((l) => l.medicine.id !== medId));
  };

  const handleMedKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        Math.min(prev + 1, Math.max(medicineSuggestions.length - 1, 0))
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = medicineSuggestions[activeIndex];
      if (target) addMedicine(target);
    }
  };

  const handlePrint = () => {
    if (!selectedPatient) {
      toast.error("Please enter a patient Ref. No first.");
      return;
    }
    if (cart.length === 0) {
      toast.error("Add at least one medicine before printing the bill.");
      return;
    }

    if (savedReceipt) {
      openPrintDocument({ kind: "receipt", receipt: savedReceipt });
      return;
    }

    const items: ReceiptItem[] = cart.map((line) => ({
      name: line.medicine.name,
      form: line.medicine.form,
      qty: line.qty,
      rate: line.medicine.price,
      amount: line.medicine.price * line.qty,
    }));

    const receipt = createPharmacyReceipt({
      patient: selectedPatient,
      items,
      printed: true,
    });
    setSavedReceipt(receipt);
    toast.success(`Pharmacy bill ${receipt.receiptNo} saved & ready to print!`);
    openPrintDocument({ kind: "receipt", receipt });
  };

  const handleResetPatient = () => {
    setSelectedPatient(null);
    setRefQuery("");
    setCart([]);
    setSavedReceipt(null);
    setMedQuery("");
  };

  return (
    <div className="space-y-6">
      {/* Header + Ref. No Lookup */}
      <Card className="bg-white border-border shadow-xs py-0 gap-0">
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
                <Pill className="size-5 text-brand-orange" />
                PHARMA — Pharmacy Billing
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Enter patient Ref. No, search medicines alphabetically (e.g.{" "}
                <code className="font-mono font-bold text-brand-teal">do</code>{" "}
                → Dolo 500, Dolo 650), set quantity, and print bill.
              </p>
            </div>

            <form
              onSubmit={handleRefSubmit}
              className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto lg:min-w-[380px]"
            >
              <div className="relative flex-1">
                <Search className="size-4 text-brand-teal absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  placeholder="Enter 6-digit Ref. No..."
                  value={refQuery}
                  onChange={(e) => {
                    setRefQuery(e.target.value);
                    const exact = getPatientByRefNo(e.target.value.trim());
                    if (exact && exact.refNo !== selectedPatient?.refNo) {
                      setSelectedPatient(exact);
                      setCart([]);
                      setSavedReceipt(null);
                    }
                  }}
                  className="h-11 pl-9 font-mono text-sm bg-white"
                />
              </div>
              <Button
                type="submit"
                className="h-11 px-5 bg-brand-teal hover:bg-brand-teal-dark text-white font-bold"
              >
                Find
              </Button>
              {selectedPatient && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResetPatient}
                  className="h-11"
                >
                  <X className="size-4" />
                </Button>
              )}
            </form>
          </div>

          {!selectedPatient && patientMatches.length > 0 && (
            <div className="pt-3 border-t border-border/70">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                {refQuery.trim() ? "Matching Patients" : "Recent Patients (Quick Select)"}
              </p>
              <div className="flex flex-wrap gap-2">
                {patientMatches.map((p) => (
                  <button
                    key={p.refNo}
                    type="button"
                    onClick={() => handleSelectPatient(p)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-muted/40 hover:bg-brand-teal-soft hover:border-brand-teal/30 transition-all text-xs"
                  >
                    <span className="font-mono font-bold text-brand-teal">
                      {p.refNo}
                    </span>
                    <span className="font-semibold text-foreground">{p.name}</span>
                    <span className="text-muted-foreground">({p.age}y)</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedPatient && (
            <div className="rounded-xl bg-brand-teal-soft/70 border border-brand-teal/20 p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="size-11 rounded-full bg-brand-teal text-white flex items-center justify-center shrink-0">
                  <User className="size-5" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-extrabold text-foreground">
                      {selectedPatient.name}
                    </h2>
                    <Badge className="font-mono bg-brand-teal text-white hover:bg-brand-teal">
                      REF: {selectedPatient.refNo}
                    </Badge>
                  </div>
                  <p className="text-xs text-brand-charcoal mt-0.5">
                    Age: <strong>{selectedPatient.age} yrs</strong> · Ph:{" "}
                    <strong className="font-mono">{selectedPatient.phone}</strong> ·{" "}
                    Prescribed By: <strong>{selectedPatient.primaryDoctorName}</strong>
                  </p>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Registered {formatDateTime(selectedPatient.createdAt)}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Split: Alphabetical Medicine Search + Billing Table */}
      {selectedPatient && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Alphabetical Medicine Autocomplete */}
          <Card className="lg:col-span-5 bg-white border-border shadow-xs py-0 gap-0">
            <CardHeader className="px-5 py-4 border-b border-border">
              <CardTitle className="text-base font-bold">
                Search Medicines (A–Z Suggestions)
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Start typing a name like{" "}
                <code className="font-mono font-bold text-brand-orange">do</code>{" "}
                or <code className="font-mono font-bold text-brand-orange">syrup</code>{" "}
                — suggestions appear alphabetically.
              </p>

              <div className="relative mt-3">
                <Search className="size-4 text-brand-orange absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  ref={medInputRef}
                  placeholder="Type medicine name (e.g. do, ben, pan)..."
                  value={medQuery}
                  onChange={(e) => {
                    setMedQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleMedKeyDown}
                  className="h-11 pl-9 pr-9 text-sm bg-white border-brand-orange/40 focus-visible:border-brand-teal focus-visible:ring-brand-teal/20"
                />
                {medQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setMedQuery("");
                      setActiveIndex(0);
                      medInputRef.current?.focus();
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <span className="text-[10px] font-semibold uppercase text-muted-foreground mr-1">
                  Try:
                </span>
                {QUICK_MED_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setMedQuery(term);
                      setActiveIndex(0);
                      medInputRef.current?.focus();
                    }}
                    className="px-2 py-0.5 rounded bg-brand-orange-soft text-brand-orange-dark font-mono text-[11px] font-bold hover:bg-brand-orange/20 transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <div className="divide-y divide-border/60 max-h-[420px] overflow-y-auto">
                {medicineSuggestions.length === 0 ? (
                  <div className="py-10 text-center text-xs text-muted-foreground">
                    No medicines found for &ldquo;{medQuery}&rdquo;.
                  </div>
                ) : (
                  medicineSuggestions.map((med, idx) => {
                    const inCart = cart.find((c) => c.medicine.id === med.id);
                    const highlighted = idx === activeIndex;
                    return (
                      <button
                        key={med.id}
                        type="button"
                        onClick={() => addMedicine(med)}
                        onMouseEnter={() => setActiveIndex(idx)}
                        className={cn(
                          "w-full px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors",
                          highlighted
                            ? "bg-brand-teal-soft/90"
                            : "hover:bg-muted/40"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0",
                                med.form === "SYRUP"
                                  ? "bg-brand-orange-soft text-brand-orange-dark"
                                  : "bg-brand-teal-soft text-brand-teal"
                              )}
                            >
                              {med.form}
                            </span>
                            <span className="text-sm font-bold text-foreground truncate">
                              {med.name}
                            </span>
                            {inCart && (
                              <span className="text-[10px] font-mono font-bold text-brand-teal shrink-0">
                                ×{inCart.qty}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                            {med.composition} · {med.unit}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                            {formatINR(med.price)}
                          </span>
                          <span className="size-6 rounded-md bg-brand-teal text-white flex items-center justify-center">
                            <Plus className="size-3.5" />
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>

          {/* Right: Pharmacy Bill with Quantities & [Print] */}
          <Card className="lg:col-span-7 bg-white border-border shadow-xs py-0 gap-0 sticky top-24 overflow-hidden">
            <div className="h-1.5 w-full flex">
              <div className="w-1/3 bg-brand-orange" />
              <div className="w-2/3 bg-brand-teal" />
            </div>

            <CardHeader className="px-6 py-4 border-b border-border flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-bold">
                  Pharmacy Bill — {selectedPatient.name}
                </CardTitle>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">
                  REF: {selectedPatient.refNo}
                  {savedReceipt ? ` · ${savedReceipt.receiptNo}` : ""}
                </p>
              </div>
              <Badge variant="outline" className="font-mono font-bold text-brand-teal">
                {cart.reduce((s, l) => s + l.qty, 0)} unit(s)
              </Badge>
            </CardHeader>

            <CardContent className="p-6 space-y-5">
              {cart.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-border rounded-xl space-y-1.5">
                  <Pill className="size-7 text-muted-foreground/50 mx-auto" />
                  <p className="text-sm font-semibold text-foreground">
                    No medicines added yet
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Type <strong className="font-mono text-brand-orange">do</strong> on the left to pick{" "}
                    <strong>Dolo 650</strong> or search any tablet / syrup.
                  </p>
                </div>
              ) : (
                <div className="border border-border rounded-xl overflow-x-auto">
                  <table className="w-full text-sm min-w-[480px]">
                    <thead className="bg-brand-teal-soft/70 text-[11px] uppercase tracking-wider text-brand-teal">
                      <tr>
                        <th className="py-2.5 px-3 text-left font-bold">Medicine</th>
                        <th className="py-2.5 px-3 text-right font-bold w-20">Rate</th>
                        <th className="py-2.5 px-3 text-center font-bold w-32">Qty</th>
                        <th className="py-2.5 px-3 text-right font-bold w-24">Amount</th>
                        <th className="py-2.5 px-2 w-10" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {cart.map(({ medicine, qty }) => (
                        <tr key={medicine.id}>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  "font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0",
                                  medicine.form === "SYRUP"
                                    ? "bg-brand-orange-soft text-brand-orange-dark"
                                    : "bg-brand-teal-soft text-brand-teal"
                                )}
                              >
                                {medicine.form}
                              </span>
                              <div>
                                <p className="font-bold text-foreground">
                                  {medicine.name}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {medicine.unit}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-muted-foreground tabular-nums">
                            {formatINR(medicine.price)}
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                type="button"
                                onClick={() => updateQty(medicine.id, qty - 1)}
                                className="size-7 rounded-md border border-border bg-white hover:bg-muted flex items-center justify-center text-foreground"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="size-3" />
                              </button>
                              <Input
                                type="number"
                                min={1}
                                max={999}
                                value={qty}
                                onChange={(e) =>
                                  updateQty(
                                    medicine.id,
                                    Math.max(1, Number(e.target.value) || 1)
                                  )
                                }
                                className="h-7 w-12 px-1 text-center font-mono text-xs font-bold tabular-nums"
                              />
                              <button
                                type="button"
                                onClick={() => updateQty(medicine.id, qty + 1)}
                                className="size-7 rounded-md border border-border bg-white hover:bg-muted flex items-center justify-center text-foreground"
                                aria-label="Increase quantity"
                              >
                                <Plus className="size-3" />
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-foreground tabular-nums">
                            {formatINR(medicine.price * qty)}
                          </td>
                          <td className="py-3 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => removeLine(medicine.id)}
                              className="text-muted-foreground hover:text-destructive p-1"
                              aria-label={`Remove ${medicine.name}`}
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Grand Total */}
              <div className="flex items-center justify-between pt-3 border-t-2 border-border">
                <div>
                  <span className="text-sm font-bold text-brand-charcoal uppercase tracking-wide">
                    Grand Total
                  </span>
                  <p className="text-[11px] text-muted-foreground">
                    Saved automatically in Old Patient receipts
                  </p>
                </div>
                <span className="text-2xl font-extrabold font-mono text-brand-teal tabular-nums">
                  {formatINRWithSlash(grandTotal)}
                </span>
              </div>

              {savedReceipt && (
                <div className="rounded-xl bg-brand-teal-soft border border-brand-teal/25 p-3.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-brand-teal-dark font-semibold">
                    <CheckCircle2 className="size-4 shrink-0" />
                    Bill {savedReceipt.receiptNo} saved to Ref {savedReceipt.refNo}!
                  </div>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={handleResetPatient}
                  >
                    Next Patient
                  </Button>
                </div>
              )}

              <Button
                type="button"
                onClick={handlePrint}
                disabled={cart.length === 0}
                className="w-full h-11 bg-brand-teal hover:bg-brand-teal-dark text-white font-bold text-sm shadow-sm"
              >
                <Printer className="size-4" />
                {savedReceipt ? "Print Bill Again" : "Print"}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
