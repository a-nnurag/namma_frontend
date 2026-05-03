"use client";

import { useRouter } from "next/navigation";
import OtpLoginForm from "@/components/OtpLoginForm";
import { adminSendOtp, adminVerifyOtp } from "@/lib/api";

export default function OfficerLoginPage() {
  const router = useRouter();

  async function handleVerify(phone: string, otp: string) {
    const data = await adminVerifyOtp(phone, otp);
    // Token stored in httpOnly cookie by BFF — no localStorage

    if (data.role !== "officer") {
      throw new Error("Access denied. This portal is for Field Officers only.");
    }

    router.push("/officer/dashboard");
  }

  return (
    <OtpLoginForm
      title="Field Officer Login"
      subtitle="Karnataka Skill Verification — Officer Portal"
      accentColor="bg-emerald-700"
      onSendOtp={adminSendOtp}
      onVerifyOtp={handleVerify}
    />
  );
}
