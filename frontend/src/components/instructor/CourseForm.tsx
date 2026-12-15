import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { CreateCoursePayload, UpdateCoursePayload } from "@/services/coursesService";

export interface CourseFormValues {
  title: string;
  description: string;
  price: string;
  prerequisites: string[];
  targetAudience: string[];
}

export const emptyCourseForm: CourseFormValues = {
  title: "",
  description: "",
  price: "",
  prerequisites: [],
  targetAudience: [],
};

const fieldClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10";

function normalizeStringList(items?: string[] | null): string[] {
  if (!Array.isArray(items)) return [];
  return items.map((item) => item.trim()).filter((item) => item.length > 0);
}

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((val, idx) => val === b[idx]);
}

export function courseToFormValues(course: {
  title: string;
  description?: string | null;
  price: string | number;
  prerequisites?: string[] | null;
  targetAudience?: string[] | null;
}): CourseFormValues {
  const price = Number(course.price);
  return {
    title: course.title ?? "",
    description: course.description ?? "",
    price: Number.isFinite(price) ? price.toFixed(2) : "",
    prerequisites: Array.isArray(course.prerequisites) ? [...course.prerequisites] : [],
    targetAudience: Array.isArray(course.targetAudience) ? [...course.targetAudience] : [],
  };
}

export function validateCourseForm(values: CourseFormValues): string | null {
  const title = values.title.trim();
  if (title.length < 3) return "Title must be at least 3 characters.";

  const priceText = values.price.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(priceText)) {
    return "Enter a price of 0 or more, with at most 2 decimal places.";
  }

  const price = Number(priceText);
  if (!Number.isFinite(price) || price < 0) {
    return "Enter a price of 0 or more, with at most 2 decimal places.";
  }

  return null;
}

export function toCoursePayload(
  values: CourseFormValues,
  mode: "create",
): CreateCoursePayload;
export function toCoursePayload(
  values: CourseFormValues,
  mode: "update",
  initialValues?: CourseFormValues,
): UpdateCoursePayload;
export function toCoursePayload(
  values: CourseFormValues,
  mode: "create" | "update",
  initialValues?: CourseFormValues,
): CreateCoursePayload | UpdateCoursePayload {
  const prerequisites = normalizeStringList(values.prerequisites);
  const targetAudience = normalizeStringList(values.targetAudience);

  if (mode === "create") {
    const payload: CreateCoursePayload = {
      title: values.title.trim(),
      price: Number(values.price.trim()),
      prerequisites,
      targetAudience,
    };

    const description = values.description.trim();
    if (description) {
      payload.description = description;
    }

    return payload;
  }

  const payload: UpdateCoursePayload = {
    title: values.title.trim(),
    description: values.description.trim(),
    price: Number(values.price.trim()),
    
  };

  if (
    !initialValues ||
    !arraysEqual(prerequisites, normalizeStringList(initialValues.prerequisites))
  ) {
    payload.prerequisites = prerequisites;
  }

  if (
    !initialValues ||
    !arraysEqual(targetAudience, normalizeStringList(initialValues.targetAudience))
  ) {
    payload.targetAudience = targetAudience;
  }

  return payload;
}

interface StringListFieldProps {
  id: string;
  label: string;
  helperText: string;
  placeholder: string;
  items: string[];
  onChange: (items: string[]) => void;
  disabled?: boolean;
}

function StringListField({
  id,
  label,
  helperText,
  placeholder,
  items,
  onChange,
  disabled = false,
}: StringListFieldProps) {
  const [draft, setDraft] = useState("");

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...items, trimmed]);
    setDraft("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAdd();
    }
  };

  const handleEditItem = (index: number, nextValue: string) => {
    const updated = [...items];
    updated[index] = nextValue;
    onChange(updated);
  };

  const handleRemoveItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="rounded-2xl border border-line bg-slate-50/60 p-4 sm:p-5">
      <label htmlFor={id} className="block text-xs font-extrabold text-brand-950">
        {label}
      </label>
      <p className="mt-1 text-[11px] text-muted">{helperText}</p>

      {items.length > 0 && (
        <ul className="mt-3 space-y-2">
          {items.map((item, idx) => (
            <li key={`${id}-item-${idx}`} className="flex items-center gap-2">
              <input
                type="text"
                value={item}
                onChange={(e) => handleEditItem(idx, e.target.value)}
                onBlur={() => {
                  if (!item.trim()) handleRemoveItem(idx);
                }}
                disabled={disabled}
                aria-label={`${label} item ${idx + 1}`}
                className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold text-brand-950 outline-none transition focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10"
              />
              <button
                type="button"
                onClick={() => handleRemoveItem(idx)}
                disabled={disabled}
                className="grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-white text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                aria-label={`Remove item ${idx + 1}`}
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex gap-2">
        <input
          id={id}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3.5 py-2.5 text-xs font-semibold text-brand-950 outline-none transition placeholder:text-slate-400 focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={disabled || !draft.trim()}
          className="btn-secondary inline-flex shrink-0 items-center gap-1.5 px-4 py-2 text-xs disabled:opacity-50"
        >
          <Plus size={14} />
          Add
        </button>
      </div>
    </div>
  );
}

interface CourseFormProps {
  values: CourseFormValues;
  onChange: (values: CourseFormValues) => void;
  onSubmit: (event: FormEvent) => void;
  submitting: boolean;
  submitLabel: string;
  idPrefix?: string;
}

export function CourseForm({
  values,
  onChange,
  onSubmit,
  submitting,
  submitLabel,
  idPrefix = "course",
}: CourseFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div>
        <label htmlFor={`${idPrefix}-title`} className="mb-1.5 block text-xs font-bold text-slate-500">
          Title
        </label>
        <input
          id={`${idPrefix}-title`}
          type="text"
          value={values.title}
          onChange={(event) => onChange({ ...values, title: event.target.value })}
          placeholder="Course title"
          className={fieldClass}
          disabled={submitting}
          required
          minLength={3}
        />
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-description`}
          className="mb-1.5 block text-xs font-bold text-slate-500"
        >
          Description
        </label>
        <textarea
          id={`${idPrefix}-description`}
          value={values.description}
          onChange={(event) => onChange({ ...values, description: event.target.value })}
          placeholder="What will students learn?"
          rows={5}
          className={fieldClass}
          disabled={submitting}
        />
      </div>

      <div>
        <label htmlFor={`${idPrefix}-price`} className="mb-1.5 block text-xs font-bold text-slate-500">
          Price (EGP)
        </label>
        <input
          id={`${idPrefix}-price`}
          type="text"
          inputMode="decimal"
          value={values.price}
          onChange={(event) => onChange({ ...values, price: event.target.value })}
          placeholder="0.00"
          className={fieldClass}
          disabled={submitting}
          required
        />
        <p className="mt-1.5 text-[11px] text-slate-400">
          Stored as a decimal amount. Orders on this platform use EGP.
        </p>
      </div>

      <StringListField
        id={`${idPrefix}-prerequisites`}
        label="Prerequisites & Requirements"
        helperText="Optional. List what students should know or prepare before starting."
        placeholder="e.g. Basic JavaScript knowledge"
        items={values.prerequisites}
        onChange={(prerequisites) => onChange({ ...values, prerequisites })}
        disabled={submitting}
      />

      <StringListField
        id={`${idPrefix}-target-audience`}
        label="Who This Course Is For"
        helperText="Optional. Describe who will benefit most from this course."
        placeholder="e.g. Frontend developers preparing for interviews"
        items={values.targetAudience}
        onChange={(targetAudience) => onChange({ ...values, targetAudience })}
        disabled={submitting}
      />

      <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
        {submitting ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
