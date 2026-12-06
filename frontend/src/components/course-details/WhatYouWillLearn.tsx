import { Check, Sparkles } from "lucide-react";

type WhatYouWillLearnProps = {
  outcomes: string[];
};

export function WhatYouWillLearn({ outcomes }: WhatYouWillLearnProps) {
  return (
    <section id="learn" className="scroll-mt-28">
      <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-[0_4px_24px_rgba(20,20,54,.03)]">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-xl bg-violet-100 text-violet-700">
            <Sparkles size={16} />
          </span>
          <h2 className="text-xl font-extrabold tracking-tight text-brand-950 sm:text-2xl">
            What you'll learn
          </h2>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {outcomes.map((outcome, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                <Check size={13} strokeWidth={3} />
              </span>
              <p className="text-xs font-semibold leading-relaxed text-slate-700 sm:text-sm">
                {outcome}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
