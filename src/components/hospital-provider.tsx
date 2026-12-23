"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { DEMO_CREDENTIALS } from "@/data/catalog";
import { SEED_LAB_ORDERS, SEED_PATIENTS, SEED_RECEIPTS } from "@/data/seed";
import { generateReceiptNo, generateUniqueRefNo } from "@/lib/format";
import type {
  AppSection,
  Doctor,
  LabFilter,
  LabOrder,
  LabReportPhoto,
  LabTestCatalogItem,
  OpSubView,
  Patient,
  PharmaSubView,
  PrintDocument,
  Receipt,
  ReceiptItem,
} from "@/types/hospital";

const STORAGE_KEY = "swetha_hospitals_data_v1";
const AUTH_KEY = "swetha_hospitals_auth_v1";
const AUTH_COOKIE = "swetha_hospitals_session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

interface StoredState {
  patients: Patient[];
  receipts: Receipt[];
  labOrders: LabOrder[];
}

const DEFAULT_DATA: StoredState = {
  patients: SEED_PATIENTS,
  receipts: SEED_RECEIPTS,
  labOrders: SEED_LAB_ORDERS,
};

const listeners = new Set<() => void>();
let cachedRawData: string | null = null;
let cachedParsedData: StoredState = DEFAULT_DATA;

function emitChange() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRawData = null;
      emitChange();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getDataSnapshot(): StoredState {
  if (typeof window === "undefined") return DEFAULT_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    if (raw === cachedRawData) return cachedParsedData;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    if (
      Array.isArray(parsed.patients) &&
      Array.isArray(parsed.receipts) &&
      Array.isArray(parsed.labOrders)
    ) {
      cachedRawData = raw;
      cachedParsedData = {
        patients: parsed.patients,
        receipts: parsed.receipts,
        labOrders: parsed.labOrders,
      };
      return cachedParsedData;
    }
  } catch {
    // Fallback to cached default data if localStorage is corrupt or blocked
  }
  return cachedParsedData;
}

function writeDataSnapshot(
  updater: (prev: StoredState) => StoredState
): StoredState {
  const prev = getDataSnapshot();
  const next = updater(prev);
  cachedParsedData = next;
  try {
    const raw = JSON.stringify(next);
    cachedRawData = raw;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, raw);
    }
  } catch {
    // Keep updated snapshot live in memory even if localStorage quota is hit
    cachedRawData = null;
  }
  emitChange();
  return next;
}

function readClientAuth(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (
      document.cookie
        .split(";")
        .some((c) => c.trim() === `${AUTH_COOKIE}=authenticated`)
    ) {
      return true;
    }
  } catch {
    // ignore
  }
  try {
    return window.localStorage.getItem(AUTH_KEY) === "authenticated";
  } catch {
    return false;
  }
}

function persistClientAuth(authed: boolean) {
  if (typeof window === "undefined") return;
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    if (authed) {
      document.cookie = `${AUTH_COOKIE}=authenticated; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
    } else {
      document.cookie = `${AUTH_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax${secure}`;
    }
  } catch {
    // ignore
  }
  try {
    if (authed) {
      window.localStorage.setItem(AUTH_KEY, "authenticated");
    } else {
      window.localStorage.removeItem(AUTH_KEY);
    }
  } catch {
    // ignore
  }
}

interface HospitalContextValue {
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;

  // Sidebar navigation state
  activeSection: AppSection;
  setActiveSection: (section: AppSection) => void;
  opSubView: OpSubView;
  setOpSubView: (view: OpSubView) => void;
  labFilter: LabFilter;
  setLabFilter: (filter: LabFilter) => void;
  pharmaSubView: PharmaSubView;
  setPharmaSubView: (view: PharmaSubView) => void;

  preselectedTestRefNo: string | undefined;
  setPreselectedTestRefNo: (refNo: string | undefined) => void;
  preselectedOldRefNo: string | undefined;
  setPreselectedOldRefNo: (refNo: string | undefined) => void;

  // One-click cross-section navigators
  openOpView: (view: OpSubView) => void;
  openLabView: (filter: LabFilter) => void;
  openPharmaView: (view: PharmaSubView) => void;
  navigateToAddTests: (refNo: string) => void;
  navigateToPatientProfile: (refNo: string) => void;

  patients: Patient[];
  receipts: Receipt[];
  labOrders: LabOrder[];

  pendingLabCount: number;
  completedLabReportsCount: number;
  pharmacyReceiptsCount: number;

  // Patient & OP Consultation
  generateNewRefNo: () => string;
  registerPatientAndConsult: (input: {
    refNo: string;
    name: string;
    age: number;
    phone: string;
    doctor: Doctor;
  }) => { patient: Patient; receipt: Receipt };

  // OP Lab Test Billing & Sending to Lab
  createLabBillReceipt: (input: {
    patient: Patient;
    tests: LabTestCatalogItem[];
    printed: boolean;
    paid: boolean;
    existingReceiptId?: string;
  }) => Receipt;
  markReceiptPrinted: (receiptId: string) => void;
  sendTestsToLab: (input: {
    patient: Patient;
    tests: LabTestCatalogItem[];
    existingReceiptId?: string;
    printed: boolean;
    paid: boolean;
  }) => { receipt: Receipt; labOrder: LabOrder };

  // LAB Actions
  markLabTestCompleted: (orderId: string, testId: string) => void;
  markAllLabTestsCompleted: (orderId: string) => void;
  addLabReportPhotos: (
    orderId: string,
    testId: string | null,
    photos: Omit<LabReportPhoto, "id" | "uploadedAt">[]
  ) => void;
  removeLabReportPhoto: (
    orderId: string,
    testId: string,
    photoId: string
  ) => void;

  // Pharmacy Billing
  createPharmacyReceipt: (input: {
    patient: Patient;
    items: ReceiptItem[];
    printed: boolean;
  }) => Receipt;

  // Print Preview Modal State
  printDoc: PrintDocument | null;
  openPrintDocument: (doc: PrintDocument) => void;
  closePrintDocument: () => void;

  // Helpers
  getPatientByRefNo: (refNo: string) => Patient | undefined;
  getReceiptsForPatient: (refNo: string) => Receipt[];
  getLabOrdersForPatient: (refNo: string) => LabOrder[];
  resetDemoData: () => void;
}

const HospitalContext = createContext<HospitalContextValue | null>(null);

function computeOrderStatus(tests: LabOrder["tests"]): LabOrder["status"] {
  const done = tests.filter((t) => t.status === "completed").length;
  if (done === 0) return "pending";
  if (done === tests.length) return "completed";
  return "partial";
}

export function HospitalProvider({
  children,
  initialAuthenticated = false,
}: {
  children: React.ReactNode;
  initialAuthenticated?: boolean;
}) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    initialAuthenticated
  );
  const state = useSyncExternalStore(
    subscribe,
    getDataSnapshot,
    () => DEFAULT_DATA
  );

  const [activeSection, setActiveSection] = useState<AppSection>("op");
  const [opSubView, setOpSubView] = useState<OpSubView>("new");
  const [labFilter, setLabFilter] = useState<LabFilter>("all");
  const [pharmaSubView, setPharmaSubView] = useState<PharmaSubView>("billing");
  const [preselectedTestRefNo, setPreselectedTestRefNo] = useState<
    string | undefined
  >(undefined);
  const [preselectedOldRefNo, setPreselectedOldRefNo] = useState<
    string | undefined
  >(undefined);
  const [printDoc, setPrintDoc] = useState<PrintDocument | null>(null);

  useEffect(() => {
    if (!initialAuthenticated && readClientAuth()) {
      persistClientAuth(true);
      queueMicrotask(() => setIsAuthenticated(true));
      fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(DEMO_CREDENTIALS),
      }).catch(() => {});
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === AUTH_KEY) {
        setIsAuthenticated(e.newValue === "authenticated");
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [initialAuthenticated]);

  const login = useCallback((username: string, password: string) => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();
    const ok =
      cleanUser === DEMO_CREDENTIALS.username.toLowerCase() &&
      cleanPass === DEMO_CREDENTIALS.password;
    if (ok) {
      persistClientAuth(true);
      setActiveSection("op");
      setOpSubView("new");
      setLabFilter("all");
      setPharmaSubView("billing");
      setIsAuthenticated(true);
      if (typeof window !== "undefined" && window.location.search.includes("error=")) {
        window.history.replaceState({}, "", "/");
      }
      fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: cleanUser, password: cleanPass }),
      }).catch(() => {});
    }
    return ok;
  }, []);

  const logout = useCallback(() => {
    setPrintDoc(null);
    persistClientAuth(false);
    setIsAuthenticated(false);
    fetch("/api/auth", { method: "DELETE" }).catch(() => {});
  }, []);

  const openOpView = useCallback((view: OpSubView) => {
    setOpSubView(view);
    setActiveSection("op");
  }, []);

  const openLabView = useCallback((filter: LabFilter) => {
    setLabFilter(filter);
    setActiveSection("lab");
  }, []);

  const openPharmaView = useCallback((view: PharmaSubView) => {
    setPharmaSubView(view);
    setActiveSection("pharma");
  }, []);

  const navigateToAddTests = useCallback((refNo: string) => {
    setPreselectedTestRefNo(refNo);
    setOpSubView("tests");
    setActiveSection("op");
  }, []);

  const navigateToPatientProfile = useCallback((refNo: string) => {
    setPreselectedOldRefNo(refNo);
    setOpSubView("old");
    setActiveSection("op");
  }, []);

  const generateNewRefNo = useCallback(() => {
    const current = getDataSnapshot();
    return generateUniqueRefNo(current.patients.map((p) => p.refNo));
  }, []);

  const registerPatientAndConsult = useCallback(
    (input: {
      refNo: string;
      name: string;
      age: number;
      phone: string;
      doctor: Doctor;
    }) => {
      const now = new Date().toISOString();
      const current = getDataSnapshot();
      const opCount = current.receipts.filter(
        (r) => r.type === "consultation"
      ).length;

      const patient: Patient = {
        refNo: input.refNo,
        name: input.name.trim(),
        age: input.age,
        phone: input.phone.trim(),
        createdAt: now,
        primaryDoctorId: input.doctor.id,
        primaryDoctorName: input.doctor.name,
        consultationFee: input.doctor.fee,
      };

      const receipt: Receipt = {
        id: `rcp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        receiptNo: generateReceiptNo("OP", opCount),
        refNo: patient.refNo,
        patientName: patient.name,
        patientAge: patient.age,
        patientPhone: patient.phone,
        type: "consultation",
        createdAt: now,
        doctorName: input.doctor.name,
        items: [
          {
            code: "OPD",
            name: `OP Consultation — ${input.doctor.name}`,
            qty: 1,
            rate: input.doctor.fee,
            amount: input.doctor.fee,
          },
        ],
        totalAmount: input.doctor.fee,
        printed: true,
        paid: true,
      };

      writeDataSnapshot((prev) => {
        const existingIndex = prev.patients.findIndex(
          (p) => p.refNo === patient.refNo
        );
        const nextPatients =
          existingIndex >= 0
            ? prev.patients.map((p, i) => (i === existingIndex ? patient : p))
            : [patient, ...prev.patients];
        return {
          ...prev,
          patients: nextPatients,
          receipts: [receipt, ...prev.receipts],
        };
      });

      return { patient, receipt };
    },
    []
  );

  const createLabBillReceipt = useCallback(
    (input: {
      patient: Patient;
      tests: LabTestCatalogItem[];
      printed: boolean;
      paid: boolean;
      existingReceiptId?: string;
    }) => {
      const now = new Date().toISOString();
      const current = getDataSnapshot();
      const totalAmount = input.tests.reduce((sum, t) => sum + t.price, 0);
      const labCount = current.receipts.filter((r) => r.type === "lab").length;
      const receiptId =
        input.existingReceiptId ??
        `rcp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const existing = current.receipts.find((r) => r.id === receiptId);

      const receipt: Receipt = {
        id: receiptId,
        receiptNo: existing?.receiptNo ?? generateReceiptNo("LAB", labCount),
        refNo: input.patient.refNo,
        patientName: input.patient.name,
        patientAge: input.patient.age,
        patientPhone: input.patient.phone,
        type: "lab",
        createdAt: existing?.createdAt ?? now,
        doctorName: input.patient.primaryDoctorName,
        items: input.tests.map((t) => ({
          code: t.code,
          name: t.name,
          qty: 1,
          rate: t.price,
          amount: t.price,
        })),
        totalAmount,
        printed: input.printed,
        paid: input.paid,
        labOrderId: existing?.labOrderId,
      };

      writeDataSnapshot((prev) => {
        const idx = prev.receipts.findIndex((r) => r.id === receipt.id);
        const nextReceipts =
          idx >= 0
            ? prev.receipts.map((r, i) => (i === idx ? receipt : r))
            : [receipt, ...prev.receipts];
        return { ...prev, receipts: nextReceipts };
      });

      return receipt;
    },
    []
  );

  const markReceiptPrinted = useCallback((receiptId: string) => {
    writeDataSnapshot((prev) => ({
      ...prev,
      receipts: prev.receipts.map((r) =>
        r.id === receiptId ? { ...r, printed: true } : r
      ),
    }));
  }, []);

  const sendTestsToLab = useCallback(
    (input: {
      patient: Patient;
      tests: LabTestCatalogItem[];
      existingReceiptId?: string;
      printed: boolean;
      paid: boolean;
    }) => {
      const now = new Date().toISOString();
      const current = getDataSnapshot();
      const totalAmount = input.tests.reduce((sum, t) => sum + t.price, 0);
      const labCount = current.receipts.filter((r) => r.type === "lab").length;
      const existing = input.existingReceiptId
        ? current.receipts.find((r) => r.id === input.existingReceiptId)
        : undefined;

      const receiptId =
        existing?.id ?? `rcp-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const receiptNo =
        existing?.receiptNo ?? generateReceiptNo("LAB", labCount);
      const labOrderId =
        existing?.labOrderId ??
        `lab-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      const receipt: Receipt = {
        id: receiptId,
        receiptNo,
        refNo: input.patient.refNo,
        patientName: input.patient.name,
        patientAge: input.patient.age,
        patientPhone: input.patient.phone,
        type: "lab",
        createdAt: existing?.createdAt ?? now,
        doctorName: input.patient.primaryDoctorName,
        items: input.tests.map((t) => ({
          code: t.code,
          name: t.name,
          qty: 1,
          rate: t.price,
          amount: t.price,
        })),
        totalAmount,
        printed: input.printed,
        paid: input.paid,
        labOrderId,
      };

      const labOrder: LabOrder = {
        id: labOrderId,
        refNo: input.patient.refNo,
        patientName: input.patient.name,
        patientAge: input.patient.age,
        patientPhone: input.patient.phone,
        doctorName: input.patient.primaryDoctorName,
        receiptId,
        receiptNo,
        sentAt: now,
        paid: input.paid,
        status: "pending",
        tests: input.tests.map((t) => ({
          testId: t.id,
          code: t.code,
          name: t.name,
          category: t.category,
          price: t.price,
          status: "pending",
          photos: [],
        })),
      };

      writeDataSnapshot((prev) => {
        const rIdx = prev.receipts.findIndex((r) => r.id === receiptId);
        const nextReceipts =
          rIdx >= 0
            ? prev.receipts.map((r, i) => (i === rIdx ? receipt : r))
            : [receipt, ...prev.receipts];
        const lIdx = prev.labOrders.findIndex((o) => o.id === labOrderId);
        const nextOrders =
          lIdx >= 0
            ? prev.labOrders.map((o, i) => (i === lIdx ? labOrder : o))
            : [labOrder, ...prev.labOrders];
        return {
          ...prev,
          receipts: nextReceipts,
          labOrders: nextOrders,
        };
      });

      return { receipt, labOrder };
    },
    []
  );

  const markLabTestCompleted = useCallback(
    (orderId: string, testId: string) => {
      const now = new Date().toISOString();
      writeDataSnapshot((prev) => ({
        ...prev,
        labOrders: prev.labOrders.map((order) => {
          if (order.id !== orderId) return order;
          const tests = order.tests.map((t) =>
            t.testId === testId
              ? { ...t, status: "completed" as const, completedAt: now }
              : t
          );
          return {
            ...order,
            tests,
            status: computeOrderStatus(tests),
          };
        }),
      }));
    },
    []
  );

  const markAllLabTestsCompleted = useCallback((orderId: string) => {
    const now = new Date().toISOString();
    writeDataSnapshot((prev) => ({
      ...prev,
      labOrders: prev.labOrders.map((order) => {
        if (order.id !== orderId) return order;
        const tests = order.tests.map((t) => ({
          ...t,
          status: "completed" as const,
          completedAt: t.completedAt ?? now,
        }));
        return {
          ...order,
          tests,
          status: "completed",
        };
      }),
    }));
  }, []);

  const addLabReportPhotos = useCallback(
    (
      orderId: string,
      testId: string | null,
      photos: Omit<LabReportPhoto, "id" | "uploadedAt">[]
    ) => {
      if (photos.length === 0) return;
      const now = new Date().toISOString();

      writeDataSnapshot((prev) => ({
        ...prev,
        labOrders: prev.labOrders.map((order) => {
          if (order.id !== orderId) return order;
          const targetTestId = testId ?? order.tests[0]?.testId;
          const tests = order.tests.map((t) => {
            if (t.testId !== targetTestId) return t;
            const added: LabReportPhoto[] = photos.map((p, i) => ({
              ...p,
              id: `photo-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
              uploadedAt: now,
              testCode: p.testCode ?? t.code,
              testName: p.testName ?? t.name,
            }));
            return {
              ...t,
              status: "completed" as const,
              completedAt: t.completedAt ?? now,
              photos: [...t.photos, ...added],
            };
          });
          return {
            ...order,
            tests,
            status: computeOrderStatus(tests),
            syncedToOpAt: now,
          };
        }),
      }));
    },
    []
  );

  const removeLabReportPhoto = useCallback(
    (orderId: string, testId: string, photoId: string) => {
      writeDataSnapshot((prev) => ({
        ...prev,
        labOrders: prev.labOrders.map((order) => {
          if (order.id !== orderId) return order;
          const tests = order.tests.map((t) =>
            t.testId === testId
              ? { ...t, photos: t.photos.filter((p) => p.id !== photoId) }
              : t
          );
          const hasAnyPhoto = tests.some((t) => t.photos.length > 0);
          return {
            ...order,
            tests,
            syncedToOpAt: hasAnyPhoto ? order.syncedToOpAt : undefined,
          };
        }),
      }));
    },
    []
  );

  const createPharmacyReceipt = useCallback(
    (input: { patient: Patient; items: ReceiptItem[]; printed: boolean }) => {
      const now = new Date().toISOString();
      const current = getDataSnapshot();
      const totalAmount = input.items.reduce((sum, i) => sum + i.amount, 0);
      const phCount = current.receipts.filter(
        (r) => r.type === "pharmacy"
      ).length;
      const receipt: Receipt = {
        id: `rcp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        receiptNo: generateReceiptNo("PH", phCount),
        refNo: input.patient.refNo,
        patientName: input.patient.name,
        patientAge: input.patient.age,
        patientPhone: input.patient.phone,
        type: "pharmacy",
        createdAt: now,
        doctorName: input.patient.primaryDoctorName,
        items: input.items,
        totalAmount,
        printed: input.printed,
        paid: true,
      };
      writeDataSnapshot((prev) => ({
        ...prev,
        receipts: [receipt, ...prev.receipts],
      }));
      return receipt;
    },
    []
  );

  const openPrintDocument = useCallback((doc: PrintDocument) => {
    setPrintDoc(doc);
  }, []);

  const closePrintDocument = useCallback(() => {
    setPrintDoc(null);
  }, []);

  const getPatientByRefNo = useCallback(
    (refNo: string) =>
      state.patients.find(
        (p) => p.refNo.toLowerCase() === refNo.trim().toLowerCase()
      ),
    [state.patients]
  );

  const getReceiptsForPatient = useCallback(
    (refNo: string) =>
      state.receipts
        .filter((r) => r.refNo === refNo)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [state.receipts]
  );

  const getLabOrdersForPatient = useCallback(
    (refNo: string) =>
      state.labOrders
        .filter((o) => o.refNo === refNo)
        .sort(
          (a, b) =>
            new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
        ),
    [state.labOrders]
  );

  const resetDemoData = useCallback(() => {
    writeDataSnapshot(() => DEFAULT_DATA);
  }, []);

  const pendingLabCount = useMemo(
    () =>
      state.labOrders.filter(
        (o) => o.status !== "completed" || !o.syncedToOpAt
      ).length,
    [state.labOrders]
  );

  const completedLabReportsCount = useMemo(
    () =>
      state.labOrders.filter((o) => Boolean(o.syncedToOpAt)).length,
    [state.labOrders]
  );

  const pharmacyReceiptsCount = useMemo(
    () => state.receipts.filter((r) => r.type === "pharmacy").length,
    [state.receipts]
  );

  const value = useMemo<HospitalContextValue>(
    () => ({
      isAuthenticated,
      login,
      logout,
      activeSection,
      setActiveSection,
      opSubView,
      setOpSubView,
      labFilter,
      setLabFilter,
      pharmaSubView,
      setPharmaSubView,
      preselectedTestRefNo,
      setPreselectedTestRefNo,
      preselectedOldRefNo,
      setPreselectedOldRefNo,
      openOpView,
      openLabView,
      openPharmaView,
      navigateToAddTests,
      navigateToPatientProfile,
      patients: state.patients,
      receipts: state.receipts,
      labOrders: state.labOrders,
      pendingLabCount,
      completedLabReportsCount,
      pharmacyReceiptsCount,
      generateNewRefNo,
      registerPatientAndConsult,
      createLabBillReceipt,
      markReceiptPrinted,
      sendTestsToLab,
      markLabTestCompleted,
      markAllLabTestsCompleted,
      addLabReportPhotos,
      removeLabReportPhoto,
      createPharmacyReceipt,
      printDoc,
      openPrintDocument,
      closePrintDocument,
      getPatientByRefNo,
      getReceiptsForPatient,
      getLabOrdersForPatient,
      resetDemoData,
    }),
    [
      isAuthenticated,
      login,
      logout,
      activeSection,
      opSubView,
      labFilter,
      pharmaSubView,
      preselectedTestRefNo,
      preselectedOldRefNo,
      openOpView,
      openLabView,
      openPharmaView,
      navigateToAddTests,
      navigateToPatientProfile,
      state,
      pendingLabCount,
      completedLabReportsCount,
      pharmacyReceiptsCount,
      generateNewRefNo,
      registerPatientAndConsult,
      createLabBillReceipt,
      markReceiptPrinted,
      sendTestsToLab,
      markLabTestCompleted,
      markAllLabTestsCompleted,
      addLabReportPhotos,
      removeLabReportPhoto,
      createPharmacyReceipt,
      printDoc,
      openPrintDocument,
      closePrintDocument,
      getPatientByRefNo,
      getReceiptsForPatient,
      getLabOrdersForPatient,
      resetDemoData,
    ]
  );

  return (
    <HospitalContext.Provider value={value}>
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital(): HospitalContextValue {
  const ctx = useContext(HospitalContext);
  if (!ctx) {
    throw new Error("useHospital must be used inside HospitalProvider");
  }
  return ctx;
}
