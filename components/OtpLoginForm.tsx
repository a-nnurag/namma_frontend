"use client";

import { useState, useRef, useEffect } from "react";

interface Props {
  title: string;
  subtitle: string;
  accentColor: string; // Tailwind bg class e.g. "bg-blue-800"
  onSendOtp: (phone: string) => Promise<unknown>;
  onVerifyOtp: (phone: string, otp: string) => Promise<void>;
}

export default function OtpLoginForm({
  title,
  subtitle,
  accentColor,
  onSendOtp,
  onVerifyOtp,
}: Props) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const fullPhone = `+91${phone}`;

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit mobile number starting with 6–9.");
      return;
    }
    setLoading(true);
    try {
      await onSendOtp(fullPhone);
      setStep("otp");
      setCountdown(60);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Enter all 6 digits of the OTP.");
      return;
    }
    setLoading(true);
    try {
      await onVerifyOtp(fullPhone, code);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  }

  function handleOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) inputRefs.current[index + 1]?.focus();
  }

  function handleOtpKeyDown(index: number, e: React.KeyboardEvent) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  async function handleResend() {
    if (countdown > 0) return;
    setError("");
    setOtp(["", "", "", "", "", ""]);
    setLoading(true);
    try {
      await onSendOtp(fullPhone);
      setCountdown(60);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to resend OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      {/* Header banner */}
      <div className={`w-full max-w-md rounded-t-2xl ${accentColor} px-6 py-5 text-white`}>
        <p className="text-xs font-medium tracking-widest uppercase opacity-80 mb-1">
          Government of Karnataka
        </p>
        <h1 className="text-xl font-bold leading-tight">{title}</h1>
        <p className="text-sm opacity-80 mt-1">{subtitle}</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-white rounded-b-2xl shadow-lg px-6 py-8">
        {step === "phone" ? (
          <form onSubmit={handleSend} noValidate>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Mobile Number
            </label>
            <div className="flex border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-600">
              <span className="flex items-center px-3 bg-gray-100 text-gray-600 font-medium text-sm border-r border-gray-300 select-none">
                +91
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="XXXXXXXXXX"
                className="flex-1 px-3 py-3 text-sm outline-none bg-white"
                autoFocus
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              A one-time password will be sent to this number.
            </p>

            {error && (
              <p className="text-red-600 text-sm mt-3 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`mt-5 w-full ${accentColor} hover:opacity-90 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition text-sm`}
            >
              {loading ? "Sending OTP…" : "Send OTP"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} noValidate>
            <p className="text-sm text-gray-700 mb-4">
              OTP sent to <span className="font-semibold">+91 {phone}</span>.{" "}
              <button
                type="button"
                onClick={() => { setStep("phone"); setError(""); setOtp(["","","","","",""]); }}
                className="text-blue-600 underline text-sm"
              >
                Change
              </button>
            </p>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Enter 6-digit OTP
            </label>
            <div className="flex gap-2 justify-between">
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { inputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  className="w-11 h-12 text-center text-lg font-bold border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 bg-gray-50"
                />
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleResend}
                disabled={countdown > 0 || loading}
                className="text-sm text-blue-600 disabled:text-gray-400 underline"
              >
                Resend OTP
              </button>
              {countdown > 0 && (
                <span className="text-xs text-gray-500">({countdown}s)</span>
              )}
            </div>

            {error && (
              <p className="text-red-600 text-sm mt-3 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`mt-5 w-full ${accentColor} hover:opacity-90 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition text-sm`}
            >
              {loading ? "Verifying…" : "Verify & Login"}
            </button>
          </form>
        )}
      </div>

      <p className="text-xs text-gray-400 mt-6 text-center max-w-xs">
        NammaKelsa — Karnataka Skill Verification Portal &copy; 2025
      </p>
    </div>
  );
}
