"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitBranch, MessageSquare, CalendarDays, Rss, Rocket, KeyRound, Settings, LucideIcon } from "lucide-react";

interface Integration {
  name: string;
  icon: LucideIcon;
}

const INTEGRATIONS: Integration[] = [
  { name: "GitHub", icon: GitBranch },
  { name: "Slack", icon: MessageSquare },
  { name: "Google Calendar", icon: CalendarDays },
];

const NAV = [
  { label: "Feed",              href: "/dashboard",                  icon: Rss },
  { label: "Getting Started",   href: "/dashboard/getting-started",  icon: Rocket },
  { label: "API Keys",          href: "/dashboard/api-keys",         icon: KeyRound },
  { label: "Settings",          href: "/dashboard/settings",         icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col h-screen w-64 bg-white border-r border-gray-200 px-4 py-6 flex-shrink-0 sticky top-0">
      {/* Logo block */}
      <Link href="/dashboard" className="mb-8 block px-3">
        <Image src="/img/logo.png" alt="PAAC" width={96} height={34} priority />
        <p className="text-[10px] text-gray-400 mt-0.5 tracking-wider uppercase font-semibold">Knowledge Dashboard</p>
      </Link>

      {/* Navigation section */}
      <nav className="flex flex-col gap-0.5 flex-1">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-2 px-3">
          Navigation
        </p>
        {NAV.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <Link
              key={label}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                isActive
                  ? "bg-black text-white"
                  : "text-gray-600 hover:bg-gray-100 hover:text-black"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-gray-400"}`} />
              {label}
            </Link>
          );
        })}

        {/* Integrations section */}
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mt-8 mb-2 px-3">
          Integrations
        </p>

        {INTEGRATIONS.map(({ name, icon: Icon }) => (
          <div
            key={name}
            className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-gray-50 cursor-pointer"
          >
            {/* Left: icon + label */}
            <div className="flex items-center gap-3">
              <Icon className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">{name}</span>
            </div>

            {/* Right: pulsing green dot */}
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-6 border-t border-gray-100 px-3">
        <p className="text-xs text-gray-400">Last Extracted</p>
        <p className="text-xs font-semibold text-gray-700 mt-0.5">5 mins ago</p>
      </div>
    </aside>
  );
}
