"use client";

import { ReactNode, useEffect } from "react";
import { NavBar } from "@/components/nav-bar";
import { useAppStore } from "@/store/app-store";

interface AppShellProps {
  title: string;
  subtitle?: string;
  subtitleSecondary?: string;
  children: ReactNode;
  variant?: "default" | "light-header";
}

export function AppShell({ title, subtitle, subtitleSecondary, children, variant = "default" }: AppShellProps) {
  const initApp = useAppStore((state) => state.initApp);

  useEffect(() => {
    initApp();
  }, [initApp]);

  return (
    <div className="min-h-screen pb-24">
      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-4 sm:px-6">
        <header className={`${variant === "light-header" ? "header-light" : "surface-card"} fade-slide-in p-4`}>
          <p className="copy-primary text-lg font-semibold tracking-tight">{title}</p>
          {subtitle ? <p className="copy-primary mt-1 text-sm">{subtitle}</p> : null}
          {subtitleSecondary ? <p className="copy-secondary mt-1">{subtitleSecondary}</p> : null}
        </header>
        {children}
      </main>
      <NavBar />
    </div>
  );
}
