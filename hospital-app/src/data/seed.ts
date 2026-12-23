import type { LabOrder, Patient, Receipt } from "@/types/hospital";

/**
 * Generates a clean SVG lab report image data URL for seeded sample patients
 * so the Old Patient report viewer & Print Report flow work right out of the box.
 */
function escXml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function buildSampleReportDataUrl(opts: {
  title: string;
  refNo: string;
  patientName: string;
  age: number;
  doctor: string;
  dateLabel: string;
  rows: { parameter: string; value: string; unit: string; range: string; flag?: string }[];
}): string {
  const rowSvg = opts.rows
    .map((r, i) => {
      const y = 260 + i * 42;
      const bg = i % 2 === 0 ? "#F7FAFA" : "#FFFFFF";
      const valColor = r.flag ? "#E86028" : "#142222";
      return `
        <rect x="40" y="${y - 24}" width="720" height="40" fill="${bg}" />
        <text x="58" y="${y}" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#1F2937">${escXml(r.parameter)}</text>
        <text x="360" y="${y}" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="${valColor}">${escXml(r.value)}${r.flag ? ` (${escXml(r.flag)})` : ""}</text>
        <text x="485" y="${y}" font-family="Arial, sans-serif" font-size="13" fill="#4B5563">${escXml(r.unit)}</text>
        <text x="590" y="${y}" font-family="Arial, sans-serif" font-size="13" fill="#4B5563">${escXml(r.range)}</text>
      `;
    })
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="620" viewBox="0 0 800 620">
    <rect width="800" height="620" fill="#FFFFFF" stroke="#DCE5E5" stroke-width="2" />
    <rect x="0" y="0" width="800" height="10" fill="#206868" />
    <rect x="0" y="10" width="240" height="4" fill="#E86028" />
    <text x="40" y="54" font-family="Arial, sans-serif" font-size="22" font-weight="800" fill="#E86028">SWETHA <tspan fill="#206868">HOSPITALS</tspan></text>
    <text x="40" y="75" font-family="Arial, sans-serif" font-size="11" font-weight="600" letter-spacing="1.2" fill="#4B5563">DIAGNOSTIC LABORATORY · SAMPLE REPORT</text>
    <text x="760" y="54" text-anchor="end" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#206868">REF: ${escXml(opts.refNo)}</text>
    <text x="760" y="74" text-anchor="end" font-family="Arial, sans-serif" font-size="12" fill="#4B5563">${escXml(opts.dateLabel)}</text>
    <line x1="40" y1="95" x2="760" y2="95" stroke="#DCE5E5" stroke-width="1.5" />
    <text x="40" y="124" font-family="Arial, sans-serif" font-size="13" fill="#4B5563">Patient Name: <tspan font-weight="700" fill="#111827">${escXml(opts.patientName)}</tspan></text>
    <text x="360" y="124" font-family="Arial, sans-serif" font-size="13" fill="#4B5563">Age: <tspan font-weight="700" fill="#111827">${escXml(String(opts.age))} yrs</tspan></text>
    <text x="40" y="148" font-family="Arial, sans-serif" font-size="13" fill="#4B5563">Referred By: <tspan font-weight="700" fill="#111827">${escXml(opts.doctor)}</tspan></text>
    <rect x="40" y="172" width="720" height="36" rx="4" fill="#EDF5F5" />
    <text x="58" y="196" font-family="Arial, sans-serif" font-size="15" font-weight="800" fill="#206868">${escXml(opts.title)}</text>
    <text x="58" y="232" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#4B5563">TEST PARAMETER</text>
    <text x="360" y="232" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#4B5563">RESULT</text>
    <text x="485" y="232" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#4B5563">UNIT</text>
    <text x="590" y="232" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#4B5563">REFERENCE RANGE</text>
    <line x1="40" y1="238" x2="760" y2="238" stroke="#206868" stroke-width="1" />
    ${rowSvg}
    <line x1="40" y1="538" x2="760" y2="538" stroke="#DCE5E5" stroke-width="1" />
    <text x="40" y="572" font-family="Arial, sans-serif" font-size="12" fill="#6B7280">Electronically verified sample report · Swetha Hospitals Diagnostic Lab</text>
    <text x="760" y="572" text-anchor="end" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#206868">Lab Technician / Pathologist</text>
    <text x="400" y="600" text-anchor="middle" font-family="Arial, sans-serif" font-size="10" fill="#9CA3AF">A BETTER PLACE TO GET BETTER</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const daysAgo = (days: number, hour = 10, minute = 15) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

export const SEED_PATIENTS: Patient[] = [
  {
    refNo: "104821",
    name: "Ramesh Kumar",
    age: 42,
    phone: "9848012345",
    createdAt: daysAgo(2, 9, 30),
    primaryDoctorId: "doc-1",
    primaryDoctorName: "Dr. Krishna Chaitanya",
    consultationFee: 200,
  },
  {
    refNo: "209344",
    name: "Lakshmi Narayana",
    age: 58,
    phone: "9949123456",
    createdAt: daysAgo(0, 10, 5),
    primaryDoctorId: "doc-2",
    primaryDoctorName: "Dr. Doctor 2",
    consultationFee: 500,
  },
  {
    refNo: "317652",
    name: "Ananya Reddy",
    age: 26,
    phone: "9701234567",
    createdAt: daysAgo(1, 11, 20),
    primaryDoctorId: "doc-3",
    primaryDoctorName: "Dr. Doctor 3",
    consultationFee: 500,
  },
];

export const SEED_RECEIPTS: Receipt[] = [
  {
    id: "rcp-1001",
    receiptNo: "SH-OP-1001",
    refNo: "104821",
    patientName: "Ramesh Kumar",
    patientAge: 42,
    patientPhone: "9848012345",
    type: "consultation",
    createdAt: daysAgo(2, 9, 30),
    doctorName: "Dr. Krishna Chaitanya",
    items: [
      {
        code: "OPD",
        name: "OP Consultation — Dr. Krishna Chaitanya",
        qty: 1,
        rate: 200,
        amount: 200,
      },
    ],
    totalAmount: 200,
    printed: true,
    paid: true,
  },
  {
    id: "rcp-1002",
    receiptNo: "SH-LAB-1002",
    refNo: "104821",
    patientName: "Ramesh Kumar",
    patientAge: 42,
    patientPhone: "9848012345",
    type: "lab",
    createdAt: daysAgo(2, 10, 10),
    doctorName: "Dr. Krishna Chaitanya",
    items: [
      { code: "CUE", name: "Complete Urine Examination", qty: 1, rate: 200, amount: 200 },
      { code: "CBC", name: "Complete Blood Count", qty: 1, rate: 350, amount: 350 },
      { code: "FBS", name: "Fasting Blood Sugar", qty: 1, rate: 120, amount: 120 },
    ],
    totalAmount: 670,
    printed: true,
    paid: true,
    labOrderId: "lab-seed-1",
  },
  {
    id: "rcp-1003",
    receiptNo: "SH-OP-1003",
    refNo: "209344",
    patientName: "Lakshmi Narayana",
    patientAge: 58,
    patientPhone: "9949123456",
    type: "consultation",
    createdAt: daysAgo(0, 10, 5),
    doctorName: "Dr. Doctor 2",
    items: [
      {
        code: "OPD",
        name: "OP Consultation — Dr. Doctor 2",
        qty: 1,
        rate: 500,
        amount: 500,
      },
    ],
    totalAmount: 500,
    printed: true,
    paid: true,
  },
  {
    id: "rcp-1004",
    receiptNo: "SH-LAB-1004",
    refNo: "209344",
    patientName: "Lakshmi Narayana",
    patientAge: 58,
    patientPhone: "9949123456",
    type: "lab",
    createdAt: daysAgo(0, 10, 42),
    doctorName: "Dr. Doctor 2",
    items: [
      { code: "LIPID", name: "Lipid Profile", qty: 1, rate: 600, amount: 600 },
      { code: "HBA1C", name: "HbA1c (Glycated Hemoglobin)", qty: 1, rate: 550, amount: 550 },
      { code: "TSH", name: "Thyroid Stimulating Hormone", qty: 1, rate: 350, amount: 350 },
    ],
    totalAmount: 1500,
    printed: true,
    paid: true,
    labOrderId: "lab-seed-2",
  },
  {
    id: "rcp-1005",
    receiptNo: "SH-OP-1005",
    refNo: "317652",
    patientName: "Ananya Reddy",
    patientAge: 26,
    patientPhone: "9701234567",
    type: "consultation",
    createdAt: daysAgo(1, 11, 20),
    doctorName: "Dr. Doctor 3",
    items: [
      {
        code: "OPD",
        name: "OP Consultation — Dr. Doctor 3",
        qty: 1,
        rate: 500,
        amount: 500,
      },
    ],
    totalAmount: 500,
    printed: true,
    paid: true,
  },
  {
    id: "rcp-1006",
    receiptNo: "SH-PH-1006",
    refNo: "317652",
    patientName: "Ananya Reddy",
    patientAge: 26,
    patientPhone: "9701234567",
    type: "pharmacy",
    createdAt: daysAgo(1, 13, 15),
    doctorName: "Dr. Doctor 3",
    items: [
      { name: "Dolo 650", form: "TAB", qty: 2, rate: 34, amount: 68 },
      { name: "Benadryl Cough Syrup", form: "SYRUP", qty: 1, rate: 118, amount: 118 },
      { name: "Pan 40", form: "TAB", qty: 1, rate: 155, amount: 155 },
    ],
    totalAmount: 341,
    printed: true,
    paid: true,
  },
];

export const SEED_LAB_ORDERS: LabOrder[] = [
  {
    id: "lab-seed-1",
    refNo: "104821",
    patientName: "Ramesh Kumar",
    patientAge: 42,
    patientPhone: "9848012345",
    doctorName: "Dr. Krishna Chaitanya",
    receiptId: "rcp-1002",
    receiptNo: "SH-LAB-1002",
    sentAt: daysAgo(2, 10, 12),
    paid: true,
    status: "completed",
    syncedToOpAt: daysAgo(2, 12, 30),
    tests: [
      {
        testId: "t-cue",
        code: "CUE",
        name: "Complete Urine Examination",
        category: "Urine",
        price: 200,
        status: "completed",
        completedAt: daysAgo(2, 12, 15),
        photos: [
          {
            id: "ph-seed-1",
            fileName: "CUE_Report_104821.svg",
            uploadedAt: daysAgo(2, 12, 20),
            testCode: "CUE",
            testName: "Complete Urine Examination",
            dataUrl: buildSampleReportDataUrl({
              title: "Complete Urine Examination (CUE)",
              refNo: "104821",
              patientName: "Ramesh Kumar",
              age: 42,
              doctor: "Dr. Krishna Chaitanya",
              dateLabel: new Date(daysAgo(2)).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              rows: [
                { parameter: "Color & Appearance", value: "Pale Yellow, Clear", unit: "-", range: "Pale Yellow" },
                { parameter: "Specific Gravity", value: "1.018", unit: "-", range: "1.005 - 1.030" },
                { parameter: "Reaction (pH)", value: "6.0", unit: "pH", range: "5.0 - 7.5" },
                { parameter: "Albumin / Protein", value: "Nil", unit: "-", range: "Nil" },
                { parameter: "Sugar (Glucose)", value: "Nil", unit: "-", range: "Nil" },
                { parameter: "Pus Cells (WBC)", value: "2 - 3", unit: "/HPF", range: "0 - 5 /HPF" },
              ],
            }),
          },
        ],
      },
      {
        testId: "t-cbc",
        code: "CBC",
        name: "Complete Blood Count",
        category: "Hematology",
        price: 350,
        status: "completed",
        completedAt: daysAgo(2, 12, 25),
        photos: [
          {
            id: "ph-seed-2",
            fileName: "CBC_FBS_Report_104821.svg",
            uploadedAt: daysAgo(2, 12, 30),
            testCode: "CBC",
            testName: "Complete Blood Count",
            dataUrl: buildSampleReportDataUrl({
              title: "Complete Blood Count (CBC) & Glucose",
              refNo: "104821",
              patientName: "Ramesh Kumar",
              age: 42,
              doctor: "Dr. Krishna Chaitanya",
              dateLabel: new Date(daysAgo(2)).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              rows: [
                { parameter: "Hemoglobin (Hb)", value: "14.2", unit: "g/dL", range: "13.0 - 17.0" },
                { parameter: "Total WBC Count", value: "7,400", unit: "/cu.mm", range: "4,000 - 11,000" },
                { parameter: "RBC Count", value: "4.95", unit: "mill/cu.mm", range: "4.5 - 5.5" },
                { parameter: "Platelet Count", value: "2.48", unit: "lakhs/cu.mm", range: "1.5 - 4.5" },
                { parameter: "PCV / Hematocrit", value: "42.1", unit: "%", range: "40 - 50" },
                { parameter: "Fasting Blood Sugar", value: "108", unit: "mg/dL", range: "70 - 100", flag: "H" },
              ],
            }),
          },
        ],
      },
      {
        testId: "t-fbs",
        code: "FBS",
        name: "Fasting Blood Sugar",
        category: "Biochemistry",
        price: 120,
        status: "completed",
        completedAt: daysAgo(2, 12, 25),
        photos: [],
      },
    ],
  },
  {
    id: "lab-seed-2",
    refNo: "209344",
    patientName: "Lakshmi Narayana",
    patientAge: 58,
    patientPhone: "9949123456",
    doctorName: "Dr. Doctor 2",
    receiptId: "rcp-1004",
    receiptNo: "SH-LAB-1004",
    sentAt: daysAgo(0, 10, 45),
    paid: true,
    status: "pending",
    tests: [
      {
        testId: "t-lipid",
        code: "LIPID",
        name: "Lipid Profile",
        category: "Cardiology",
        price: 600,
        status: "pending",
        photos: [],
      },
      {
        testId: "t-hba1c",
        code: "HBA1C",
        name: "HbA1c (Glycated Hemoglobin)",
        category: "Diabetes",
        price: 550,
        status: "pending",
        photos: [],
      },
      {
        testId: "t-tsh",
        code: "TSH",
        name: "Thyroid Stimulating Hormone",
        category: "Endocrinology",
        price: 350,
        status: "pending",
        photos: [],
      },
    ],
  },
];
