import { requireUser } from "@/lib/auth-guards";
import { AppHeader } from "@/components/app-header";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <AppHeader email={user.email} role={user.role} />
      <main className="flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
