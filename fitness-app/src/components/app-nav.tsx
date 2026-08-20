"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Dumbbell,
  Home,
  Images,
  LogOut,
  Scale,
  ShieldCheck,
  Target,
  User,
  UtensilsCrossed,
} from "lucide-react";
import { logout } from "@/actions/auth";

const navItems = [
  { href: "/dashboard", label: "Accueil", icon: Home },
  { href: "/programs", label: "Programme", icon: Target },
  { href: "/workouts", label: "Séances", icon: Dumbbell },
  { href: "/progress/weight", label: "Poids", icon: Scale },
  { href: "/progress/photos", label: "Photos", icon: Images },
  { href: "/nutrition", label: "Alimentation", icon: UtensilsCrossed },
];

export function AppNav({ isAdmin, userName }: { isAdmin: boolean; userName: string }) {
  const pathname = usePathname();
  const items = isAdmin
    ? [...navItems, { href: "/admin", label: "Admin", icon: ShieldCheck }]
    : navItems;

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-card-border bg-card px-3 py-6 md:flex">
        <Link href="/dashboard" className="mb-6 px-2 text-lg font-bold text-accent">
          FitTrack
        </Link>
        <nav className="flex flex-1 flex-col gap-1">
          {items.map((item) => (
            <NavItem key={item.href} {...item} active={isActive(pathname, item.href)} />
          ))}
        </nav>
        <div className="mt-4 border-t border-card-border pt-4">
          <Link
            href="/profile"
            className="mb-1 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-background hover:text-foreground"
          >
            <User size={18} /> {userName}
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-background hover:text-foreground"
            >
              <LogOut size={18} /> Déconnexion
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-card-border bg-card md:hidden">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] ${
              isActive(pathname, item.href) ? "text-accent" : "text-muted"
            }`}
          >
            <item.icon size={20} />
            {item.label}
          </Link>
        ))}
        <Link
          href="/profile"
          className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] ${
            isActive(pathname, "/profile") ? "text-accent" : "text-muted"
          }`}
        >
          <User size={20} />
          Profil
        </Link>
      </nav>
    </>
  );
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof Home;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
        active ? "bg-accent/10 text-accent" : "text-muted hover:bg-background hover:text-foreground"
      }`}
    >
      <Icon size={18} />
      {label}
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}
