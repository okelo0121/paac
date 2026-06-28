import Image from "next/image";
import { Webhook, Brain, Database, Search } from "lucide-react";

/* ─── Navbar ──────────────────────────────────────────────────────────────── */
function Navbar() {
  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Image src="/img/logo.png" alt="PAAC" width={100} height={36} priority />

        {/* Center links */}
        <ul className="hidden md:flex items-center gap-8">
          {["Features", "Documentation", "Integrations", "Pricing"].map((l) => (
            <li key={l}>
              <a
                href="#"
                className="text-sm text-gray-500 hover:text-black transition-colors"
              >
                {l}
              </a>
            </li>
          ))}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-4">
          <a href="/login" className="text-sm text-gray-500 hover:text-black transition-colors">
            Log in
          </a>
          <a
            href="/login"
            className="text-sm bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition-colors"
          >
            Get Started
          </a>
        </div>
      </div>
    </nav>
  );
}

/* ─── Code Demo ───────────────────────────────────────────────────────────── */
function CodeDemo() {
  return (
    <div className="w-full max-w-3xl mx-auto rounded-xl overflow-hidden border border-gray-800 shadow-2xl">
      {/* Window chrome */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-3 flex items-center gap-2">
        <span className="w-3 h-3 rounded-full bg-red-500 opacity-80" />
        <span className="w-3 h-3 rounded-full bg-yellow-400 opacity-80" />
        <span className="w-3 h-3 rounded-full bg-green-500 opacity-80" />
        <span className="ml-3 text-xs text-gray-500 font-mono">query.ts</span>
      </div>

      {/* Code body */}
      <div className="bg-gray-950 px-6 py-6 font-mono text-sm leading-7 overflow-x-auto">
        <p>
          <span className="text-purple-400">import</span>
          <span className="text-gray-300"> {"{ PAAC }"} </span>
          <span className="text-purple-400">from</span>
          <span className="text-green-400"> &apos;@paac/node&apos;</span>
          <span className="text-gray-300">;</span>
        </p>

        <p className="mt-5">
          <span className="text-purple-400">const</span>
          <span className="text-blue-300"> paac</span>
          <span className="text-gray-300"> = </span>
          <span className="text-purple-400">new</span>
          <span className="text-yellow-300"> PAAC</span>
          <span className="text-gray-300">(</span>
          <span className="text-blue-300">process.env</span>
          <span className="text-gray-300">.</span>
          <span className="text-green-400">PAAC_API_KEY</span>
          <span className="text-gray-300">);</span>
        </p>

        <p className="mt-5 text-gray-600">{"// Query your organization's memory graph"}</p>
        <p>
          <span className="text-purple-400">const</span>
          <span className="text-blue-300"> memory</span>
          <span className="text-gray-300"> = </span>
          <span className="text-purple-400">await</span>
          <span className="text-blue-300"> paac</span>
          <span className="text-gray-300">.</span>
          <span className="text-blue-300">decisions</span>
          <span className="text-gray-300">.</span>
          <span className="text-yellow-300">query</span>
          <span className="text-gray-300">{"({"}</span>
        </p>
        <p>
          <span className="text-gray-300">{"  "}</span>
          <span className="text-blue-300">prompt</span>
          <span className="text-gray-300">: </span>
          <span className="text-green-400">&quot;Why did we migrate our auth from Firebase to Supabase?&quot;</span>
          <span className="text-gray-300">,</span>
        </p>
        <p>
          <span className="text-gray-300">{"  "}</span>
          <span className="text-blue-300">confidenceThreshold</span>
          <span className="text-gray-300">: </span>
          <span className="text-yellow-300">0.85</span>
          <span className="text-gray-300">,</span>
        </p>
        <p>
          <span className="text-gray-300">{"});"}</span>
        </p>

        <p className="mt-5">
          <span className="text-blue-300">console</span>
          <span className="text-gray-300">.</span>
          <span className="text-yellow-300">log</span>
          <span className="text-gray-300">(</span>
          <span className="text-blue-300">memory</span>
          <span className="text-gray-300">.</span>
          <span className="text-blue-300">data</span>
          <span className="text-gray-300">);</span>
        </p>
        <p className="mt-1 text-gray-600">
          {"// Output: { decision: \"Migrated auth to Supabase\", confidence: 0.96 }"}
        </p>
      </div>
    </div>
  );
}

/* ─── Workflow Pipeline ───────────────────────────────────────────────────── */
interface PipelineStep {
  icon: React.ReactNode;
  title: string;
  description: string;
  tag: string;
  side: "left" | "right";
}

const PIPELINE: PipelineStep[] = [
  {
    icon: <Webhook className="w-4 h-4" />,
    title: "1. Native Ingestion",
    description:
      "Drop in our webhooks and instantly stream unstructured data from GitHub PRs, Slack channels, and Google Calendar.",
    tag: "Webhooks",
    side: "left",
  },
  {
    icon: <Brain className="w-4 h-4" />,
    title: "2. Agentic Extraction",
    description:
      "Powered by IBM Granite. PAAC cuts through the noise of daily chat to identify core technical decisions and key contributors.",
    tag: "IBM Granite",
    side: "right",
  },
  {
    icon: <Database className="w-4 h-4" />,
    title: "3. Vector Embedding",
    description:
      "Decisions are instantly embedded into Supabase pgvector, creating a traceable, Git-native audit trail.",
    tag: "pgvector",
    side: "left",
  },
  {
    icon: <Search className="w-4 h-4" />,
    title: "4. Semantic Retrieval",
    description:
      "A single REST endpoint to search your team's rationale. Get cited answers in under 200ms.",
    tag: "Semantic REST API",
    side: "right",
  },
];

function WorkflowPipeline() {
  return (
    <div className="relative mx-auto max-w-5xl py-12">
      {/* Center string */}
      <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-gray-200 -translate-x-1/2" />

      {PIPELINE.map((step) => {
        const isLeft = step.side === "left";
        return (
          <div
            key={step.title}
            className="flex flex-col md:flex-row items-center justify-between w-full mb-10 relative"
          >
            {/* Left slot: card when left, spacer when right */}
            {isLeft ? (
              <div className="w-full md:w-[45%] bg-white border border-gray-200 rounded-lg p-6 text-left hover:border-gray-400 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-black">{step.icon}</span>
                  <span className="text-xs text-gray-500 border border-gray-200 rounded-full px-2 py-0.5">
                    {step.tag}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-black mb-1">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
              </div>
            ) : (
              <div className="hidden md:block w-[45%]" />
            )}

            {/* Node on the center line */}
            <div className="hidden md:block absolute left-1/2 w-4 h-4 bg-black border-4 border-white rounded-full -translate-x-1/2 z-10" />

            {/* Right slot: spacer when left, card when right */}
            {isLeft ? (
              <div className="hidden md:block w-[45%]" />
            ) : (
              <div className="w-full md:w-[45%] bg-white border border-gray-200 rounded-lg p-6 text-left hover:border-gray-400 transition-colors">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-black">{step.icon}</span>
                  <span className="text-xs text-gray-500 border border-gray-200 rounded-full px-2 py-0.5">
                    {step.tag}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-black mb-1">{step.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Social Proof Strip ─────────────────────────────────────────────────── */
function SocialProof() {
  const logos = ["Amana", "Kassa Creative", "Vercel", "Linear", "Supabase"];
  return (
    <div className="text-center py-16 border-b border-gray-200">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-8">
        Trusted by engineering teams at
      </p>
      <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
        {logos.map((l) => (
          <span key={l} className="text-sm font-semibold text-gray-300 tracking-tight">
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── CTA Banner ─────────────────────────────────────────────────────────── */
function CTABanner() {
  return (
    <div className="border border-gray-200 rounded-xl p-12 text-center my-16">
      <h2 className="text-3xl font-bold tracking-tight text-black mb-3">
        Start building in minutes.
      </h2>
      <p className="text-gray-500 text-sm mb-8 max-w-sm mx-auto">
        Free tier includes 1 000 extractions/month. No credit card required.
      </p>
      <div className="flex items-center justify-center gap-3">
        <a
          href="/dashboard/getting-started"
          className="text-sm bg-black text-white px-5 py-2.5 rounded-md hover:bg-gray-800 transition-colors"
        >
          Get API Key
        </a>
        <a
          href="/dashboard/getting-started"
          className="text-sm border border-gray-300 text-gray-700 px-5 py-2.5 rounded-md hover:border-gray-400 hover:text-black transition-colors"
        >
          Read the Docs →
        </a>
      </div>
    </div>
  );
}

/* ─── Use Cases ──────────────────────────────────────────────────────────── */
function UseCases() {
  const cases = [
    {
      title: "Zero-Friction Onboarding",
      body: "Provide instant historical context on every architectural choice, reducing onboarding time by weeks.",
    },
    {
      title: "Bulletproof Offboarding",
      body: "PAAC builds a continuous, autonomous handover document in the background while your senior engineers work.",
    },
    {
      title: "End Context-Switching",
      body: "Stop pinging the team for links to old PRs. Ask PAAC in plain English and get the exact commit history instantly.",
    },
  ];
  return (
    <div className="py-24 max-w-6xl mx-auto px-6">
      <h2 className="text-3xl font-bold text-center mb-12 text-black">
        Stop losing your team&apos;s context.
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {cases.map((c) => (
          <div key={c.title} className="border border-gray-200 rounded-lg p-6 hover:border-gray-400 transition-colors">
            <h3 className="text-sm font-semibold text-black mb-2">{c.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed">{c.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Footer ─────────────────────────────────────────────────────────────── */
function Footer() {
  const cols: Record<string, string[]> = {
    Product: ["Features", "Changelog", "Roadmap", "Status"],
    Developers: ["Documentation", "API Reference", "SDKs", "Examples"],
    Company: ["About", "Blog", "Careers", "Contact"],
    Legal: ["Privacy", "Terms", "Security"],
  };
  return (
    <footer className="border-t border-gray-200 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Brand col */}
          <div className="col-span-2 md:col-span-1">
            <Image src="/img/logo.png" alt="PAAC" width={96} height={34} />
            <p className="text-xs text-gray-400 mt-3 leading-relaxed">
              Organizational memory for modern engineering teams.
            </p>
          </div>
          {Object.entries(cols).map(([heading, links]) => (
            <div key={heading}>
              <p className="text-xs font-semibold text-black mb-3">{heading}</p>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-xs text-gray-400 hover:text-black transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-200 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-400">© 2025 PAAC Inc. All rights reserved.</p>
          <p className="text-xs text-gray-400">Built for the teams that build everything.</p>
        </div>
      </div>
    </footer>
  );
}

/* ─── Page ────────────────────────────────────────────────────────────────── */
export default function Page() {
  return (
    <div className="min-h-screen text-black">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 pt-32" style={{ position: "relative", zIndex: 1 }}>
        {/* ── Hero ── */}
        <section className="text-center py-20 border-b border-gray-200">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-black leading-none mb-6">
            The API for<br />
            <span className="text-black">Organizational Memory.</span>
          </h1>
          <p className="text-lg text-gray-500 max-w-xl mx-auto leading-relaxed mb-10">
            Connect your codebase and communications. PAAC autonomously extracts architectural
            decisions, builds traceable documentation, and scales your team&apos;s
            knowledge—without manual data entry.
          </p>

          {/* CTAs */}
          <div className="flex items-center justify-center gap-3 mb-16">
            <a
              href="/login"
              className="text-sm bg-black text-white px-5 py-2.5 rounded-md hover:bg-gray-800 transition-colors"
            >
              Start Building
            </a>
            <a
              href="/dashboard/getting-started"
              className="text-sm border border-gray-300 text-gray-700 px-5 py-2.5 rounded-md hover:border-gray-400 hover:text-black transition-colors"
            >
              Read the Docs →
            </a>
          </div>

          <CodeDemo />
        </section>

        {/* ── Social Proof ── */}
        <SocialProof />

        {/* ── Workflow Pipeline ── */}
        <section className="py-20">
          <div className="text-center mb-12">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
              How it works
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-black">
              From raw noise to structured memory.
            </h2>
            <p className="text-gray-500 text-sm mt-3 max-w-md mx-auto leading-relaxed">
              PAAC&apos;s four-stage pipeline ingests, understands, stores, and serves your
              team&apos;s decisions — automatically.
            </p>
          </div>
          <WorkflowPipeline />
        </section>

        {/* ── Use Cases ── */}
        <UseCases />

        {/* ── CTA Banner ── */}
        <CTABanner />
      </main>

      <Footer />
    </div>
  );
}
