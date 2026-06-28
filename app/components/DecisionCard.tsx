import { GitBranch, MessageSquare, CalendarDays, LucideIcon } from "lucide-react";

export interface Decision {
  id: string;
  source: "github" | "slack" | "gcal";
  timestamp: string;
  title: string;
  rationale: string;
  actors: string[];
  confidence: number;
}

interface SourceConfig {
  icon: LucideIcon;
  label: string;
}

const sourceConfig: Record<Decision["source"], SourceConfig> = {
  github: { icon: GitBranch, label: "GitHub" },
  slack: { icon: MessageSquare, label: "Slack" },
  gcal: { icon: CalendarDays, label: "Google Calendar" },
};

function confidenceColor(score: number): string {
  if (score >= 90) return "bg-green-50 text-green-700 border border-green-200";
  if (score >= 70) return "bg-yellow-50 text-yellow-700 border border-yellow-200";
  return "bg-red-50 text-red-700 border border-red-200";
}

interface DecisionCardProps {
  decision: Decision;
}

export default function DecisionCard({ decision }: DecisionCardProps) {
  const { icon: Icon, label } = sourceConfig[decision.source];

  return (
    <article className="bg-white border border-gray-200 rounded-lg p-5 flex flex-col gap-3 hover:border-gray-300 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-500 text-xs rounded-md px-2 py-1">
          <Icon className="w-3.5 h-3.5" />
          {label}
        </span>
        <span className="text-xs text-gray-400">{decision.timestamp}</span>
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold text-black leading-snug">
        {decision.title}
      </h3>

      {/* Rationale */}
      <p className="text-sm text-gray-500 leading-relaxed">{decision.rationale}</p>

      {/* Actors */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-gray-400 mr-1">Actors</span>
        {decision.actors.map((actor) => (
          <span
            key={actor}
            className="text-xs bg-gray-100 text-gray-600 rounded-full px-2.5 py-1 font-medium"
          >
            {actor}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-100">
        <span className="text-xs text-gray-400">AI Analysis</span>
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-md ${confidenceColor(decision.confidence)}`}
        >
          {decision.confidence}% Confidence
        </span>
      </div>
    </article>
  );
}
