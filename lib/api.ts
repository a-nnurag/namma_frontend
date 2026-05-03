// All paths are same-origin BFF routes — backend URL never exposed to client.

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.detail ?? "Request failed");
  }
  return data as T;
}

// ── Citizen auth ──────────────────────────────────────────────────────────────

export function sendOtp(phone: string) {
  return request<{ message: string; expires_in: number }>(
    "/api/auth/citizen/send-otp",
    { method: "POST", body: JSON.stringify({ phone }) }
  );
}

export function verifyOtp(phone: string, otp: string) {
  return request<{
    is_new_user: boolean;
    is_registered: boolean;
    face_registered: boolean;
  }>("/api/auth/citizen/verify-otp", {
    method: "POST",
    body: JSON.stringify({ phone, otp }),
  });
}

// ── Admin / officer auth ──────────────────────────────────────────────────────

export function adminSendOtp(phone: string) {
  return request<{ message: string; expires_in: number }>(
    "/api/auth/admin/send-otp",
    { method: "POST", body: JSON.stringify({ phone }) }
  );
}

export function adminVerifyOtp(phone: string, otp: string) {
  return request<{ role: string; name: string | null }>(
    "/api/auth/admin/verify-otp",
    { method: "POST", body: JSON.stringify({ phone, otp }) }
  );
}

// ── Session ───────────────────────────────────────────────────────────────────

export function logout() {
  return request<{ ok: boolean }>("/api/auth/logout", { method: "POST" });
}
