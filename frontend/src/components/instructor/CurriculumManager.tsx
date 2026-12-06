import { useState, type FormEvent } from "react";
import { getErrorMessage } from "@/services/apiClient";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FilePlus,
  FolderPlus,
  Loader2,
  Pencil,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";
import { useInstructorCourseCurriculum } from "@/hooks/useInstructorCourseCurriculum";
import type { BackendLesson, BackendSection } from "@/types";

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

const fieldClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold text-brand-950 outline-none transition focus:border-violet-600 focus:ring-2 focus:ring-violet-600/10";

interface CurriculumManagerProps {
  courseId: string;
}

function AddSectionForm({
  onAdd,
  onCancel,
  nextPosition,
}: {
  onAdd: (title: string, position: number) => Promise<void>;
  onCancel: () => void;
  nextPosition: number;
}) {
  const [title, setTitle] = useState("");
  const [position, setPosition] = useState(String(nextPosition));
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextTitle = title.trim();
    const nextPos = Number(position);
    if (nextTitle.length < 3) {
      setErr("Title must be at least 3 characters.");
      return;
    }
    if (!Number.isInteger(nextPos) || nextPos < 1) {
      setErr("Position must be a whole number of 1 or more.");
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      await onAdd(nextTitle, nextPos);
      onCancel();
    } catch (error: unknown) {
      setErr(getErrorMessage(error, "Failed to add section"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-brand-300 bg-white p-4 shadow-soft">
      <p className="mb-3 text-xs font-extrabold text-brand-950">New section</p>
      <div className="mb-2 grid gap-2 sm:grid-cols-[1fr_7rem]">
        <input
          type="text"
          placeholder="Section title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={fieldClass}
          autoFocus
        />
        <input
          type="number"
          min={1}
          step={1}
          value={position}
          onChange={(event) => setPosition(event.target.value)}
          className={fieldClass}
          aria-label="Section position"
        />
      </div>
      {err && <p className="mb-2 text-xs text-rose-600">{err}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="btn-primary px-4 py-2 text-xs disabled:opacity-60">
          {saving && <Loader2 size={14} className="animate-spin" />}
          Add section
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary px-4 py-2 text-xs">
          Cancel
        </button>
      </div>
    </form>
  );
}

function AddLessonForm({
  onAdd,
  onCancel,
  nextPosition,
}: {
  onAdd: (
    title: string,
    position: number,
    file: File,
    onProgress: (progress: number) => void,
  ) => Promise<void>;
  onCancel: () => void;
  nextPosition: number;
}) {
  const [title, setTitle] = useState("");
  const [position, setPosition] = useState(String(nextPosition));
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextTitle = title.trim();
    const nextPos = Number(position);
    if (nextTitle.length < 3) {
      setErr("Title must be at least 3 characters.");
      return;
    }
    if (!Number.isInteger(nextPos) || nextPos < 1) {
      setErr("Position must be a whole number of 1 or more.");
      return;
    }
    if (!file) {
      setErr("A video file is required.");
      return;
    }
    if (!file.type.startsWith("video/")) {
      setErr("Only video files are allowed.");
      return;
    }
    if (file.size > MAX_VIDEO_BYTES) {
      setErr("Maximum video size is 100 MB.");
      return;
    }

    setSaving(true);
    setErr(null);
    setProgress(0);
    setUploaded(false);
    try {
      await onAdd(nextTitle, nextPos, file, setProgress);
      setUploaded(true);
      setProgress(100);
      window.setTimeout(onCancel, 700);
    } catch (error: unknown) {
      setErr(getErrorMessage(error, "Failed to upload lesson"));
      setUploaded(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-2 rounded-xl border border-violet-200 bg-violet-50/50 p-4">
      <p className="mb-1 text-xs font-extrabold text-brand-950">New lesson</p>
      <p className="mb-3 text-[11px] leading-relaxed text-slate-500">
        The video is sent to the LMS API, which uploads it to Cloudinary. Credentials stay on the server.
      </p>
      <div className="mb-2 grid gap-2 sm:grid-cols-[1fr_7rem]">
        <input
          type="text"
          placeholder="Lesson title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className={fieldClass}
          autoFocus
          disabled={saving}
        />
        <input
          type="number"
          min={1}
          step={1}
          value={position}
          onChange={(event) => setPosition(event.target.value)}
          className={fieldClass}
          aria-label="Lesson position"
          disabled={saving}
        />
      </div>
      <label className="mb-3 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-600 hover:border-violet-400">
        <Upload size={16} className="text-violet-500" />
        {file ? (
          <span className="font-semibold text-brand-950">{file.name}</span>
        ) : (
          <span>Select a video file, up to 100 MB</span>
        )}
        <input
          type="file"
          accept="video/*"
          className="hidden"
          disabled={saving}
          onChange={(event) => {
            setFile(event.target.files?.[0] ?? null);
            setErr(null);
            setUploaded(false);
          }}
        />
      </label>

      {(saving || uploaded) && (
        <div className="mb-3">
          <div className="mb-1 flex justify-between text-[11px] text-slate-500">
            <span>{uploaded ? "Upload complete" : "Uploading…"}</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-200 ${uploaded ? "bg-emerald-500" : "bg-violet-600"}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {uploaded && (
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={14} /> Lesson uploaded
        </p>
      )}
      {err && <p className="mb-2 text-xs text-rose-600">{err}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-violet-700 disabled:opacity-60"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
          {saving ? "Uploading…" : "Upload lesson"}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary px-4 py-2 text-xs" disabled={saving}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function LessonRow({
  lesson,
  sectionId,
  onDelete,
  onUpdate,
}: {
  lesson: BackendLesson;
  sectionId: string;
  onDelete: (sectionId: string, lessonId: string) => Promise<void>;
  onUpdate: (
    sectionId: string,
    lessonId: string,
    payload: { title?: string; position?: number },
  ) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(lesson.title);
  const [position, setPosition] = useState(String(lesson.position));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleSave = async () => {
    const nextTitle = title.trim();
    const nextPos = Number(position);
    if (nextTitle.length < 3) {
      setErr("Title must be at least 3 characters.");
      return;
    }
    if (!Number.isInteger(nextPos) || nextPos < 1) {
      setErr("Position must be a whole number of 1 or more.");
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      await onUpdate(sectionId, lesson.id, { title: nextTitle, position: nextPos });
      setEditing(false);
    } catch (error: unknown) {
      setErr(getErrorMessage(error, "Failed to update lesson"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setErr(null);
    try {
      await onDelete(sectionId, lesson.id);
    } catch (error: unknown) {
      setErr(getErrorMessage(error, "Failed to delete lesson"));
      setDeleting(false);
      setConfirm(false);
    }
  };

  if (editing) {
    return (
      <div className="rounded-lg border border-line bg-white px-3 py-2.5">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className={fieldClass}
            aria-label="Lesson title"
          />
          <input
            type="number"
            min={1}
            step={1}
            value={position}
            onChange={(event) => setPosition(event.target.value)}
            className={`${fieldClass} sm:w-24`}
            aria-label="Lesson position"
          />
        </div>
        {err && <p className="mt-2 text-xs text-rose-600">{err}</p>}
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1 rounded-lg bg-brand-900 px-3 py-1.5 text-[11px] font-bold text-white disabled:opacity-60"
          >
            {saving ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
            Save
          </button>
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setTitle(lesson.title);
              setPosition(String(lesson.position));
              setErr(null);
            }}
            className="btn-secondary px-3 py-1.5 text-[11px]"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-line bg-white px-3 py-2.5">
      <div className="flex items-center gap-3">
        <Video size={14} className="shrink-0 text-violet-500" />
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-brand-950">{lesson.title}</span>
        <span className="text-[10px] text-slate-400">#{lesson.position}</span>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-brand-950"
          aria-label={`Edit ${lesson.title}`}
        >
          <Pencil size={13} />
        </button>
        {confirm ? (
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-500">Delete?</span>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded px-2 py-0.5 text-[10px] font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            >
              {deleting ? "…" : "Yes"}
            </button>
            <button
              type="button"
              onClick={() => setConfirm(false)}
              className="rounded px-2 py-0.5 text-[10px] font-bold text-slate-500 hover:bg-slate-100"
            >
              No
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirm(true)}
            className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            aria-label={`Delete ${lesson.title}`}
          >
            <Trash2 size={13} />
          </button>
        )}
      </div>
      {lesson.videoUrl ? (
        <p className="mt-1 pl-7 text-[10px] font-semibold text-emerald-600">Video attached</p>
      ) : null}
      {err && <p className="mt-1 pl-7 text-[11px] text-rose-600">{err}</p>}
    </div>
  );
}

function SectionCard({
  section,
  onDeleteSection,
  onUpdateSection,
  onDeleteLesson,
  onUpdateLesson,
  onAddLesson,
}: {
  section: BackendSection;
  onDeleteSection: (sectionId: string) => Promise<void>;
  onUpdateSection: (sectionId: string, payload: { title?: string }) => Promise<void>;
  onDeleteLesson: (sectionId: string, lessonId: string) => Promise<void>;
  onUpdateLesson: (
    sectionId: string,
    lessonId: string,
    payload: { title?: string; position?: number },
  ) => Promise<void>;
  onAddLesson: (
    sectionId: string,
    title: string,
    position: number,
    file: File,
    onProgress: (progress: number) => void,
  ) => Promise<void>;
}) {
  const [expanded, setExpanded] = useState(true);
  const [addingLesson, setAddingLesson] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [newTitle, setNewTitle] = useState(section.title);
  const [savingTitle, setSavingTitle] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [titleErr, setTitleErr] = useState<string | null>(null);
  const [deleteErr, setDeleteErr] = useState<string | null>(null);

  const lessons = [...(section.lessons ?? [])].sort((a, b) => a.position - b.position);
  const nextLessonPos = lessons.length > 0 ? Math.max(...lessons.map((lesson) => lesson.position)) + 1 : 1;

  const handleSaveTitle = async () => {
    if (newTitle.trim().length < 3) {
      setTitleErr("Title must be at least 3 characters.");
      return;
    }
    setSavingTitle(true);
    setTitleErr(null);
    try {
      await onUpdateSection(section.id, { title: newTitle.trim() });
      setEditingTitle(false);
    } catch (err: unknown) {
      setTitleErr(getErrorMessage(err, "Failed to update section"));
    } finally {
      setSavingTitle(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteErr(null);
    try {
      await onDeleteSection(section.id);
    } catch (err: unknown) {
      setDeleteErr(getErrorMessage(err, "Failed to delete section"));
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div className="rounded-2xl border border-line bg-slate-50/60 shadow-soft">
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="grid size-7 place-items-center rounded-lg text-slate-500 hover:bg-slate-200/70"
          aria-label={expanded ? "Collapse section" : "Expand section"}
        >
          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>

        {editingTitle ? (
          <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              className={fieldClass}
              autoFocus
            />
            <div className="flex gap-1">
              <button
                type="button"
                onClick={handleSaveTitle}
                disabled={savingTitle}
                className="grid size-7 place-items-center rounded-lg bg-brand-900 text-white disabled:opacity-50"
                aria-label="Save section title"
              >
                {savingTitle ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={14} />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingTitle(false);
                  setNewTitle(section.title);
                  setTitleErr(null);
                }}
                className="grid size-7 place-items-center rounded-lg border border-line text-slate-500 hover:bg-slate-100"
                aria-label="Cancel section rename"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        ) : (
          <span className="min-w-0 flex-1 text-sm font-extrabold text-brand-950">
            {section.title}
            <span className="ml-2 text-[10px] font-normal text-slate-400">
              #{section.position} · {lessons.length} lesson{lessons.length === 1 ? "" : "s"}
            </span>
          </span>
        )}

        {!editingTitle && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setEditingTitle(true)}
              className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-brand-950"
              aria-label={`Rename ${section.title}`}
            >
              <Pencil size={13} />
            </button>
            {confirmDelete ? (
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-500">Delete section?</span>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="rounded px-2 py-0.5 text-[10px] font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                >
                  {deleting ? "…" : "Yes"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded px-2 py-0.5 text-[10px] font-bold text-slate-500 hover:bg-slate-100"
                >
                  No
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                aria-label={`Delete ${section.title}`}
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        )}
      </div>

      {(titleErr || deleteErr) && (
        <p className="px-4 pb-2 text-xs text-rose-600">{titleErr || deleteErr}</p>
      )}

      {expanded && (
        <div className="space-y-2 px-4 pb-4">
          {lessons.length === 0 && !addingLesson && (
            <p className="rounded-lg border border-dashed border-slate-200 py-3 text-center text-xs text-slate-400">
              No lessons yet. Every section needs a lesson before the course can be published.
            </p>
          )}

          {lessons.map((lesson) => (
            <LessonRow
              key={lesson.id}
              lesson={lesson}
              sectionId={section.id}
              onDelete={onDeleteLesson}
              onUpdate={onUpdateLesson}
            />
          ))}

          {addingLesson ? (
            <AddLessonForm
              onAdd={(title, position, file, onProgress) =>
                onAddLesson(section.id, title, position, file, onProgress)
              }
              onCancel={() => setAddingLesson(false)}
              nextPosition={nextLessonPos}
            />
          ) : (
            <button
              type="button"
              onClick={() => setAddingLesson(true)}
              className="flex items-center gap-2 rounded-lg border border-dashed border-violet-300 px-3 py-2 text-xs font-semibold text-violet-700 transition hover:bg-violet-50"
            >
              <FilePlus size={14} />
              Add lesson
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function CurriculumManager({ courseId }: CurriculumManagerProps) {
  const {
    sections,
    source,
    isLoading,
    error,
    retry,
    addSection,
    updateSection,
    deleteSection,
    addLessonWithVideo,
    updateLesson,
    deleteLesson,
  } = useInstructorCourseCurriculum(courseId);

  const [addingSection, setAddingSection] = useState(false);
  const nextSectionPos =
    sections.length > 0 ? Math.max(...sections.map((section) => section.position)) + 1 : 1;

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 py-10 text-slate-500">
        <Loader2 size={20} className="animate-spin" />
        <span className="text-sm">Loading curriculum…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
        <div className="flex items-start gap-3">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-500" />
          <div>
            <p className="text-sm font-bold text-rose-800">Failed to load curriculum</p>
            <p className="mt-1 text-xs text-rose-600">{error}</p>
            <button type="button" onClick={retry} className="btn-secondary mt-3 text-xs">
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {source === "session" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
          This course is not published, so the sections API does not return its curriculum. Sections
          and lessons you add here are saved on the server and kept in this browser session. After
          publishing, the curriculum reloads from the API.
        </div>
      )}

      {sections.length === 0 && !addingSection && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-10 text-center">
          <FolderPlus size={32} className="mx-auto mb-3 text-slate-300" />
          <p className="text-sm font-bold text-brand-950">No sections yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add a section, then upload a lesson, before publishing.
          </p>
        </div>
      )}

      {sections.map((section) => (
        <SectionCard
          key={section.id}
          section={section}
          onDeleteSection={deleteSection}
          onUpdateSection={async (id, payload) => {
            await updateSection(id, payload);
          }}
          onDeleteLesson={deleteLesson}
          onUpdateLesson={async (sectionId, lessonId, payload) => {
            await updateLesson(sectionId, lessonId, payload);
          }}
          onAddLesson={async (sectionId, title, position, file, onProgress) => {
            await addLessonWithVideo(sectionId, { title, position }, file, onProgress);
          }}
        />
      ))}

      {addingSection ? (
        <AddSectionForm
          onAdd={async (title, position) => {
            await addSection({ title, position });
          }}
          onCancel={() => setAddingSection(false)}
          nextPosition={nextSectionPos}
        />
      ) : (
        <button
          type="button"
          onClick={() => setAddingSection(true)}
          className="flex items-center gap-2 rounded-xl border border-dashed border-brand-300 bg-white px-4 py-3 text-sm font-bold text-brand-700 shadow-soft transition hover:bg-brand-50/50"
        >
          <FolderPlus size={16} />
          Add section
        </button>
      )}
    </div>
  );
}
