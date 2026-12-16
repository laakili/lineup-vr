const KEY = "lvr_admin_session";

export interface AdminUser {
  email: string;
  name: string;
  avatar: string;
}

const ACCOUNTS: Record<string, { password: string; user: AdminUser }> = {
  "admin@lineup-vr.com": {
    password: "LineUpVR2030!",
    user: { email: "admin@lineup-vr.com", name: "Admin LineUp_VR", avatar: "LV" },
  },
};

export function login(email: string, password: string): AdminUser | null {
  const entry = ACCOUNTS[email.toLowerCase().trim()];
  if (!entry || entry.password !== password) return null;
  if (typeof window !== "undefined") sessionStorage.setItem(KEY, JSON.stringify(entry.user));
  return entry.user;
}

export function logout(): void {
  if (typeof window !== "undefined") sessionStorage.removeItem(KEY);
}

export function getSession(): AdminUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
