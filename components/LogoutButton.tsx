"use client";

import { useRouter } from "next/navigation";
import { logout } from "@/lib/api";

interface Props {
  className?: string;
  label?: string;
}

export default function LogoutButton({ className = "", label = "Logout" }: Props) {
  const router = useRouter();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      // Always redirect even if the API call fails — cookie may already be expired
      router.push("/");
    }
  }

  return (
    <button
      onClick={handleLogout}
      className={`text-sm font-medium text-red-600 hover:underline ${className}`}
    >
      {label}
    </button>
  );
}
