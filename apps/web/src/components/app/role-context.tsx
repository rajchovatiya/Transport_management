"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Role } from "@/lib/types";

/** Preview-only: lets you view the dashboard as a customer, agency or driver. Real accounts arrive in M1. */
export const ROLE_STORAGE_KEY = "tx-preview-role";

export const ROLE_LABEL: Record<Role, string> = {
  customer: "Customer",
  agency: "Transport agency",
  driver: "Truck driver",
};

type RoleState = { role: Role; setRole: (role: Role) => void };

const RoleContext = createContext<RoleState | null>(null);

function isRole(value: unknown): value is Role {
  return value === "customer" || value === "agency" || value === "driver";
}

export function saveRole(role: Role) {
  try {
    window.localStorage.setItem(ROLE_STORAGE_KEY, role);
  } catch {
    // storage may be blocked; the switcher still works for this page view
  }
}

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>("agency");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(ROLE_STORAGE_KEY);
      if (isRole(stored)) setRoleState(stored);
    } catch {
      // ignore
    }
  }, []);

  const setRole = useCallback((next: Role) => {
    setRoleState(next);
    saveRole(next);
  }, []);

  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
}

export function useRole(): RoleState {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used inside RoleProvider");
  return ctx;
}
