import { HospitalApp } from "@/components/hospital-app";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const initialLoginError =
    params.error === "invalid" ? "Invalid username or password." : null;
  return <HospitalApp initialLoginError={initialLoginError} />;
}
