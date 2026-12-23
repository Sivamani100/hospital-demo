import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { HospitalProvider } from "@/components/hospital-provider";
import { PrintDocumentDialog } from "@/components/print-document-dialog";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Swetha Hospitals — OP, LAB & Pharmacy",
  description:
    "Swetha Hospitals desk management portal for Outpatient (OP), Diagnostic Laboratory (LAB), and Pharmacy billing.",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const initialAuthenticated =
    cookieStore.get("swetha_hospitals_session")?.value === "authenticated";

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <HospitalProvider initialAuthenticated={initialAuthenticated}>
          {children}
          <PrintDocumentDialog />
          <Toaster position="top-right" richColors />
        </HospitalProvider>
      </body>
    </html>
  );
}
