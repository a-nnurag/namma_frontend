"use client";

import { useRouter } from "next/navigation";
import OtpLoginForm from "@/components/OtpLoginForm";
import { adminSendOtp, adminVerifyOtp } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();

  async function handleVerify(phone: string, otp: string) {
    const data = await adminVerifyOtp(phone, otp);
    // Token stored in httpOnly cookie by BFF — no localStorage

    if (data.role !== "super_admin") {
      throw new Error(
        "Access denied. This portal is for Administrators only. Officers please use the Officer Login."
      );
    }

    router.push("/admin/dashboard");
  }

  return (
    <OtpLoginForm
      title="Administrator Login"
      subtitle="Karnataka Skill Verification — Admin Portal"
      accentColor="bg-gray-800"
      onSendOtp={adminSendOtp}
      onVerifyOtp={handleVerify}
    />
  );
}
