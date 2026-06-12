"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState, useState } from "react";

import { updateProfile } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForm({
  initialName,
  initialImage,
  email,
}: {
  initialName: string;
  initialImage: string;
  email: string;
}) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  const [image, setImage] = useState(initialImage);
  const [name, setName] = useState(initialName);

  return (
    <form action={action} className="space-y-5">
      <div className="flex items-center gap-4">
        {image ? (
          <img
            src={image}
            alt="Аватар"
            className="size-16 rounded-full border border-border object-cover"
          />
        ) : (
          <span className="flex size-16 items-center justify-center rounded-full bg-muted text-xl text-muted-foreground">
            {(name || email)[0]?.toUpperCase()}
          </span>
        )}
        <div className="flex-1 space-y-1">
          <Label htmlFor="image">Аватар (URL изображения)</Label>
          <Input
            id="image"
            name="image"
            placeholder="https://…"
            value={image}
            onChange={(e) => setImage(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="name">Имя</Label>
        <Input
          id="name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-1">
        <Label>Email</Label>
        <Input value={email} disabled readOnly />
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.ok && <p className="text-sm text-muted-foreground">Сохранено ✓</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Сохранение…" : "Сохранить"}
      </Button>
    </form>
  );
}
