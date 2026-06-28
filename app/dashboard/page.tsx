import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import DecisionCard, { Decision } from "@/app/components/DecisionCard";

const MOCK_DECISIONS: Decision[] = [
  {
    id: "1",
    source: "github",
    timestamp: "2 days ago",
    title: "Migrated database to Supabase",
    rationale:
      "The team evaluated Firebase, PlanetScale, and Supabase. Supabase was chosen for its Postgres compatibility, row-level security, and generous free tier — eliminating vendor lock-in while keeping a familiar SQL interface.",
    actors: ["@okelo_u", "@dev_santos", "@priya"],
    confidence: 95,
  },
  {
    id: "2",
    source: "slack",
    timestamp: "5 days ago",
    title: "Dropped Redux in favour of Zustand",
    rationale:
      "Redux boilerplate was slowing down feature velocity. Zustand provides the same predictable state model with a fraction of the setup cost and no need for actions, reducers, or middleware configuration for our use cases.",
    actors: ["@marcus", "@sophie"],
    confidence: 88,
  },
  {
    id: "3",
    source: "gcal",
    timestamp: "1 week ago",
    title: "Weekly architecture review moved to Fridays",
    rationale:
      "Mid-week interruptions were fragmenting deep-work blocks. Moving the review to Friday afternoons aligns with natural end-of-week reflection and keeps Monday–Thursday clear for focused engineering work.",
    actors: ["@okelo_u", "@dev_santos", "@leo", "@priya"],
    confidence: 72,
  },
];

function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "yesterday";
  return `${diffDays} days ago`;
}

interface PageProps {
  searchParams: Promise<{ search?: string; source?: string }>;
}

export default async function DashboardFeedPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const currentSearch = params.search || "";
  const activeSource = params.source || "all";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  let decisions: Decision[] = [];
  let isMock = false;
  let missingTable = false;

  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    try {
      const { data, error } = await supabase
        .from("decision_traces")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Supabase Error:", error.message);
        if (error.code === "PGRST205") {
          missingTable = true;
        }
        decisions = MOCK_DECISIONS;
        isMock = true;
      } else if (data) {
        decisions = data.map((d: any) => ({
          id: String(d.id),
          source: d.source,
          timestamp: timeAgo(d.created_at),
          title: d.title,
          rationale: d.rationale || "",
          actors: d.actors || [],
          confidence: d.confidence <= 1 ? Math.round(d.confidence * 100) : Math.round(d.confidence),
        }));
      }
    } catch (e) {
      console.error("Database connection failed:", e);
      decisions = MOCK_DECISIONS;
      isMock = true;
    }
  } else {
    decisions = MOCK_DECISIONS;
    isMock = true;
  }

  // Filter decisions locally
  let filtered = decisions;

  if (activeSource !== "all") {
    filtered = filtered.filter((d) => d.source === activeSource);
  }

  if (currentSearch) {
    const query = currentSearch.toLowerCase();
    filtered = filtered.filter(
      (d) =>
        d.title.toLowerCase().includes(query) ||
        d.rationale.toLowerCase().includes(query) ||
        d.actors.some((actor) => actor.toLowerCase().includes(query))
    );
  }

  const filterOptions = [
    { label: "All Sources", value: "all" },
    { label: "GitHub", value: "github" },
    { label: "Slack", value: "slack" },
    { label: "Google Calendar", value: "gcal" },
  ];

  function getFilterHref(value: string) {
    const queryParams = new URLSearchParams();
    if (currentSearch) queryParams.set("search", currentSearch);
    if (value !== "all") queryParams.set("source", value);
    const qs = queryParams.toString();
    return `/dashboard${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="max-w-4xl mx-auto px-8 py-8">
      {/* Table Missing Warning */}
      {missingTable && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
          <p className="font-semibold mb-1">Database table is not initialized</p>
          <p className="text-xs text-yellow-700 leading-relaxed">
            The table <code>decision_traces</code> was not found in Supabase. Running using temporary mock data.
            Please copy and execute the SQL statements in the file <code>schema.sql</code> inside your Supabase SQL Editor.
          </p>
        </div>
      )}

      {isMock && !missingTable && (
        <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600">
          <p className="font-semibold mb-0.5">Running in local developer mock mode</p>
          <p className="text-xs text-gray-500 leading-relaxed">
            Database credentials are not configured or the connection timed out. Showing static decision data.
          </p>
        </div>
      )}

      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-semibold text-black tracking-tight">
            Organizational Memory Feed
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            All extracted decisions, traceable to their source.
          </p>
        </div>
        {/* Active badge */}
        <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-black text-white px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block animate-pulse" />
          {isMock ? "Using Mock Data" : `${decisions.length} active extractions`}
        </span>
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2 mb-6">
        {filterOptions.map((opt) => {
          const isActive = activeSource === opt.value;
          return (
            <Link
              key={opt.value}
              href={getFilterHref(opt.value)}
              className={`text-xs px-3 py-1.5 rounded-md border transition-colors ${
                isActive
                  ? "bg-black text-white border-black"
                  : "border-gray-200 text-gray-500 hover:border-gray-400 hover:text-black"
              }`}
            >
              {opt.label}
            </Link>
          );
        })}
      </div>

      {/* Decision cards */}
      <div className="flex flex-col gap-4">
        {filtered.length > 0 ? (
          filtered.map((decision) => (
            <DecisionCard key={decision.id} decision={decision} />
          ))
        ) : (
          <div className="text-center py-16 border border-dashed border-gray-200 rounded-xl bg-white">
            <p className="text-sm text-gray-400">No decisions match your search or filter criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
