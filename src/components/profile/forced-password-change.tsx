"use client";

import { signOut } from "next-auth/react";
import { useActionState, useEffect } from "react";

import { completeForcedPasswordChange } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForcedPasswordChange() {
  const [state, action, pending] = useActionState(
    completeForcedPasswordChange,
    undefined,
  );

  // После смены пароля выходим и просим войти заново с новым паролем.
  useEffect(() => {
    if (state?.ok) {
      void signOut({ callbackUrl: "/login" });
    }
  }, [state]);

  return (
    <div className="mx-auto max-w-md">
      <Card>
        <CardHeader>
          <CardTitle>Требуется сменить пароль</CardTitle>
          <CardDescription>
            Администратор сбросил ваш пароль. Задайте новый, чтобы продолжить.
          </CardDescription>
        </CardHeader>
        <form action={action}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPassword">Новый пароль</Label>
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            {state?.error && (
              <p className="text-sm text-destructive">{state.error}</p>
            )}
            {state?.ok && (
              <p className="text-sm text-muted-foreground">
                Пароль изменён, выполняется выход…
              </p>
            )}
            <Button
              type="submit"
              className="h-10 w-full"
              disabled={pending || state?.ok}
            >
              {pending ? "Сохранение…" : "Сохранить и войти заново"}
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
