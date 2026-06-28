"use client";

import { useState } from "react";
import { Check, Copy, KeyRound, RotateCw } from "lucide-react";

export default function APIKeysPage() {
  const [apiKey, setApiKey] = useState("paac_live_8f72a3b1c9d4e5f6a7b8c9d0e1f2a3b4");
  const [copied, setCopied] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  function copyKey() {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleRegenerate() {
    setRegenerating(true);
    setTimeout(() => {
      const chars = "0123456789abcdef";
      let newKey = "paac_live_";
      for (let i = 0; i < 32; i++) {
        newKey += chars[Math.floor(Math.random() * 16)];
      }
      setApiKey(newKey);
      setRegenerating(false);
    }, 800);
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-8">
      {/* Page header */}
      <div className="flex items-center gap-2 mb-1">
        <KeyRound className="w-5 h-5 text-gray-500" />
        <h1 className="text-xl font-semibold text-black tracking-tight">API Keys</h1>
      </div>
      <p className="text-sm text-gray-400 mb-10">
        Manage API credentials for authenticating webhook events and client requests.
      </p>

      {/* API Key Box */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8 flex flex-col gap-6">
        <div>
          <h2 className="text-sm font-semibold text-black mb-1">Live API Key</h2>
          <p className="text-xs text-gray-400">
            Use this key to authenticate ingestion webhooks and query the decisions database.
          </p>
        </div>

        {/* Input box + controls */}
        <div className="flex flex-col sm:flex-row items-stretch gap-2">
          <div className="flex-1 flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
            <code className="px-4 py-3 text-sm font-mono text-gray-700 truncate select-all">
              {apiKey}
            </code>
          </div>

          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={copyKey}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-black transition"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-600" />
                  <span className="text-green-600 font-semibold">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </>
              )}
            </button>

            <button
              onClick={handleRegenerate}
              disabled={regenerating}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-medium border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-black transition disabled:opacity-50"
            >
              <RotateCw className={`w-3.5 h-3.5 ${regenerating ? "animate-spin" : ""}`} />
              Regenerate
            </button>
          </div>
        </div>

        <div className="border-t border-gray-100 pt-4 flex items-center justify-between text-xs text-gray-400">
          <span>Created on Oct 24, 2025</span>
          <span>Status: <strong className="text-green-600 font-semibold">Active</strong></span>
        </div>
      </div>

      {/* API Usage Information */}
      <div className="border border-gray-200 rounded-xl p-6 bg-gray-50/50">
        <h3 className="text-sm font-semibold text-black mb-2">Usage Policies</h3>
        <ul className="text-xs text-gray-500 flex flex-col gap-2 list-disc pl-4 leading-relaxed">
          <li>Never check API keys into public code repositories. Use environment variables (e.g. <code>PAAC_API_KEY</code>).</li>
          <li>For security reasons, once regenerated, any hook using the old API key will fail authentication instantly.</li>
          <li>Rate limits are set to 100 requests per minute per key on the free tier.</li>
        </ul>
      </div>
    </div>
  );
}
