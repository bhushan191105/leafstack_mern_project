import { Zap } from "lucide-react";

const RateLimitedUI = () => {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
      <div className="relative overflow-hidden rounded-2xl border border-rose-500/30 bg-gradient-to-r from-rose-950/60 via-surface to-amber-950/40 p-6 shadow-card backdrop-blur-sm">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/15 text-amber-300">
            <Zap className="size-7" />
          </div>

          <div className="flex-1 text-left">
            <h3 className="text-lg font-bold text-white">
              Rate Limit Reached
            </h3>
            <p className="mt-1 text-sm text-slate-300">
              You&apos;ve sent too many requests in a short window. Please wait
              a few seconds before trying again.
            </p>
            <p className="mt-1.5 text-xs font-medium text-amber-300/80">
              This protects the API and resets automatically.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RateLimitedUI;
