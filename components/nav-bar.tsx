"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Library, RotateCcw, User } from "lucide-react";
import { copy } from "@/lib/copy";

const navItems = [
  { href: "/", label: copy.nav.home, icon: Home },
  { href: "/review", label: copy.nav.review, icon: RotateCcw },
  { href: "/decks", label: copy.nav.decks, icon: Library },
  { href: "/profile", label: copy.nav.profile, icon: User },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line-soft)] bg-[color:rgba(245,247,243,0.95)] backdrop-blur"
      style={{ paddingBottom: "max(0.45rem, env(safe-area-inset-bottom))" }}
    >
      <ul className="mx-auto flex max-w-3xl items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link href={item.href} className={`tab-item ${active ? "active" : ""}`}>
                <Icon size={18} strokeWidth={2} />
                <span className="text-[11px] font-semibold">{item.label.primary}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
