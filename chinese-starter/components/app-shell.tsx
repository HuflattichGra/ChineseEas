"use client";

import { ReactNode, useEffect } from "react";
import { NavBar } from "@/components/nav-bar";
import { useAppStore } from "@/store/app-store";

interface AppShellProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AppShell({ title, subtitle, children }: AppShellProps) {
  const initApp = useAppStore((state) => state.initApp);

  useEffect(() => {
    initApp();
  }, [initApp]);

  return (
    <div className="min-h-screen bg-[var(--bg-soft)] pb-20">
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-4 sm:px-6">
        <header className="surface-card fade-slide-in p-4">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">{title}</h1>
          {subtitle ? <p className="mt-1 text-sm text-[var(--muted)]">{subtitle}</p> : null}
        </header>
        {children}
      </main>
      <NavBar />
    </div>
  );
}

