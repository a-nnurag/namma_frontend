"use client";

import { useRouter } from "next/navigation";
import OtpLoginForm from "@/components/OtpLoginForm";
import { sendOtp, verifyOtp } from "@/lib/api";

export default function CitizenLoginPage() {
  const router = useRouter();

  async function handleVerify(phone: string, otp: string) {
    const data = await verifyOtp(phone, otp);
    // Token stored in httpOnly cookie by BFF — no localStorage

    if (!data.face_registered) {
      router.push("/register/face");
    } else if (!data.is_registered) {
      router.push("/register/aadhaar");
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <OtpLoginForm
      title="Citizen / Worker Login"
      subtitle="ನಮ್ಮ ಕೆಲ್ಸ — Skill Verification for Workers"
      accentColor="bg-blue-700"
      onSendOtp={sendOtp}
      onVerifyOtp={handleVerify}
    />
  );
}
