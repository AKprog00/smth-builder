"use client";

/* eslint-disable @next/next/no-img-element */
import { useActionState, useState } from "react";

import { updateProfile } from "@/lib/actions/profile";
import { ImageUploadField } from "@/components/media/image-upload-field";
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
      <div className="flex flex-col-reverse gap-6 sm:flex-row sm:items-start sm:gap-8">
        {/* Поля — слева */}
        <div className="flex-1 space-y-5">
          <div className="space-y-2">
            <Label>Аватар</Label>
            <input type="hidden" name="image" value={image} />
            <ImageUploadField
              value={image}
              onChange={setImage}
              endpoint="/api/profile/avatar"
              round
              showPreview={false}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Имя</Label>
            <Input
              id="name"
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={email} disabled readOnly />
          </div>
        </div>

        {/* Аватар — крупный, справа */}
        <div className="flex justify-center sm:block sm:shrink-0">
          {image ? (
            <img
              src={image}
              alt="Аватар"
              className="size-40 rounded-full border border-border object-cover"
            />
          ) : (
            <span className="flex size-40 items-center justify-center rounded-full bg-muted text-6xl text-muted-foreground">
              {(name || email)[0]?.toUpperCase()}
            </span>
          )}
        </div>
      </div>

      {state?.error && <p className="text-sm text-destructive">{state.error}</p>}
      {state?.ok && <p className="text-sm text-muted-foreground">Сохранено ✓</p>}

      <Button type="submit" disabled={pending} className="h-10 px-6">
        {pending ? "Сохранение…" : "Сохранить"}
      </Button>
    </form>
  );
}
