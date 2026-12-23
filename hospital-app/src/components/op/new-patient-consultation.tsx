"use client";

import React, { useEffect, useState } from "react";
import {
  Printer,
  RefreshCw,
  CheckCircle2,
  Stethoscope,
  ArrowRight,
  UserPlus,
  Phone,
  User,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import { useHospital } from "@/components/hospital-provider";
import { DOCTORS } from "@/data/catalog";
import { formatDateTime, formatINRWithSlash } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Doctor, Receipt } from "@/types/hospital";

interface NewPatientConsultationProps {
  onGoToAddTests: (refNo: string) => void;
}

export function NewPatientConsultation({
  onGoToAddTests,
}: NewPatientConsultationProps) {
  const {
    generateNewRefNo,
    registerPatientAndConsult,
    openPrintDocument,
  } = useHospital();

  const [refNo, setRefNo] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");
  const [savedReceipt, setSavedReceipt] = useState<Receipt | null>(null);
  const [nowLabel, setNowLabel] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      setRefNo((prev) => prev || generateNewRefNo());
      setNowLabel((prev) => prev || formatDateTime(new Date().toISOString()));
    });
  }, [generateNewRefNo]);

  const selectedDoctor: Doctor | undefined = DOCTORS.find(
    (d) => d.id === selectedDoctorId
  );

  const handleRegenerateRef = () => {
    if (savedReceipt) return;
    const next = generateNewRefNo();
    setRefNo(next);
    toast.info(`New 6-digit Ref. No generated: ${next}`);
  };

  const handlePrintAndSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (savedReceipt) {
      openPrintDocument({ kind: "receipt", receipt: savedReceipt });
      return;
    }

    const trimmedName = name.trim();
    const parsedAge = Number(age);
    const cleanPhone = phone.replace(/\D/g, "");

    if (!trimmedName) {
      toast.error("Please enter the patient's name.");
      return;
    }
    if (!age || Number.isNaN(parsedAge) || parsedAge < 0 || parsedAge > 130) {
      toast.error("Please enter a valid age (0–130).");
      return;
    }
    if (cleanPhone.length < 10) {
      toast.error("Please enter a valid 10-digit phone number.");
      return;
    }
    if (!selectedDoctor) {
      toast.error("Please select a consultant doctor.");
      return;
    }

    const { patient, receipt } = registerPatientAndConsult({
      refNo,
      name: trimmedName,
      age: parsedAge,
      phone: cleanPhone,
      doctor: selectedDoctor,
    });

    setSavedReceipt(receipt);
    toast.success(`Patient registered! Ref. No: ${patient.refNo}`);
    openPrintDocument({ kind: "receipt", receipt });
  };

  const handleStartAnother = () => {
    setSavedReceipt(null);
    setName("");
    setAge("");
    setPhone("");
    setSelectedDoctorId("");
    setRefNo(generateNewRefNo());
    setNowLabel(formatDateTime(new Date().toISOString()));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Registration & Consultant Form */}
      <Card className="lg:col-span-7 bg-white border-border shadow-xs py-0 gap-0">
        <CardHeader className="px-6 py-4 border-b border-border flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold text-foreground">
              New Patient Registration
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Auto-generated 6-digit Ref. No · Personal Info · Consultant
            </p>
          </div>
          <div className="flex items-center gap-2 bg-brand-teal-soft border border-brand-teal/20 px-3 py-1.5 rounded-lg">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-teal">
              Ref. No
            </span>
            <span className="font-mono text-base font-extrabold text-brand-teal tracking-widest tabular-nums">
              {refNo || "------"}
            </span>
            {!savedReceipt && (
              <button
                type="button"
                onClick={handleRegenerateRef}
                className="text-brand-teal hover:text-brand-teal-dark ml-0.5"
                title="Generate another 6-digit Ref. No"
                aria-label="Generate another Ref. No"
              >
                <RefreshCw className="size-3.5" />
              </button>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-6">
          <form onSubmit={handlePrintAndSave} className="space-y-6">
            {/* Personal Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-charcoal">
                <User className="size-3.5 text-brand-teal" />
                Personal Information
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6 space-y-1.5">
                  <Label htmlFor="np-name" className="text-xs font-semibold">
                    Patient Name <span className="text-brand-orange">*</span>
                  </Label>
                  <Input
                    id="np-name"
                    placeholder="e.g. Suresh Babu"
                    value={name}
                    disabled={Boolean(savedReceipt)}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 bg-white"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="np-age" className="text-xs font-semibold">
                    Age <span className="text-brand-orange">*</span>
                  </Label>
                  <Input
                    id="np-age"
                    type="number"
                    min={0}
                    max={130}
                    placeholder="Yrs"
                    value={age}
                    disabled={Boolean(savedReceipt)}
                    onChange={(e) => setAge(e.target.value)}
                    className="h-10 bg-white tabular-nums"
                  />
                </div>

                <div className="sm:col-span-4 space-y-1.5">
                  <Label htmlFor="np-phone" className="text-xs font-semibold">
                    Phone No <span className="text-brand-orange">*</span>
                  </Label>
                  <div className="relative">
                    <Phone className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <Input
                      id="np-phone"
                      type="tel"
                      maxLength={10}
                      placeholder="10-digit mobile"
                      value={phone}
                      disabled={Boolean(savedReceipt)}
                      onChange={(e) =>
                        setPhone(e.target.value.replace(/\D/g, ""))
                      }
                      className="h-10 pl-8 bg-white font-mono tabular-nums"
                    />
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Consultant Doctor Selection — dropdown + fast 1-click cards */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-charcoal">
                  <Stethoscope className="size-3.5 text-brand-orange" />
                  Consultant [Doctor]
                </div>

                {/* Dropdown selector synced with the cards */}
                <div className="w-full sm:w-64">
                  <Select
                    value={selectedDoctorId}
                    disabled={Boolean(savedReceipt)}
                    onValueChange={(val) => {
                      if (typeof val === "string") setSelectedDoctorId(val);
                    }}
                  >
                    <SelectTrigger className="w-full h-9 bg-white">
                      <SelectValue placeholder="Choose doctor...">
                        {selectedDoctor
                          ? `${selectedDoctor.name} (${formatINRWithSlash(selectedDoctor.fee)})`
                          : "Choose doctor..."}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {DOCTORS.map((doc) => (
                        <SelectItem key={doc.id} value={doc.id}>
                          <span className="font-semibold">{doc.name}</span>
                          <span className="text-brand-teal font-bold ml-auto tabular-nums">
                            {formatINRWithSlash(doc.fee)}
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DOCTORS.map((doc) => {
                  const active = selectedDoctorId === doc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      disabled={Boolean(savedReceipt)}
                      onClick={() => setSelectedDoctorId(doc.id)}
                      className={cn(
                        "text-left p-4 rounded-xl border-2 transition-all flex items-start justify-between gap-3 disabled:opacity-75 disabled:cursor-not-allowed",
                        active
                          ? "border-brand-teal bg-brand-teal-soft/70 shadow-xs"
                          : "border-border bg-white hover:border-brand-teal/40 hover:bg-muted/40"
                      )}
                    >
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "text-sm font-bold truncate",
                            active ? "text-brand-teal-dark" : "text-foreground"
                          )}
                        >
                          {doc.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {doc.specialty}
                        </p>
                        <p className="text-[11px] text-muted-foreground/80 mt-0.5">
                          {doc.qualification}
                        </p>
                      </div>
                      <Badge
                        className={cn(
                          "shrink-0 font-mono text-xs font-extrabold px-2.5 py-1 tabular-nums",
                          active
                            ? "bg-brand-orange text-white hover:bg-brand-orange"
                            : "bg-brand-teal-soft text-brand-teal hover:bg-brand-teal-soft"
                        )}
                      >
                        {formatINRWithSlash(doc.fee)}
                      </Badge>
                    </button>
                  );
                })}
              </div>
            </div>

            {savedReceipt && (
              <div className="rounded-xl bg-brand-teal-soft border border-brand-teal/25 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="size-5 text-brand-teal shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-brand-teal-dark">
                      Registered &amp; Bill Generated ({savedReceipt.receiptNo})
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Patient can consult {savedReceipt.doctorName}. After consultation,
                      add prescribed tests using Ref. No{" "}
                      <span className="font-mono font-bold text-foreground">
                        {savedReceipt.refNo}
                      </span>
                      .
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onGoToAddTests(savedReceipt.refNo)}
                    className="bg-brand-orange hover:bg-brand-orange-dark text-white font-bold"
                  >
                    Add Tests
                    <ArrowRight className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleStartAnother}
                  >
                    <UserPlus className="size-3.5" />
                    New Patient
                  </Button>
                </div>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Right: Live Consultation Bill Preview + [Print] Button */}
      <Card className="lg:col-span-5 bg-white border-border shadow-xs py-0 gap-0 sticky top-24">
        <div className="h-1.5 w-full flex rounded-t-xl overflow-hidden">
          <div className="w-1/3 bg-brand-orange" />
          <div className="w-2/3 bg-brand-teal" />
        </div>

        <CardHeader className="px-6 py-4 border-b border-border">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold tracking-tight">
                <span className="text-brand-orange">SWETHA</span>{" "}
                <span className="text-brand-teal">HOSPITALS</span>
              </p>
              <CardTitle className="text-base font-bold text-foreground mt-0.5">
                Consultation Bill
              </CardTitle>
            </div>
            <Badge
              variant="outline"
              className="font-mono font-bold text-brand-teal border-brand-teal/30 bg-brand-teal-soft"
            >
              REF: {refNo || "------"}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-4">
          {/* Patient Snapshot */}
          <div className="rounded-lg bg-muted/60 p-3.5 grid grid-cols-2 gap-2.5 text-xs">
            <div>
              <p className="text-muted-foreground uppercase text-[10px] font-semibold">
                Patient
              </p>
              <p className="font-bold text-foreground mt-0.5 truncate">
                {name.trim() || "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground uppercase text-[10px] font-semibold">
                Age / Phone
              </p>
              <p className="font-medium text-foreground mt-0.5 tabular-nums">
                {age ? `${age} yrs` : "—"} {phone ? `· ${phone}` : ""}
              </p>
            </div>
            <div className="col-span-2 flex items-center gap-1.5 text-muted-foreground pt-1 border-t border-border/60">
              <Calendar className="size-3" />
              <span>{nowLabel || "Today"}</span>
            </div>
          </div>

          {/* Itemized Consultation Fee */}
          <div className="border border-border rounded-lg overflow-hidden">
            <div className="bg-brand-teal-soft/60 px-3.5 py-2 flex justify-between text-[11px] font-bold uppercase tracking-wider text-brand-teal">
              <span>Consultant / Service</span>
              <span>Fee</span>
            </div>
            {selectedDoctor ? (
              <div className="px-3.5 py-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {selectedDoctor.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    OP Consultation · {selectedDoctor.specialty}
                  </p>
                </div>
                <span className="font-mono text-base font-extrabold text-foreground tabular-nums">
                  {formatINRWithSlash(selectedDoctor.fee)}
                </span>
              </div>
            ) : (
              <div className="px-3.5 py-6 text-center text-xs text-muted-foreground">
                Select a doctor on the left to add consultation fee.
              </div>
            )}
          </div>

          {/* Total */}
          <div className="flex items-center justify-between pt-2 border-t-2 border-border">
            <span className="text-sm font-bold text-brand-charcoal uppercase tracking-wide">
              Total Amount
            </span>
            <span className="text-2xl font-extrabold font-mono text-brand-teal tabular-nums">
              {selectedDoctor ? formatINRWithSlash(selectedDoctor.fee) : "₹0/-"}
            </span>
          </div>

          {/* Primary [Print] button */}
          <Button
            type="button"
            onClick={handlePrintAndSave}
            disabled={!selectedDoctor}
            className="w-full h-11 bg-brand-teal hover:bg-brand-teal-dark text-white font-bold text-sm shadow-sm"
          >
            <Printer className="size-4" />
            {savedReceipt ? "Print Consultation Bill Again" : "Print"}
          </Button>

          {savedReceipt && (
            <Button
              type="button"
              variant="outline"
              onClick={() => onGoToAddTests(savedReceipt.refNo)}
              className="w-full h-10 border-brand-orange/40 text-brand-orange-dark hover:bg-brand-orange-soft font-bold text-sm"
            >
              Add Prescribed Tests for Ref {savedReceipt.refNo}
              <ArrowRight className="size-4" />
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
