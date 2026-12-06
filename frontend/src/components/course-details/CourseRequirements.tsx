import { ListFilter, Users } from "lucide-react";

type CourseRequirementsProps = {
  requirements: string[];
  targetAudience: string[];
  description: string[];
};

export function CourseRequirements({
  requirements,
  targetAudience,
  description,
}: CourseRequirementsProps) {
  const hasDescription = description.length > 0;
  const hasRequirements = requirements.length > 0;
  const hasTargetAudience = targetAudience.length > 0;

  if (!hasDescription && !hasRequirements && !hasTargetAudience) {
    return null;
  }

  return (
    <section id="requirements" className="scroll-mt-28 space-y-8">
      {/* Overview Description narrative */}
      {hasDescription && (
        <div id="overview" className="scroll-mt-28 space-y-4">
          <h2 className="text-xl font-extrabold tracking-tight text-brand-950 sm:text-2xl">
            Course overview
          </h2>
          <div className="space-y-3 text-xs leading-relaxed text-slate-600 sm:text-sm sm:leading-7">
            {description.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      )}

      {/* Prerequisites & Requirements */}
      {hasRequirements && (
        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-[0_4px_24px_rgba(20,20,54,.03)]">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-xl bg-sky-100 text-sky-700">
              <ListFilter size={16} />
            </span>
            <h3 className="text-lg font-extrabold text-brand-950 sm:text-xl">
              Prerequisites &amp; Requirements
            </h3>
          </div>

          <ul className="mt-5 space-y-3">
            {requirements.map((req, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs text-slate-600 sm:text-sm">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-violet-600" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Target Audience */}
      {hasTargetAudience && (
        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-[0_4px_24px_rgba(20,20,54,.03)]">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-xl bg-violet-100 text-violet-700">
              <Users size={16} />
            </span>
            <h3 className="text-lg font-extrabold text-brand-950 sm:text-xl">
              Who This Course Is For
            </h3>
          </div>

          <ul className="mt-5 space-y-3">
            {targetAudience.map((target, idx) => (
              <li key={idx} className="flex items-start gap-3 text-xs text-slate-600 sm:text-sm">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>{target}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
