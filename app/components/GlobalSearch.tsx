"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

export default function GlobalSearch() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("search") || "");
  const [isPending, startTransition] = useTransition();

  // Sync local query input with search param changes
  useEffect(() => {
    setQuery(searchParams.get("search") || "");
  }, [searchParams]);

  function handleSearch(val: string) {
    setQuery(val);

    const params = new URLSearchParams(searchParams.toString());
    if (val) {
      params.set("search", val);
    } else {
      params.delete("search");
    }

    startTransition(() => {
      router.push(`/dashboard?${params.toString()}`);
    });
  }

  return (
    <div className="relative flex items-center w-full border border-gray-200 rounded-lg px-4 py-2.5 bg-white focus-within:border-gray-400 transition-colors">
      <Search size={15} className={`text-gray-400 mr-3 flex-shrink-0 ${isPending ? "animate-pulse" : ""}`} />
      <input
        type="text"
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search for decisions, PRs, or team rationale..."
        className="flex-1 bg-transparent outline-none text-sm text-black placeholder:text-gray-400 min-w-0"
      />
      <kbd className="hidden sm:flex items-center gap-1 text-gray-400 text-xs border border-gray-200 rounded px-1.5 py-0.5 font-sans ml-3 flex-shrink-0">
        /
      </kbd>
    </div>
  );
}
