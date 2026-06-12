"use client";

import { useTransition } from "react";

import { deleteOwnAccount } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";

export function DeleteAccountSection() {
  const [pending, startTransition] = useTransition();

  function onDelete() {
    if (
      !confirm(
        "Удалить аккаунт безвозвратно? Все ваши сайты и данные будут удалены.",
      )
    ) {
      return;
    }
    startTransition(async () => {
      await deleteOwnAccount();
    });
  }

  return (
    <Button
      variant="destructive"
      onClick={onDelete}
      disabled={pending}
      className="h-10 px-6"
    >
      {pending ? "Удаление…" : "Удалить аккаунт"}
    </Button>
  );
}
