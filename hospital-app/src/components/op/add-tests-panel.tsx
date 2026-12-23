"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Search,
  Plus,
  Trash2,
  Printer,
  Send,
  CheckCircle2,
  User,
  FlaskConical,
  X,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { useHospital } from "@/components/hospital-provider";
import { LAB_TESTS } from "@/data/catalog";
import { searchLabTests, searchPatients } from "@/lib/search";
import { formatDateTime, formatINR, formatINRWithSlash } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { LabTestCatalogItem, Patient, Receipt } from "@/types/hospital";

interface AddTestsPanelProps {
  initialRefNo?: string;
}

const QUICK_SHORTCUTS = ["CUE", "CBC", "FBS", "LFT", "LIPID", "TSH", "ECG", "CXR"];

export function AddTestsPanel({ initialRefNo }: AddTestsPanelProps) {
  const {
    patients,
    getPatientByRefNo,
    createLabBillReceipt,
    sendTestsToLab,
    openPrintDocument,
    setActiveSection,
  } = useHospital();

  const [refQuery, setRefQuery] = useState(initialRefNo ?? "");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(() =>
    initialRefNo ? getPatientByRefNo(initialRefNo) ?? null : null
  );

  const [testQuery, setTestQuery] = useState("");
  const [testDropdownOpen, setTestDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const [selectedTests, setSelectedTests] = useState<LabTestCatalogItem[]>([]);
  const [currentReceipt, setCurrentReceipt] = useState<Receipt | null>(null);
  const [isPrinted, setIsPrinted] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const testInputRef = useRef<HTMLInputElement>(null);

  const resetBillState = () => {
    setSelectedTests([]);
    setCurrentReceipt(null);
    setIsPrinted(false);
    setIsPaid(false);
    setIsSent(false);
  };

  const patientMatches = useMemo(() => {
    if (!refQuery.trim()) return patients.slice(0, 4);
    return searchPatients(patients, refQuery).slice(0, 5);
  }, [patients, refQuery]);

  const testResults = useMemo(
    () => searchLabTests(LAB_TESTS, testQuery, 10),
    [testQuery]
  );

  const totalAmount = useMemo(
    () => selectedTests.reduce((sum, t) => sum + t.price, 0),
    [selectedTests]
  );

  const handleSelectPatient = (p: Patient) => {
    setSelectedPatient(p);
    setRefQuery(p.refNo);
    resetBillState();
    setTimeout(() => testInputRef.current?.focus(), 60);
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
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

  const addTest = (test: LabTestCatalogItem) => {
    if (isSent) return;
    if (selectedTests.some((t) => t.id === test.id)) {
      toast.info(`${test.code} is already added to the bill.`);
      return;
    }
    setSelectedTests((prev) => [...prev, test]);
    setIsPrinted(false);
    setTestQuery("");
    setActiveIndex(0);
    testInputRef.current?.focus();
  };

  const addByCode = (code: string) => {
    const found = LAB_TESTS.find(
      (t) => t.code.toLowerCase() === code.toLowerCase()
    );
    if (found) addTest(found);
  };

  const removeTest = (testId: string) => {
    if (isSent) return;
    setSelectedTests((prev) => prev.filter((t) => t.id !== testId));
    setIsPrinted(false);
  };

  const handleTestKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!testDropdownOpen && (e.key === "ArrowDown" || e.key === "Enter")) {
      setTestDropdownOpen(true);
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, Math.max(testResults.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = testResults[activeIndex];
      if (target) addTest(target);
    } else if (e.key === "Escape") {
      setTestDropdownOpen(false);
    }
  };

  const handlePrint = () => {
    if (!selectedPatient) {
      toast.error("Enter a valid Ref. No first.");
      return;
    }
    if (selectedTests.length === 0) {
      toast.error("Add at least one lab test before printing.");
      return;
    }
    const receipt = createLabBillReceipt({
      patient: selectedPatient,
      tests: selectedTests,
      printed: true,
      paid: isPaid,
      existingReceiptId: currentReceipt?.id,
    });
    setCurrentReceipt(receipt);
    setIsPrinted(true);
    openPrintDocument({ kind: "receipt", receipt });
    toast.success(`Lab bill ${receipt.receiptNo} ready to print.`);
  };

  const handleSendToLab = () => {
    if (!selectedPatient) return;
    if (selectedTests.length === 0) {
      toast.error("Add at least one test to send to LAB.");
      return;
    }
    if (!isPaid) {
      toast.error("Please confirm payment received before sending to LAB.");
      return;
    }

    const { receipt } = sendTestsToLab({
      patient: selectedPatient,
      tests: selectedTests,
      existingReceiptId: currentReceipt?.id,
      printed: isPrinted,
      paid: true,
    });
    setCurrentReceipt(receipt);
    setIsSent(true);
    toast.success(
      `${selectedTests.length} test(s) sent to LAB for Ref. No ${selectedPatient.refNo}!`
    );
  };

  const handleClearPatient = () => {
    setSelectedPatient(null);
    setRefQuery("");
    resetBillState();
  };

  return (
    <div className="space-y-5">
      {/* Step 1: Enter 6-digit Ref. No */}
      <Card className="bg-white border-border shadow-xs py-0 gap-0">
        <CardContent className="p-5">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <form
              onSubmit={handleLookupSubmit}
              className="flex-1 flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  placeholder="Enter 6-digit Ref. No (e.g. 104821 or 209344)..."
                  value={refQuery}
                  onChange={(e) => {
                    setRefQuery(e.target.value);
                    const exact = getPatientByRefNo(e.target.value.trim());
                    if (exact && exact.refNo !== selectedPatient?.refNo) {
                      setSelectedPatient(exact);
                      resetBillState();
                    }
                  }}
                  className="h-11 pl-9 font-mono text-sm bg-white"
                />
              </div>
              <Button
                type="submit"
                className="h-11 px-5 bg-brand-teal hover:bg-brand-teal-dark text-white font-bold"
              >
                Load Patient
              </Button>
            </form>

            {selectedPatient && (
              <Button
                type="button"
                variant="outline"
                onClick={handleClearPatient}
                className="h-11 shrink-0"
              >
                <X className="size-4" />
                Change Patient
              </Button>
            )}
          </div>

          {/* Quick-pick matching patients */}
          {!selectedPatient && patientMatches.length > 0 && (
            <div className="mt-4 pt-3 border-t border-border/70">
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
                    <span className="font-semibold text-foreground">
                      {p.name}
                    </span>
                    <span className="text-muted-foreground">({p.age}y)</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Selected Patient Details Strip */}
          {selectedPatient && (
            <div className="mt-4 rounded-xl bg-brand-teal-soft/70 border border-brand-teal/20 p-4 flex flex-wrap items-center justify-between gap-4">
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
                    <strong className="font-mono">{selectedPatient.phone}</strong> ·
                    Consultant: <strong>{selectedPatient.primaryDoctorName}</strong>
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

      {/* Step 2: Smart Shortcut Search + Test Bill */}
      {selectedPatient && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Search & Shortcut Picker */}
          <Card className="lg:col-span-6 bg-white border-border shadow-xs py-0 gap-0 overflow-visible">
            <CardHeader className="px-6 py-4 border-b border-border">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <FlaskConical className="size-4 text-brand-orange" />
                Search &amp; Add Prescribed Tests
              </CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                Type shortcuts like <code className="font-mono font-bold text-brand-teal">cue</code>,{" "}
                <code className="font-mono font-bold text-brand-teal">cbc</code>,{" "}
                <code className="font-mono font-bold text-brand-teal">lft</code> or first 2–3
                letters — top match appears first.
              </p>
            </CardHeader>

            <CardContent className="p-6 space-y-4">
              <div className="relative">
                <Search className="size-4 text-brand-teal absolute left-3 top-3.5 pointer-events-none" />
                <Input
                  ref={testInputRef}
                  disabled={isSent}
                  placeholder="Type test shortcut or name (e.g. cue, cbc, su, th)..."
                  value={testQuery}
                  onFocus={() => setTestDropdownOpen(true)}
                  onChange={(e) => {
                    setTestQuery(e.target.value);
                    setTestDropdownOpen(true);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleTestKeyDown}
                  className="h-11 pl-9 pr-9 text-sm bg-white border-brand-teal/40 focus-visible:border-brand-teal focus-visible:ring-brand-teal/20"
                />
                {testQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setTestQuery("");
                      setActiveIndex(0);
                      testInputRef.current?.focus();
                    }}
                    className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="size-4" />
                  </button>
                )}

                {/* Always-visible instant ranked results list below input */}
                <div className="mt-2 border border-border rounded-xl overflow-hidden divide-y divide-border/60 bg-white max-h-[340px] overflow-y-auto">
                  {testResults.length === 0 ? (
                    <div className="py-8 text-center text-xs text-muted-foreground">
                      No tests match &ldquo;{testQuery}&rdquo;.
                    </div>
                  ) : (
                    testResults.map((test, idx) => {
                      const added = selectedTests.some((t) => t.id === test.id);
                      const highlighted = idx === activeIndex && testDropdownOpen;
                      return (
                        <button
                          key={test.id}
                          type="button"
                          disabled={isSent || added}
                          onClick={() => addTest(test)}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={cn(
                            "w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors",
                            added
                              ? "bg-brand-teal-soft/50 opacity-75 cursor-default"
                              : highlighted
                              ? "bg-brand-teal-soft"
                              : "hover:bg-muted/50"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono text-[11px] font-extrabold px-2 py-0.5 rounded bg-brand-teal text-white shrink-0 min-w-[56px] text-center">
                              {test.code}
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {test.name}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {test.category} · {test.sampleType}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono text-sm font-bold text-foreground tabular-nums">
                              {formatINR(test.price)}
                            </span>
                            {added ? (
                              <CheckCircle2 className="size-4 text-brand-teal" />
                            ) : (
                              <span className="size-6 rounded-md bg-brand-orange-soft text-brand-orange flex items-center justify-center">
                                <Plus className="size-3.5" />
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Quick Shortcut Buttons */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                  Common Shortcuts (1-Click Add)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SHORTCUTS.map((code) => {
                    const added = selectedTests.some((t) => t.code === code);
                    return (
                      <button
                        key={code}
                        type="button"
                        disabled={isSent || added}
                        onClick={() => addByCode(code)}
                        className={cn(
                          "px-2.5 py-1 rounded-md font-mono text-xs font-bold border transition-all",
                          added
                            ? "bg-brand-teal text-white border-brand-teal opacity-70"
                            : "bg-white text-brand-teal border-brand-teal/25 hover:bg-brand-teal-soft"
                        )}
                      >
                        {added ? `✓ ${code}` : `+ ${code}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Right: Lab Test Bill & [Print] + [Send] */}
          <Card className="lg:col-span-6 bg-white border-border shadow-xs py-0 gap-0 sticky top-24">
            <div className="h-1.5 w-full flex rounded-t-xl overflow-hidden">
              <div className="w-1/3 bg-brand-orange" />
              <div className="w-2/3 bg-brand-teal" />
            </div>
            <CardHeader className="px-6 py-4 border-b border-border flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base font-bold">
                  Lab Test Bill — {selectedPatient.name}
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5 font-mono">
                  REF: {selectedPatient.refNo}
                  {currentReceipt ? ` · ${currentReceipt.receiptNo}` : ""}
                </p>
              </div>
              <Badge variant="outline" className="font-mono font-bold text-brand-teal">
                {selectedTests.length} {selectedTests.length === 1 ? "test" : "tests"}
              </Badge>
            </CardHeader>

            <CardContent className="p-6 space-y-4">
              {selectedTests.length === 0 ? (
                <div className="py-10 text-center border border-dashed border-border rounded-xl text-sm text-muted-foreground">
                  Search a shortcut like <strong className="font-mono text-brand-teal">cue</strong> on the left to add tests to this bill.
                </div>
              ) : (
                <div className="border border-border rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-brand-teal-soft/70 text-[11px] uppercase tracking-wider text-brand-teal">
                      <tr>
                        <th className="py-2 px-3 text-left font-bold">Test</th>
                        <th className="py-2 px-3 text-right font-bold w-24">Amount</th>
                        {!isSent && <th className="py-2 px-2 w-10" />}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {selectedTests.map((t) => (
                        <tr key={t.id}>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-teal-soft text-brand-teal">
                                {t.code}
                              </span>
                              <span className="font-medium text-foreground">
                                {t.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">
                            {formatINR(t.price)}
                          </td>
                          {!isSent && (
                            <td className="py-2.5 px-2 text-right">
                              <button
                                type="button"
                                onClick={() => removeTest(t.id)}
                                className="text-muted-foreground hover:text-destructive p-1"
                                aria-label={`Remove ${t.name}`}
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Total */}
              <div className="flex items-center justify-between pt-2 border-t-2 border-border">
                <span className="text-sm font-bold text-brand-charcoal uppercase">
                  Total Test Amount
                </span>
                <span className="text-2xl font-extrabold font-mono text-brand-teal tabular-nums">
                  {formatINRWithSlash(totalAmount)}
                </span>
              </div>

              {/* Payment Confirmation Checkbox */}
              {!isSent && selectedTests.length > 0 && (
                <div className="flex items-center gap-2.5 rounded-lg bg-muted/60 border border-border px-3.5 py-2.5">
                  <Checkbox
                    id="lab-paid-check"
                    checked={isPaid}
                    onCheckedChange={(checked) => setIsPaid(Boolean(checked))}
                  />
                  <Label
                    htmlFor="lab-paid-check"
                    className="text-xs font-semibold text-foreground cursor-pointer flex-1"
                  >
                    Amount received ({formatINRWithSlash(totalAmount)}) — ready to send to LAB
                  </Label>
                  {isPrinted && (
                    <Badge className="bg-brand-teal-soft text-brand-teal text-[10px] hover:bg-brand-teal-soft">
                      Printed
                    </Badge>
                  )}
                </div>
              )}

              {/* Action Buttons: [Print] and [Send] */}
              {!isSent ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button
                    type="button"
                    onClick={handlePrint}
                    disabled={selectedTests.length === 0}
                    className="h-11 bg-brand-teal hover:bg-brand-teal-dark text-white font-bold"
                  >
                    <Printer className="size-4" />
                    Print
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSendToLab}
                    disabled={selectedTests.length === 0 || !isPaid}
                    className="h-11 bg-brand-orange hover:bg-brand-orange-dark text-white font-bold disabled:opacity-50"
                  >
                    <Send className="size-4" />
                    Send
                  </Button>
                </div>
              ) : (
                <div className="rounded-xl bg-brand-teal-soft border border-brand-teal/25 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="size-5 text-brand-teal shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-brand-teal-dark">
                        Sent to LAB Successfully
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {selectedTests.length} test(s) for{" "}
                        <strong>{selectedPatient.name}</strong> (Ref{" "}
                        <span className="font-mono font-bold text-foreground">
                          {selectedPatient.refNo}
                        </span>
                        ) are now live in the LAB queue.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setActiveSection("lab")}
                      className="bg-brand-teal hover:bg-brand-teal-dark text-white font-bold"
                    >
                      Open LAB Section
                      <ArrowRight className="size-3.5" />
                    </Button>
                    {currentReceipt && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          openPrintDocument({
                            kind: "receipt",
                            receipt: currentReceipt,
                          })
                        }
                      >
                        <Printer className="size-3.5" />
                        Reprint Bill
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={handleClearPatient}
                    >
                      Next Patient
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
