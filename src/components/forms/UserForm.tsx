"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Label, Select } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";
import { PermissionMatrix } from "./PermissionMatrix";
import { ROLE_DEFAULTS } from "@/lib/auth/rbac";
import { repo } from "@/lib/services/repositories";
import type { Role, User } from "@/types";

type Draft = Omit<User, "id" | "createdAt" | "updatedAt">;

interface Props {
  open: boolean;
  initial?: User | null;
  lockRole?: Role;
  onClose: () => void;
  onSave: (value: Draft) => void;
}

export function UserForm({ open, initial, lockRole, onClose, onSave }: Props) {
  const qps = repo.qps.all();
  const takenCodes = repo.users
    .where((u) => u.role === "ASSESSOR" && u.id !== initial?.id)
    .map((u) => (u.assessorCode ?? "").toUpperCase());

  const [tab, setTab] = useState("profile");
  const [confirm, setConfirm] = useState(initial?.password ?? "");
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Draft>({
    firstName: "", lastName: "", username: "", email: "", mobile: "", gender: "Male",
    role: lockRole ?? "ADMIN", password: "", client: "SCALE INDIA", programme: "",
    assessorCode: lockRole === "ASSESSOR" ? "" : undefined,
    allowAllQps: true, qpIds: [], permissions: ROLE_DEFAULTS[lockRole ?? "ADMIN"], status: "Active",
    ...(initial ?? {}),
  });

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  const changeRole = (role: Role) =>
    setForm((prev) => ({
      ...prev,
      role,
      permissions: ROLE_DEFAULTS[role],
      assessorCode: role === "ASSESSOR" ? prev.assessorCode ?? "" : undefined,
    }));

  const submit = () => {
    if (!form.firstName.trim() || !form.email.trim() || !form.username.trim()) return setError("First name, username and email are required.");
    if (!initial && form.password.length < 6) return setError("Set a password of at least 6 characters.");
    if (form.password !== confirm) return setError("The two passwords do not match.");

    if (form.role === "ASSESSOR") {
      const code = (form.assessorCode ?? "").trim().toUpperCase();
      if (!code) return setError("Enter the Assessor ID.");
      if (takenCodes.includes(code)) return setError(`Assessor ID ${code} is already in use.`);
      setError(null);
      return onSave({ ...form, assessorCode: code });
    }

    setError(null);
    onSave(form);
  };

  return (
    <Modal
      open={open}
      title={initial ? "Edit account" : lockRole === "ASSESSOR" ? "Generate new assessor" : "Create user"}
      subtitle="Set the profile, then grant only the access this account needs."
      onClose={onClose}
      width="lg"
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={submit}>Save account</Button></>}
    >
      <Tabs
        tabs={[{ key: "profile", label: "Profile" }, { key: "scope", label: "Client & packs" }, { key: "access", label: "Access", count: form.permissions.length }]}
        active={tab}
        onChange={setTab}
      />

      {error ? <p className="mt-3 rounded-lg bg-brand-red/10 px-3 py-2 text-xs text-[#a72c14]">{error}</p> : null}

      {tab === "profile" ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Input label="First name" required value={form.firstName} onChange={(e) => set("firstName", e.target.value)} />
          <Input label="Last name" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />
          <Input label="Username" required value={form.username} onChange={(e) => set("username", e.target.value)} />
          <Input label="Email ID" required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          <Input label="Mobile number" value={form.mobile} onChange={(e) => set("mobile", e.target.value)} />
          <Select label="Gender" value={form.gender} onChange={(e) => set("gender", e.target.value as Draft["gender"])}
            options={["Male", "Female", "Other"].map((g) => ({ value: g, label: g }))} />
          <Select label="Role" value={form.role} disabled={Boolean(lockRole)} onChange={(e) => changeRole(e.target.value as Role)}
            options={[{ value: "SUPER_ADMIN", label: "Super Admin" }, { value: "ADMIN", label: "Admin" }, { value: "ASSESSOR", label: "Assessor" }]} />
          <Select label="Status" value={form.status} onChange={(e) => set("status", e.target.value as Draft["status"])}
            options={["Active", "Inactive"].map((s) => ({ value: s, label: s }))} />
          <Input label="Password" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} />
          <Input label="Confirm password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          {form.role === "ASSESSOR" ? (
            <Input
              label="Assessor ID"
              required
              value={form.assessorCode ?? ""}
              autoCapitalize="characters"
              placeholder="AR15183"
              hint="Entered manually. This is what the assessor signs in with, so it must be unique."
              onChange={(e) => set("assessorCode", e.target.value.toUpperCase())}
            />
          ) : null}
        </div>
      ) : null}

      {tab === "scope" ? (
        <div className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Default client" value={form.client} onChange={(e) => set("client", e.target.value)} />
            <Input label="Programme" value={form.programme} onChange={(e) => set("programme", e.target.value)} />
          </div>
          <div>
            <Label>Qualification pack permissions</Label>
            <Checkbox label="Allow all qualification packs" checked={form.allowAllQps} onChange={(e) => set("allowAllQps", e.target.checked)} />
            {!form.allowAllQps ? (
              <div className="mt-2 grid gap-1.5 rounded-xl border border-line p-3 sm:grid-cols-2 dark:border-ink-700">
                {qps.map((qp) => (
                  <Checkbox
                    key={qp.id}
                    label={`${qp.name} (${qp.code})`}
                    checked={form.qpIds.includes(qp.id)}
                    onChange={() => set("qpIds", form.qpIds.includes(qp.id) ? form.qpIds.filter((id) => id !== qp.id) : [...form.qpIds, qp.id])}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {tab === "access" ? (
        <div className="mt-4">
          {form.role === "SUPER_ADMIN" ? (
            <p className="rounded-lg bg-brand-blueSoft px-3 py-2 text-xs text-brand-blueDark">
              Super admins hold every permission, including unlocking a locked assessment.
            </p>
          ) : (
            <PermissionMatrix value={form.permissions} onChange={(permissions) => set("permissions", permissions)} />
          )}
        </div>
      ) : null}
    </Modal>
  );
}
