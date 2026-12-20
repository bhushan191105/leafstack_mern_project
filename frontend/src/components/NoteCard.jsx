import { Link } from "react-router";
import { PenSquare, Trash2, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { formatDate } from "../lib/utils";

const NoteCard = ({ note, setNotes }) => {
  const handleDelete = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm("Are you sure you want to delete this note?")) return;

    try {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter((item) => item._id !== id));
      toast.success("Note deleted successfully");
    } catch (error) {
      console.error("Error in handleDelete", error);
      if (error.response?.status === 429) {
        toast.error("Too many requests. Please wait a moment.", {
          duration: 4000,
        });
      } else {
        toast.error("Failed to delete note");
      }
    }
  };

  return (
    <Link
      to={`/note/${note._id}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-surface/85 shadow-card backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-amber-400/40 hover:shadow-glow"
    >
      <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400 opacity-80 transition duration-300 group-hover:opacity-100" />

      <div className="flex flex-1 flex-col p-6">
        <h3 className="line-clamp-1 text-lg font-bold text-white transition group-hover:text-amber-300">
          {note.title}
        </h3>

        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-300/90">
          {note.content}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
            <Calendar className="size-3.5 text-indigo-400" />
            {formatDate(note.createdAt)}
          </span>

          <div className="flex items-center gap-1">
            <span
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-500/15 hover:text-indigo-300"
              title="Edit note"
            >
              <PenSquare className="size-4" />
            </span>

            <button
              type="button"
              onClick={(e) => handleDelete(e, note._id)}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-400"
              aria-label="Delete note"
              title="Delete note"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default NoteCard;
