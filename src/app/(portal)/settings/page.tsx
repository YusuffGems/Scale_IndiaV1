"use client";

import { useState } from "react";
import { DatabaseBackup, Moon, RotateCcw, Sun } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Checkbox, Input, Select } from "@/components/ui/Field";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LANGUAGES } from "@/components/layout/LanguageSwitch";
import { resetData } from "@/lib/db/seed";
import { SESSION_MINUTES, deviceFingerprint } from "@/lib/auth/session";
import { recordAudit } from "@/lib/services/audit.service";
import { repo } from "@/lib/services/repositories";
import { downloadBlob } from "@/lib/utils/format";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";
import { useToastStore } from "@/store/toastStore";

/** Appearance, language, session, backup and data controls. */
export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const { theme, toggleTheme, language, setLanguage, refresh } = useUiStore();
  const toast = useToastStore((s) => s.push);
  const [autoBackup, setAutoBackup] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);

  const backup = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      users: repo.users.all(), qps: repo.qps.all(), nos: repo.nos.all(),
      questionPapers: repo.questionPapers.all(), questionBanks: repo.questionBanks.all(),
      questions: repo.questions.all(), blueprints: repo.blueprints.all(),
      batches: repo.batches.all(), candidates: repo.candidates.all(),
      auditLogs: repo.auditLogs.all(),
    };
    downloadBlob(new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" }), `scale_india_backup_${Date.now()}.json`);
    recordAudit({ actor: user, action: "Backup exported", module: "settings", detail: "Full data snapshot downloaded" });
    toast("Backup downloaded");
  };

  return (
    <>
      <PageHeader title="Settings" description="Portal preferences, session policy and data management." crumbs={[{ label: "System" }, { label: "Settings" }]} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Appearance & language" subtitle="Applies to this device" />
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 py-3 dark:border-ink-700">
              <div>
                <p className="text-sm font-medium text-ink-900 dark:text-white">Theme</p>
                <p className="text-xs text-ink-500">Currently {theme === "dark" ? "dark" : "light"} mode</p>
              </div>
              <Button variant="outline" onClick={toggleTheme}>
                {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />} Switch
              </Button>
            </div>
            <Select
              label="Portal language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              options={LANGUAGES.map((l) => ({ value: l, label: l }))}
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Session & security" subtitle="Role-based access, session timeout and activity tracking" />
          <CardBody className="space-y-4">
            <Input label="Session timeout (minutes)" value={SESSION_MINUTES} readOnly />
            <Input label="Signed-in device" value={deviceFingerprint()} readOnly />
            <Input label="Signed-in as" value={user ? `${user.firstName} ${user.lastName} · ${user.role.replace("_", " ")}` : "—"} readOnly />
            <Checkbox label="Automatic daily backup" checked={autoBackup} onChange={(e) => setAutoBackup(e.target.checked)} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Backup" subtitle="Download a full snapshot of every module" />
          <CardBody>
            <Button variant="outline" onClick={backup}><DatabaseBackup size={15} /> Download backup (JSON)</Button>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Data management" subtitle="Restores the demonstration dataset on this device" />
          <CardBody className="space-y-3">
            <p className="text-xs text-ink-500">
              Resetting clears every record entered on this device and reloads the seeded qualification packs, banks, batches and candidates.
            </p>
            <Button variant="danger" onClick={() => setConfirmReset(true)}><RotateCcw size={15} /> Reset portal data</Button>
          </CardBody>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset portal data?"
        message="Everything entered on this device will be replaced with the seeded demonstration data. This cannot be undone."
        confirmLabel="Reset data"
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetData();
          recordAudit({ actor: user, action: "Data reset", module: "settings", detail: "Portal data restored to seed" });
          setConfirmReset(false);
          refresh();
          toast("Portal data reset");
        }}
      />
    </>
  );
}
