"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AUDIT_SEED, type AuditEntry } from "@/lib/data";
import { ROLES, type AdminRole, type Permission } from "@/lib/roles";

const STORAGE_KEY = "tx-admin-preview-role";

type Ctx = {
  role: AdminRole;
  setRole: (r: AdminRole) => void;
  can: (p: Permission) => boolean;
  /** Every admin write is recorded (docs/11 §1). In this preview the log lives in memory until reload. */
  log: (action: string, entity: string, detail?: string) => void;
  audit: AuditEntry[];
};

const AdminContext = createContext<Ctx | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<AdminRole>("super");
  const [audit, setAudit] = useState<AuditEntry[]>(AUDIT_SEED);

  // The server always renders Super Admin; the saved preview role is applied after mount.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && saved in ROLES) setRoleState(saved as AdminRole);
    } catch {
      // storage may be blocked; the switcher still works for this page view
    }
  }, []);

  const setRole = useCallback((r: AdminRole) => {
    setRoleState(r);
    try {
      window.localStorage.setItem(STORAGE_KEY, r);
    } catch {
      // ignore
    }
  }, []);

  const log = useCallback(
    (action: string, entity: string, detail?: string) =>
      setAudit((list) => [
        {
          id: `a-${Date.now()}`,
          at: new Date().toISOString(),
          actor: "You (preview)",
          role: ROLES[role].label,
          action,
          entity,
          detail,
        },
        ...list,
      ]),
    [role],
  );

  const value = useMemo<Ctx>(
    () => ({ role, setRole, can: (p) => ROLES[role].perms.includes(p), log, audit }),
    [role, setRole, log, audit],
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}
