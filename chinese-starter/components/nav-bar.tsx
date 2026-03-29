"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Today" },
  { href: "/vocabulary", label: "Vocabulary" },
  { href: "/favorites", label: "Favorites" },
  { href: "/review", label: "Review" },
  { href: "/profile", label: "Profile" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#cfdcd3] bg-[#f5f8f4]/95 backdrop-blur">
      <ul className="mx-auto flex max-w-3xl items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "chip-active shadow-sm"
                    : "text-[#5f7268] hover:bg-[#e9f0eb] hover:text-[#2d483b]"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

