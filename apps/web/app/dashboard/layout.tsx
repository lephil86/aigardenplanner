import { requireAuth } from "@/lib/auth";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  if (process.env["NEXT_PUBLIC_USE_MOCK"] !== "true") {
    await requireAuth();
  }
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b px-6 py-4">
        <span className="font-semibold">AI Garden Planner</span>
      </header>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
