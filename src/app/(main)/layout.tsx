import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  Settings,
  FileText,
  CreditCard,
  Download,
  LogOut,
} from "lucide-react";
import { MobileNav } from "@/components/layout/MobileNav";
import { Button } from "@/components/ui/Button";
import { ToastProvider } from "@/components/ui/Toast";
import { logout } from "@/lib/actions/auth";
import { isAuthConfigured } from "@/lib/auth";
import { t } from "@/lib/i18n";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const showLogout = isAuthConfigured();

  return (
    <ToastProvider>
      <div className="flex min-h-screen">
        <aside className="fixed inset-y-0 inset-s-0 hidden w-64 flex-col border-e border-gray-200 bg-white lg:flex">
          <div className="p-6 border-b border-gray-200">
            <h1 className="text-xl font-bold text-primary">
              {t("app.brandName")}
            </h1>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            <Link
              href="/"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors"
            >
              <LayoutDashboard size={18} />
              {t("nav.dashboard")}
            </Link>
            <Link
              href="/customers"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors"
            >
              <Users size={18} />
              {t("nav.customers")}
            </Link>
            <Link
              href="/invoices"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors"
            >
              <FileText size={18} />
              {t("nav.invoices")}
            </Link>
            <Link
              href="/subscriptions"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors"
            >
              <CreditCard size={18} />
              {t("nav.subscriptions")}
            </Link>
            <Link
              href="/services"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors"
            >
              <Settings size={18} />
              {t("nav.services")}
            </Link>
            <Link
              href="/export"
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-100 transition-colors"
            >
              <Download size={18} />
              {t("nav.export")}
            </Link>
          </nav>

          <div className="space-y-3 border-t border-gray-200 p-4">
            {showLogout && (
              <form action={logout}>
                <Button
                  type="submit"
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start gap-2"
                  data-testid="logout-button"
                >
                  <LogOut size={16} />
                  {t("auth.signOut")}
                </Button>
              </form>
            )}
            <p className="italic text-xs text-gray-400">{t("app.version")}</p>
          </div>
        </aside>

        <main className="flex min-h-screen flex-1 flex-col lg:ms-64">
          <header className="sticky top-0 z-10 flex h-16 items-center border-b border-gray-200 bg-white px-4 md:px-6 lg:px-8">
            <MobileNav showLogout={showLogout} />
            <div className="flex flex-1 items-center justify-between">
              <h1 className="text-base font-bold text-primary lg:hidden">
                {t("app.brandName")}
              </h1>
            </div>
          </header>

          <div className="p-4 md:p-6 lg:p-8">{children}</div>
        </main>
      </div>
    </ToastProvider>
  );
}
