"use client";

import { useState, useTransition } from "react";

import {
  deleteUser,
  resetUserPassword,
  updateUserName,
  updateUserRole,
} from "@/lib/actions/users";
import { ROLE_LABELS } from "@/lib/rbac";
import { STANDARD_PASSWORD } from "@/lib/constants";
import type { UserRole } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const ROLES: UserRole[] = ["admin", "editor", "viewer"];

function fd(entries: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.set(k, v);
  return f;
}

export function UserRow({
  id,
  email,
  initialName,
  initialRole,
  isSelf,
}: {
  id: string;
  email: string;
  initialName: string;
  initialRole: UserRole;
  isSelf: boolean;
}) {
  const [name, setName] = useState(initialName);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function run(fn: () => Promise<void>) {
    setMsg(null);
    startTransition(fn);
  }

  function save() {
    run(async () => {
      const r1 = await updateUserName(fd({ userId: id, name }));
      if (r1?.error) return setMsg(r1.error);
      if (!isSelf) await updateUserRole(fd({ userId: id, role }));
      setMsg("Сохранено ✓");
    });
  }

  function reset() {
    if (!confirm(`Сбросить пароль на ${STANDARD_PASSWORD}? Пользователь должен будет сменить его при входе.`)) return;
    run(async () => {
      const r = await resetUserPassword(fd({ userId: id }));
      setMsg(r?.error ?? `Пароль сброшен на ${STANDARD_PASSWORD} ✓`);
    });
  }

  function remove() {
    if (!confirm(`Удалить пользователя ${email}? Это действие необратимо.`)) return;
    run(async () => {
      const r = await deleteUser(fd({ userId: id }));
      if (r?.error) setMsg(r.error);
    });
  }

  return (
    <div className="space-y-2 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Имя"
          className="h-8 w-40"
        />
        <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
          {email}
        </span>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          disabled={isSelf}
          className="h-8 rounded-md border border-border bg-background px-2 text-sm disabled:opacity-50"
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
        <Button size="sm" onClick={save} disabled={pending}>
          Сохранить
        </Button>
        <Button size="sm" variant="outline" onClick={reset} disabled={pending || isSelf}>
          Сбросить пароль
        </Button>
        <Button size="sm" variant="destructive" onClick={remove} disabled={pending || isSelf}>
          Удалить
        </Button>
      </div>
      {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
    </div>
  );
}
