import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, Loader2, Save, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/axios.js";

const NoteDetailPage = () => {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const res = await api.get(`/notes/${id}`);
        setNote(res.data);
      } catch (error) {
        console.error("Error fetching note", error);
        if (error.response?.status === 429) {
          toast.error("Too many requests. Please try again shortly.");
        } else {
          toast.error("Failed to load note");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchNote();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this note?")) return;

    try {
      await api.delete(`/notes/${id}`);
      toast.success("Note deleted");
      navigate("/");
    } catch (error) {
      console.error("Error deleting note", error);
      toast.error("Failed to delete note");
    }
  };

  const handleSave = async () => {
    if (!note.title.trim() || !note.content.trim()) {
      toast.error("Please add a title and content");
      return;
    }

    setSaving(true);
    try {
      await api.put(`/notes/${id}`, {
        title: note.title.trim(),
        content: note.content.trim(),
      });
      toast.success("Note updated successfully");
      navigate("/");
    } catch (error) {
      console.error("Error updating note", error);
      if (error.response?.status === 429) {
        toast.error("Too many requests. Please try again shortly.");
      } else {
        toast.error("Failed to update note");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="size-8 animate-spin text-amber-400" />
        <p className="text-sm font-medium">Loading note...</p>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-md rounded-3xl border border-slate-800 bg-surface/90 p-8 text-center shadow-card">
          <h2 className="text-xl font-bold text-white">Note not found</h2>
          <p className="mt-2 text-sm text-slate-400">
            This note may have been deleted or could not be loaded.
          </p>
          <Link to="/" className="leafstack-btn-primary mt-6">
            <ArrowLeft className="size-4" />
            Back to Notes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link to="/" className="leafstack-btn-ghost">
            <ArrowLeft className="size-4" />
            Back to Notes
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300 transition hover:border-rose-400 hover:bg-rose-500/20 hover:text-rose-200 active:scale-[0.98]"
          >
            <Trash2 className="size-4" />
            Delete Note
          </button>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-800/90 bg-surface/90 shadow-card backdrop-blur-xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400" />

          <div className="space-y-5 p-6 sm:p-8">
            <div>
              <label
                htmlFor="edit-title"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Title
              </label>
              <input
                id="edit-title"
                type="text"
                placeholder="Note title"
                className="leafstack-input"
                value={note.title}
                onChange={(e) => setNote({ ...note, title: e.target.value })}
              />
            </div>

            <div>
              <label
                htmlFor="edit-content"
                className="mb-2 block text-sm font-medium text-slate-300"
              >
                Content
              </label>
              <textarea
                id="edit-content"
                placeholder="Write your note here..."
                className="leafstack-input min-h-[200px] resize-y leading-relaxed"
                value={note.content}
                onChange={(e) => setNote({ ...note, content: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link to="/" className="leafstack-btn-ghost">
                Cancel
              </Link>
              <button
                type="button"
                className="leafstack-btn-primary"
                disabled={saving}
                onClick={handleSave}
              >
                {saving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteDetailPage;
