import { Sparkles } from "lucide-react";
import { Link } from "react-router";
import { BookOpenCheck } from "lucide-react";

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5" aria-label="Ascend home">
     <span className="grid size-9 place-items-center rounded-xl bg-violet-600 text-white shadow-[0_8px_24px_rgba(105,68,245,.3)]">
  <BookOpenCheck size={19} strokeWidth={2.2} />
</span>
      <span
        className={`text-xl font-extrabold tracking-[-.04em] ${light ? "text-white" : "text-brand-900"}`}
      >
        LMS<span className="text-violet-500">.</span>
      </span>
    </Link>
  );
}
