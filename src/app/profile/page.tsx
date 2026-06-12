import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ChangePasswordForm } from "@/components/profile/change-password-form";
import { DeleteAccountSection } from "@/components/profile/delete-account-section";
import { ForcedPasswordChange } from "@/components/profile/forced-password-change";
import { ProfileForm } from "@/components/profile/profile-form";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border p-6">
      <h2 className="font-medium">{title}</h2>
      {description && (
        <p className="mb-4 text-sm text-muted-foreground">{description}</p>
      )}
      <div className={description ? "" : "mt-4"}>{children}</div>
    </section>
  );
}

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) notFound();

  const me = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
  });
  if (!me) notFound();

  // Принудительная смена пароля (флаг из сессии — выставляется при входе).
  if (session.user.mustChangePassword) {
    return (
      <div className="py-8">
        <ForcedPasswordChange />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Профиль</h1>

      <Section title="Основные данные">
        <ProfileForm
          initialName={me.name ?? ""}
          initialImage={me.image ?? ""}
          email={me.email}
        />
      </Section>

      <Section
        title="Смена пароля"
        description="Укажите текущий и новый пароль."
      >
        <ChangePasswordForm />
      </Section>

      <Section
        title="Удаление аккаунта"
        description="Аккаунт и все связанные сайты будут удалены безвозвратно."
      >
        <DeleteAccountSection />
      </Section>
    </div>
  );
}
