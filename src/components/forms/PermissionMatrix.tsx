"use client";

import { PERMISSION_MODULES, permissionId, type Action } from "@/lib/auth/permissions";
import { Button } from "@/components/ui/Button";

interface Props {
  value: string[];
  onChange: (permissions: string[]) => void;
}

/**
 * Access matrix used when creating a limited user: pick exactly which module
 * and action each account may reach.
 */
export function PermissionMatrix({ value, onChange }: Props) {
  const toggle = (permission: string) =>
    onChange(value.includes(permission) ? value.filter((p) => p !== permission) : [...value, permission]);

  const toggleModule = (moduleKey: string, actions: Action[]) => {
    const ids = actions.map((action) => permissionId(moduleKey, action));
    const allOn = ids.every((id) => value.includes(id));
    onChange(allOn ? value.filter((p) => !ids.includes(p)) : Array.from(new Set([...value, ...ids])));
  };

  const groups = Array.from(new Set(PERMISSION_MODULES.map((m) => m.group)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => onChange(PERMISSION_MODULES.flatMap((m) => m.actions.map((a) => permissionId(m.key, a))))}>
          Select everything
        </Button>
        <Button size="sm" variant="ghost" onClick={() => onChange([])}>Clear all</Button>
        <span className="self-center text-xs text-ink-500">{value.length} permissions granted</span>
      </div>

      {groups.map((group) => (
        <div key={group}>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-300">{group}</p>
          <div className="overflow-hidden rounded-xl border border-line dark:border-ink-700">
            {PERMISSION_MODULES.filter((m) => m.group === group).map((module) => (
              <div key={module.key} className="flex flex-wrap items-center gap-3 border-b border-line px-3 py-2.5 last:border-0 dark:border-ink-700">
                <button
                  onClick={() => toggleModule(module.key, module.actions)}
                  className="min-w-[190px] text-left text-sm font-medium text-ink-900 hover:text-brand-blue dark:text-ink-100"
                >
                  {module.label}
                </button>
                <div className="flex flex-wrap gap-2">
                  {module.actions.map((action) => {
                    const id = permissionId(module.key, action);
                    const active = value.includes(id);
                    return (
                      <button
                        key={id}
                        onClick={() => toggle(id)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] capitalize transition-colors ${
                          active ? "border-brand-blue bg-brand-blueSoft text-brand-blueDark" : "border-line text-ink-500 hover:border-brand-blue/50"
                        }`}
                      >
                        {action}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
