"use client";

import { useActionState } from "react";

import { createSite } from "@/lib/actions/sites";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CreateSiteForm() {
  const [state, action, pending] = useActionState(createSite, undefined);

  return (
    <form action={action} className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <div className="flex-1">
        <Input name="name" placeholder="Название нового сайта" required />
        {state?.error && (
          <p className="mt-1 text-sm text-destructive">{state.error}</p>
        )}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Создаём…" : "Создать сайт"}
      </Button>
    </form>
  );
}
