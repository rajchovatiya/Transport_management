"use client";

import { Check, KeyRound, Minus, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge } from "@tx/ui/badge";
import { Button } from "@tx/ui/button";
import { Dialog } from "@tx/ui/dialog";
import { Field, Input, Select } from "@tx/ui/field";
import { Notice, PageHeader } from "@tx/ui/misc";
import { Segmented } from "@tx/ui/segmented";
import { STAFF, type Staff } from "@/lib/data";
import { PERMISSIONS, PERMISSION_LABEL, ROLES, ROLE_ORDER, type AdminRole } from "@/lib/roles";
import { useAdmin } from "./admin-context";
import { DataTable, ReasonDialog, Require, Toast } from "./bits";

type Pending =
  | { kind: "role"; staff: Staff; role: AdminRole }
  | { kind: "toggle"; staff: Staff }
  | { kind: "2fa"; staff: Staff };

/** A-40 / A-41: staff accounts and the role-permission matrix. */
export function StaffAdmin() {
  return (
    <Require perm="staff:manage">
      <Body />
    </Require>
  );
}

function Body() {
  const [tab, setTab] = useState<"staff" | "roles">("staff");
  return (
    <>
      <PageHeader
        title="Staff & roles"
        description="Who can open this admin panel, and what each role is allowed to do."
      />
      <Segmented
        label="Show"
        value={tab}
        onChange={setTab}
        className="mb-5"
        options={[
          { value: "staff", label: "Staff" },
          { value: "roles", label: "Roles & permissions" },
        ]}
      />
      {tab === "staff" ? <StaffList /> : <RoleMatrix />}
    </>
  );
}

function StaffList() {
  const { log } = useAdmin();
  const [staff, setStaff] = useState(STAFF);
  const [inviting, setInviting] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const activeSupers = staff.filter((s) => s.active && s.role === "super").length;
  const isLastSuper = (s: Staff) => s.role === "super" && s.active && activeSupers === 1;
  const patch = (id: string, p: Partial<Staff>) =>
    setStaff((l) => l.map((s) => (s.id === id ? { ...s, ...p } : s)));

  const title =
    pending?.kind === "role"
      ? `Make ${pending.staff.name} ${ROLES[pending.role].label}?`
      : pending?.kind === "toggle"
        ? `${pending.staff.active ? "Turn off" : "Turn on"} ${pending.staff.name}'s access?`
        : pending
          ? `Reset 2-step login for ${pending.staff.name}?`
          : "";
  const text =
    pending?.kind === "role"
      ? "Their access changes at their next click."
      : pending?.kind === "toggle"
        ? pending.staff.active
          ? "They are logged out everywhere and cannot log in until turned on again."
          : "They can log in again with their password and 2-step code."
        : "They must set up the authenticator app again at their next login. Do this only after checking it is really them.";

  return (
    <>
      <Toast text={toast} onClose={() => setToast(null)} />
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setInviting(true)}>
          <UserPlus /> Invite staff
        </Button>
      </div>
      <DataTable
        caption="Staff"
        head={[
          { label: "Name" },
          { label: "Role" },
          { label: "2-step login" },
          { label: "Last active" },
          { label: "Access" },
          { label: "" },
        ]}
      >
        {staff.map((s) => (
          <tr key={s.id} className={s.active ? undefined : "bg-slate-50 text-ink-muted"}>
            <th scope="row" className="px-4 py-3 text-left">
              <span className="block font-semibold text-ink">{s.name}</span>
              <span className="text-sm font-normal text-ink-muted">{s.email}</span>
            </th>
            <td className="px-4 py-3">
              <label htmlFor={`role-${s.id}`} className="sr-only">
                Role for {s.name}
              </label>
              <Select
                id={`role-${s.id}`}
                value={s.role}
                disabled={isLastSuper(s) || !s.active}
                title={isLastSuper(s) ? "There must always be at least one Super Admin" : undefined}
                onChange={(e) =>
                  setPending({ kind: "role", staff: s, role: e.target.value as AdminRole })
                }
                className="h-10 min-w-44"
              >
                {ROLE_ORDER.map((r) => (
                  <option key={r} value={r}>
                    {ROLES[r].label}
                  </option>
                ))}
              </Select>
            </td>
            <td className="px-4 py-3">
              {s.twoFactor ? (
                <Badge tone="success">On</Badge>
              ) : (
                <Badge tone="warning">Not set up</Badge>
              )}
            </td>
            <td className="px-4 py-3 text-ink-soft">{s.lastActive}</td>
            <td className="px-4 py-3">
              {s.active ? (
                <Badge tone="success">Active</Badge>
              ) : (
                <Badge tone="neutral">Turned off</Badge>
              )}
            </td>
            <td className="px-4 py-3 text-right whitespace-nowrap">
              <Button
                size="sm"
                variant="ghost"
                disabled={!s.twoFactor || !s.active}
                onClick={() => setPending({ kind: "2fa", staff: s })}
              >
                <KeyRound /> Reset 2-step
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className={s.active ? "text-danger" : undefined}
                disabled={isLastSuper(s)}
                onClick={() => setPending({ kind: "toggle", staff: s })}
              >
                {s.active ? "Turn off" : "Turn on"}
              </Button>
            </td>
          </tr>
        ))}
      </DataTable>
      <p className="mt-3 text-sm text-ink-muted">
        Every staff member must use 2-step login (an authenticator app). There must always be at
        least one active Super Admin.
      </p>

      <ReasonDialog
        open={pending !== null}
        title={title}
        text={text}
        confirm={pending?.kind === "toggle" && pending.staff.active ? "Turn off access" : "Confirm"}
        danger={pending?.kind === "toggle" && pending.staff.active}
        onClose={() => setPending(null)}
        onConfirm={(reason) => {
          if (!pending) return;
          const s = pending.staff;
          if (pending.kind === "role") {
            patch(s.id, { role: pending.role });
            log(
              "Changed staff role",
              s.name,
              `${ROLES[s.role].label} → ${ROLES[pending.role].label}. Reason: ${reason}`,
            );
            setToast(`${s.name} is now ${ROLES[pending.role].label}.`);
          } else if (pending.kind === "toggle") {
            patch(s.id, { active: !s.active });
            log(
              s.active ? "Turned off staff access" : "Turned on staff access",
              s.name,
              `Reason: ${reason}`,
            );
            setToast(`${s.name}'s access ${s.active ? "turned off" : "turned on"}.`);
          } else {
            patch(s.id, { twoFactor: false });
            log("Reset 2-step login", s.name, `Reason: ${reason}`);
            setToast(`${s.name} will set up 2-step login again.`);
          }
          setPending(null);
        }}
      />

      <InviteDialog
        open={inviting}
        taken={staff.map((s) => s.email.toLowerCase())}
        onClose={() => setInviting(false)}
        onInvite={(name, email, role) => {
          setStaff((l) => [
            ...l,
            {
              id: `s${Date.now()}`,
              name,
              email,
              role,
              twoFactor: false,
              lastActive: "Invite sent",
              active: true,
            },
          ]);
          log("Invited staff", `${name} (${email})`, `Role: ${ROLES[role].label}`);
          setToast(`Invite ready for ${name}. In this preview no email is sent.`);
          setInviting(false);
        }}
      />
    </>
  );
}

function InviteDialog({
  open,
  taken,
  onClose,
  onInvite,
}: {
  open: boolean;
  taken: string[];
  onClose: () => void;
  onInvite: (name: string, email: string, role: AdminRole) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("support");
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const n = name.trim();
    const m = email.trim().toLowerCase();
    if (n.length < 2) return setError("Enter their name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) return setError("Enter a valid work email.");
    if (taken.includes(m)) return setError("This email is already on the staff list.");
    onInvite(n, m, role);
    setName("");
    setEmail("");
    setRole("support");
    setError(null);
  }

  return (
    <Dialog open={open} onClose={onClose} title="Invite staff">
      <form onSubmit={submit} noValidate className="space-y-4">
        <Field label="Name" htmlFor="inv-name">
          <Input
            id="inv-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
          />
        </Field>
        <Field
          label="Work email"
          htmlFor="inv-email"
          hint="They get a link to set a password and 2-step login."
        >
          <Input
            id="inv-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
          />
        </Field>
        <Field label="Role" htmlFor="inv-role" hint={ROLES[role].who}>
          <Select id="inv-role" value={role} onChange={(e) => setRole(e.target.value as AdminRole)}>
            {ROLE_ORDER.map((r) => (
              <option key={r} value={r}>
                {ROLES[r].label}
              </option>
            ))}
          </Select>
        </Field>
        <Notice tone="info" title="Give the smallest role that does the job.">
          {ROLES[role].label} can:{" "}
          {ROLES[role].perms.map((p) => PERMISSION_LABEL[p].toLowerCase()).join(", ")}.
        </Notice>
        {error ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {error}
          </p>
        ) : null}
        <div className="grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Send invite</Button>
        </div>
      </form>
    </Dialog>
  );
}

function RoleMatrix() {
  return (
    <>
      <DataTable
        caption="What each role can do"
        head={[{ label: "Permission" }, ...ROLE_ORDER.map((r) => ({ label: ROLES[r].label }))]}
      >
        {PERMISSIONS.map((p) => (
          <tr key={p}>
            <th scope="row" className="px-4 py-3 text-left font-medium text-ink">
              {PERMISSION_LABEL[p]}
            </th>
            {ROLE_ORDER.map((r) => (
              <td key={r} className="px-4 py-3 text-center">
                {ROLES[r].perms.includes(p) ? (
                  <>
                    <Check className="mx-auto size-5 text-success" aria-hidden />
                    <span className="sr-only">Yes</span>
                  </>
                ) : (
                  <>
                    <Minus className="mx-auto size-4 text-slate-300" aria-hidden />
                    <span className="sr-only">No</span>
                  </>
                )}
              </td>
            ))}
          </tr>
        ))}
      </DataTable>
      <p className="mt-3 text-sm text-ink-muted">
        Roles are fixed for launch. A Verification Officer role is added in Phase 1.5 with document
        checks.
      </p>
    </>
  );
}
