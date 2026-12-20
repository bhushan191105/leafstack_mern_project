import { Link } from "react-router";
import { NotebookPen, Plus } from "lucide-react";

const NotesNotFound = () => {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-dashed border-slate-700/80 bg-surface/60 px-6 py-16 text-center backdrop-blur-sm">
      <div className="mb-5 flex size-16 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 shadow-inner">
        <NotebookPen className="size-8" />
      </div>

      <h3 className="text-2xl font-bold text-white">No notes yet</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">
        Capture your first idea, checklist, or reminder in LeafStack to keep
        everything organized in one place.
      </p>

      <Link to="/create" className="leafstack-btn-primary mt-7">
        <Plus className="size-4 stroke-[2.5]" />
        Create your first note
      </Link>
    </div>
  );
};

export default NotesNotFound;
