"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

const MOCK_API_KEY = "paac_live_8f72a3b1c9d4e5f6a7b8c9d0e1f2a3b4";

const CURL_SNIPPET = `curl -X POST https://api.paac.dev/v1/decisions/query \\
  -H "Authorization: Bearer $PAAC_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Why did we migrate to Supabase?",
    "confidenceThreshold": 0.85
  }'`;

const SDK_SNIPPET = `import { PAAC } from '@paac/node';

const paac = new PAAC(process.env.PAAC_API_KEY);

const result = await paac.decisions.query({
  prompt: "Why did we migrate to Supabase?",
  confidenceThreshold: 0.85,
});

console.log(result.data);`;

const STEPS = [
  "Go to your GitHub Repository \u2192 Settings \u2192 Webhooks.",
  'Click "Add webhook" and set the Payload URL to https://api.paac.dev/webhooks/github.',
  "Set Content type to application/json.",
  "Paste your API key above into the Secret field.",
  'Under "Which events\u2026", select Just the pull request event.',
  "Click Add webhook. PAAC will begin extracting decisions from merged PRs immediately.",
];

export default function GettingStartedPage() {
  const [copied, setCopied] = useState(false);
  const [activeSnippet, setActiveSnippet] = useState<"curl" | "sdk">("sdk");

  function copyKey() {
    navigator.clipboard.writeText(MOCK_API_KEY);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-8">
      {/* Page header */}
      <h1 className="text-xl font-semibold text-black tracking-tight mb-1">
        Getting Started
      </h1>
      <p className="text-sm text-gray-400 mb-10">
        Connect your first integration and start capturing decisions in minutes.
      </p>

      {/* ── Section 1: API Key ── */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold text-black mb-1">Your API Key</h2>
        <p className="text-xs text-gray-400 mb-4">
          Use this key to authenticate requests and configure your webhooks. Keep it secret.
        </p>
        <div className="flex items-center gap-0 border border-gray-200 rounded-lg overflow-hidden">
          <code className="flex-1 px-4 py-3 text-sm font-mono text-gray-700 bg-gray-50 truncate">
            {MOCK_API_KEY}
          </code>
          <button
            onClick={copyKey}
            className="flex items-center gap-1.5 px-4 py-3 text-sm font-medium border-l border-gray-200 text-gray-600 hover:bg-gray-100 hover:text-black transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-600" />
                <span className="text-green-600">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </section>

      {/* ── Section 2: Webhook Setup ── */}
      <section className="mb-10">
        <h2 className="text-sm font-semibold text-black mb-1">Webhook Setup</h2>
        <p className="text-xs text-gray-400 mb-6">
          Follow these steps to connect your GitHub repository to PAAC.
        </p>
        <ol className="flex flex-col gap-4">
          {STEPS.map((step, i) => (
            <li key={i} className="flex gap-4">
              {/* Step number */}
              <span className="flex-shrink-0 w-6 h-6 rounded-full border border-gray-200 bg-white flex items-center justify-center text-xs font-semibold text-gray-500">
                {i + 1}
              </span>
              <p className="text-sm text-gray-600 leading-relaxed pt-0.5">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Section 3: Code Snippet ── */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-gray-400" />
            <h2 className="text-sm font-semibold text-black">Query the API</h2>
          </div>
          {/* Tab switcher */}
          <div className="flex items-center border border-gray-200 rounded-md overflow-hidden">
            {(["sdk", "curl"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveSnippet(tab)}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeSnippet === tab
                    ? "bg-black text-white"
                    : "text-gray-500 hover:text-black hover:bg-gray-50"
                }`}
              >
                {tab === "sdk" ? "Node SDK" : "cURL"}
              </button>
            ))}
          </div>
        </div>

        {/* Code block */}
        <div className="rounded-lg overflow-hidden border border-gray-800">
          {/* Chrome bar */}
          <div className="bg-gray-900 border-b border-gray-800 px-4 py-2.5 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 opacity-70" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 opacity-70" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 opacity-70" />
            <span className="ml-3 text-xs text-gray-500 font-mono">
              {activeSnippet === "sdk" ? "query.ts" : "terminal"}
            </span>
          </div>
          <pre className="bg-gray-950 px-6 py-5 text-sm font-mono text-gray-300 leading-7 overflow-x-auto whitespace-pre">
            {activeSnippet === "sdk" ? SDK_SNIPPET : CURL_SNIPPET}
          </pre>
        </div>
      </section>
    </div>
  );
}
