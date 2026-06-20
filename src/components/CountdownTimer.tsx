import { useEffect, useState } from "react";
import { Clock, AlertTriangle } from "lucide-react";

interface CountdownTimerProps {
  initialSeconds: number;
  onComplete?: () => void;
  onTick?: (remaining: number) => void;
  autoStart?: boolean;
  showProgress?: boolean;
}

export default function CountdownTimer({
  initialSeconds,
  onComplete,
  onTick,
  autoStart = true,
  showProgress = true,
}: CountdownTimerProps) {
  const [remaining, setRemaining] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(autoStart);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1;
        onTick?.(next);
        if (next <= 0) {
          clearInterval(interval);
          onComplete?.();
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, onComplete, onTick]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const progress = (remaining / initialSeconds) * 100;
  const isUrgent = remaining <= 30;

  const format = (n: number) => String(n).padStart(2, "0");

  return (
    <div
      className={`inline-flex items-center gap-3 px-4 py-2.5 rounded-xl border ${
        isUrgent
          ? "bg-danger/10 border-danger/30 animate-pulse"
          : "bg-primary-50 border-primary-200"
      } transition-colors duration-300`}
    >
      {isUrgent ? (
        <AlertTriangle className="w-5 h-5 text-danger" />
      ) : (
        <Clock
          className={`w-5 h-5 ${isUrgent ? "text-danger" : "text-primary-600"}`}
        />
      )}
      <div className="flex flex-col">
        <div
          className={`text-2xl font-bold font-mono tracking-wider ${
            isUrgent ? "text-danger" : "text-primary-800"
          }`}
        >
          {format(minutes)}:{format(seconds)}
        </div>
        {showProgress && (
          <div className="w-full h-1 bg-primary-200 rounded-full mt-1 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                isUrgent ? "bg-danger" : "bg-accent-500"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
      <button
        onClick={() => setIsRunning(!isRunning)}
        className="text-xs px-2 py-1 rounded bg-white/80 border border-primary-200 text-primary-600 hover:bg-white transition-colors"
      >
        {isRunning ? "暂停" : "继续"}
      </button>
    </div>
  );
}
