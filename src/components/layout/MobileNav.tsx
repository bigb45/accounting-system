"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CreditCard,
  Download,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { logout } from "@/lib/actions/auth";
import { t } from "@/lib/i18n";

const navItems = [
  { href: "/", label: t("nav.dashboard"), icon: LayoutDashboard },
  { href: "/customers", label: t("nav.customers"), icon: Users },
  { href: "/invoices", label: t("nav.invoices"), icon: FileText },
  { href: "/subscriptions", label: t("nav.subscriptions"), icon: CreditCard },
  { href: "/services", label: t("nav.services"), icon: Settings },
  { href: "/export", label: t("nav.export"), icon: Download },
];

export function MobileNav({ showLogout = false }: { showLogout?: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="lg:hidden"
        aria-label={t("nav.openMenu")}
        onClick={() => setOpen(true)}
      >
        <Menu size={20} />
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label={t("nav.closeMenu")}
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 start-0 flex w-72 max-w-[85vw] flex-col border-e border-gray-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-4">
              <h2 className="text-lg font-bold text-primary">
                {t("app.brandName")}
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={t("nav.closeMenu")}
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </Button>
            </div>

            <nav className="flex-1 space-y-1 p-4">
              {navItems.map(({ href, label, icon: Icon }) => {
                const active = href === "/" ? pathname === href : pathname.startsWith(href);

                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      active ? "bg-primary/10 text-primary" : "hover:bg-gray-100"
                    }`}
                  >
                    <Icon size={18} />
                    {label}
                  </Link>
                );
              })}
            </nav>

            {showLogout && (
              <div className="border-t border-gray-200 p-4">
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
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
