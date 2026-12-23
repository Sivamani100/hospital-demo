export type AppSection = "op" | "lab" | "pharma";

export type OpSubView = "new" | "tests" | "old";

export type LabFilter = "all" | "pending" | "completed";

export type PharmaSubView = "billing" | "receipts" | "catalog";

export type OpMode = "new" | "old";

export type NewPatientTab = "consultation" | "tests";

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  qualification: string;
  fee: number;
}

export interface LabTestCatalogItem {
  id: string;
  code: string; // Short lookup code e.g. CUE, CBC, LFT
  name: string;
  category: string;
  price: number;
  sampleType: string;
}

export type MedicineForm =
  | "TAB"
  | "SYRUP"
  | "CAP"
  | "DROPS"
  | "GEL"
  | "OINT"
  | "SACHET"
  | "SPRAY"
  | "SOL"
  | "INJ"
  | "POWDER";

export interface MedicineCatalogItem {
  id: string;
  name: string;
  form: MedicineForm;
  composition: string;
  unit: string;
  price: number;
}

export interface Patient {
  refNo: string; // 6-digit auto-generated identifier
  name: string;
  age: number;
  phone: string;
  createdAt: string; // ISO date string
  primaryDoctorId: string;
  primaryDoctorName: string;
  consultationFee: number;
}

export type ReceiptType = "consultation" | "lab" | "pharmacy";

export interface ReceiptItem {
  code?: string;
  name: string;
  form?: string;
  qty: number;
  rate: number;
  amount: number;
}

export interface Receipt {
  id: string;
  receiptNo: string;
  refNo: string;
  patientName: string;
  patientAge: number;
  patientPhone: string;
  type: ReceiptType;
  createdAt: string;
  doctorName?: string;
  items: ReceiptItem[];
  totalAmount: number;
  printed: boolean;
  paid: boolean;
  labOrderId?: string;
}

export interface LabReportPhoto {
  id: string;
  dataUrl: string;
  fileName: string;
  uploadedAt: string;
  testCode?: string;
  testName?: string;
}

export interface LabOrderTest {
  testId: string;
  code: string;
  name: string;
  category: string;
  price: number;
  status: "pending" | "completed";
  completedAt?: string;
  photos: LabReportPhoto[];
}

export interface LabOrder {
  id: string;
  refNo: string;
  patientName: string;
  patientAge: number;
  patientPhone: string;
  doctorName: string;
  receiptId: string;
  receiptNo: string;
  tests: LabOrderTest[];
  sentAt: string;
  paid: boolean;
  status: "pending" | "partial" | "completed";
  syncedToOpAt?: string;
}

export type PrintDocument =
  | {
      kind: "receipt";
      receipt: Receipt;
    }
  | {
      kind: "lab-report";
      order: LabOrder;
      selectedTestId?: string; // If omitted, prints all photos across the order
    };
