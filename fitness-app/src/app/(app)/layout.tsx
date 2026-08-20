import { requireProfile } from "@/lib/dal";
import { AppNav } from "@/components/app-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireProfile();

  return (
    <div className="flex flex-1">
      <AppNav isAdmin={user.role === "ADMIN"} userName={user.name} />
      <main className="flex-1 overflow-x-hidden pb-20 md:pb-0">
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
