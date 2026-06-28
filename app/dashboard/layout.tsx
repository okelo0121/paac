import { Suspense } from "react";
import GlobalSearch from "@/app/components/GlobalSearch";
import Sidebar from "@/app/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Centralized sidebar navigation */}
      <Sidebar />

      {/* Right column */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Sticky top bar */}
        <header className="flex-shrink-0 bg-white border-b border-gray-200 px-8 py-3">
          <Suspense fallback={<div className="h-10 bg-gray-100 rounded-lg animate-pulse w-full" />}>
            <GlobalSearch />
          </Suspense>
        </header>

        {/* Scrollable page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
