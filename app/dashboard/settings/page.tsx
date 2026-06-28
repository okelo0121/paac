"use client";

import { useState } from "react";
import { Settings, Save, Check } from "lucide-react";

export default function SettingsPage() {
  const [threshold, setThreshold] = useState(85);
  const [integrations, setIntegrations] = useState({
    github: true,
    slack: false,
    gcal: false,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaving(true);
    setSaved(false);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 1000);
  }

  return (
    <div className="max-w-3xl mx-auto px-8 py-8">
      {/* Page header */}
      <div className="flex items-center gap-2 mb-1">
        <Settings className="w-5 h-5 text-gray-500" />
        <h1 className="text-xl font-semibold text-black tracking-tight">Settings</h1>
      </div>
      <p className="text-sm text-gray-400 mb-10">
        Adjust threshold values, toggle external integrations, and update organization preferences.
      </p>

      {/* Main Form container */}
      <div className="flex flex-col gap-6 bg-white border border-gray-200 rounded-xl p-6 mb-8">
        
        {/* Section: Integrations */}
        <div>
          <h2 className="text-sm font-semibold text-black mb-1">Active Integrations</h2>
          <p className="text-xs text-gray-400 mb-4">
            Toggle which external sources feed raw unstructured data into PAAC.
          </p>

          <div className="flex flex-col gap-3">
            {[
              { id: "github", label: "GitHub Webhook Integration", desc: "Listens for pull request merges and comment commits" },
              { id: "slack", label: "Slack App Ingestion", desc: "Streams unstructured text from monitored channels" },
              { id: "gcal", label: "Google Calendar Event Sync", desc: "Ingests structural decisions from calendar invites and logs" },
            ].map((source) => (
              <div key={source.id} className="flex items-start justify-between border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                <div className="flex-1 pr-4">
                  <label className="text-xs font-semibold text-gray-800" htmlFor={source.id}>
                    {source.label}
                  </label>
                  <p className="text-[11px] text-gray-400 mt-0.5">{source.desc}</p>
                </div>
                <input
                  type="checkbox"
                  id={source.id}
                  checked={integrations[source.id as keyof typeof integrations]}
                  onChange={(e) =>
                    setIntegrations((prev) => ({
                      ...prev,
                      [source.id]: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black accent-black cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Section: Confidence Threshold */}
        <div>
          <h2 className="text-sm font-semibold text-black mb-1">AI Confidence Threshold</h2>
          <p className="text-xs text-gray-400 mb-4">
            Filter decisions extracted by IBM Granite. Lowering threshold captures more details but increases noise.
          </p>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="50"
              max="95"
              step="5"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
            />
            <span className="text-sm font-mono font-semibold text-gray-700 bg-gray-50 border border-gray-200 rounded-md px-2 py-1 flex-shrink-0">
              {threshold}%
            </span>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Action buttons */}
        <div className="flex items-center justify-end gap-2 pt-2">
          {saved && (
            <span className="text-xs text-green-600 flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Settings saved
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-black text-white rounded-lg hover:bg-gray-800 transition disabled:opacity-50"
          >
            {saving ? (
              <span className="animate-pulse">Saving...</span>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
