import { useState } from "react";
import {
  Mail,
  MailOpen,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock,
  Star,
} from "lucide-react";
import type { Email } from "@/types";

interface EmailCardProps {
  email: Email;
  onRead?: () => void;
  onIdentifyRisk?: () => void;
  riskIdentified?: boolean;
  compact?: boolean;
}

export default function EmailCard({
  email,
  onRead,
  onIdentifyRisk,
  riskIdentified = false,
  compact = false,
}: EmailCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [displayedContent, setDisplayedContent] = useState("");

  const toggleExpand = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !email.isRead) {
      onRead?.();
      if (email.content.length > 100) {
        let i = 0;
        const interval = setInterval(() => {
          i += 8;
          setDisplayedContent(email.content.slice(0, i));
          if (i >= email.content.length) {
            clearInterval(interval);
            setDisplayedContent(email.content);
          }
        }, 15);
      } else {
        setDisplayedContent(email.content);
      }
    } else if (next) {
      setDisplayedContent(email.content);
    }
  };

  return (
    <div
      className={`card p-4 transition-all duration-300 animate-slide-up ${
        expanded ? "ring-2 ring-accent-300 border-accent-300" : ""
      } ${!email.isRead && !expanded ? "border-l-4 border-l-accent-500" : ""}`}
    >
      <div
        onClick={toggleExpand}
        className="flex items-start gap-3 cursor-pointer"
      >
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
            email.isRead || expanded
              ? "bg-primary-100 text-primary-500"
              : "bg-accent-100 text-accent-600"
          }`}
        >
          {email.isRead || expanded ? (
            <MailOpen className="w-5 h-5" />
          ) : (
            <Mail className="w-5 h-5" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-semibold text-primary-800 truncate">
                {email.from}
              </span>
              <span className="text-xs text-primary-500 truncate">
                {email.fromRole}
              </span>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {email.isImportant && (
                <Star className="w-4 h-4 fill-accent-400 text-accent-400" />
              )}
              <div className="flex items-center gap-1 text-xs text-primary-400">
                <Clock className="w-3 h-3" />
                <span>{email.readingTime}s</span>
              </div>
              {expanded ? (
                <ChevronUp className="w-4 h-4 text-primary-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-primary-400" />
              )}
            </div>
          </div>

          <h4
            className={`font-medium mb-1 ${
              email.isRead || expanded
                ? "text-primary-700"
                : "text-primary-900"
            }`}
          >
            {email.subject}
          </h4>

          <p className="text-sm text-primary-500 line-clamp-2">
            {expanded ? "" : email.preview}
          </p>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 ml-13 pl-13 border-l-2 border-primary-100 ml-[52px]">
          <div className="pl-4">
            <div className="p-4 bg-primary-50/50 rounded-lg border border-primary-100 text-primary-700 leading-relaxed text-sm whitespace-pre-wrap min-h-[80px]">
              {displayedContent || "阅读中..."}
              {displayedContent.length < email.content.length && (
                <span className="inline-block w-1.5 h-4 bg-accent-500 ml-0.5 animate-pulse align-middle" />
              )}
            </div>

            {email.containsRisk && onIdentifyRisk && displayedContent.length >= email.content.length && (
              <div className="mt-4 p-4 rounded-lg border-2 border-dashed border-danger/30 bg-danger/5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-danger">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm font-medium">
                      这封邮件中提到了风险事项，请标记！
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onIdentifyRisk();
                    }}
                    disabled={riskIdentified}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      riskIdentified
                        ? "bg-success text-white cursor-default"
                        : "bg-danger text-white hover:bg-danger/80"
                    }`}
                  >
                    {riskIdentified ? "✓ 已识别" : "识别风险"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
