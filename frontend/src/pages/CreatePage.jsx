import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import api from "../lib/axios.js";

const CreatePage = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error("Both title and content are required");
      return;
    }

    setLoading(true);
    try {
      await api.post("/notes", {
        title: title.trim(),
        content: content.trim(),
      });

      toast.success("Note created successfully");
      navigate("/");
    } catch (error) {
      console.error("Error creating note", error);
      if (error.response?.status === 429) {
        toast.error("Too many requests. Please slow down and try again.", {
          duration: 4000,
        });
      } else {
        toast.error("Failed to create note");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="leafstack-btn-ghost mb-6">
          <ArrowLeft className="size-4" />
          Back to Notes
        </Link>

        <div className="overflow-hidden rounded-3xl border border-slate-800/90 bg-surface/90 shadow-card backdrop-blur-xl">
          <div className="h-1.5 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-amber-400" />

          <div className="p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15 text-amber-300">
                <Sparkles className="size-5" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Create New Note
                </h2>
                <p className="text-sm text-slate-400">
                  Jot down ideas, tasks, or quick references.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="note-title"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Title
                </label>
                <input
                  id="note-title"
                  type="text"
                  placeholder="Give your note a clear title..."
                  className="leafstack-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="note-content"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Content
                </label>
                <textarea
                  id="note-content"
                  placeholder="Write your note here..."
                  className="leafstack-input min-h-[180px] resize-y leading-relaxed"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <Link to="/" className="leafstack-btn-ghost">
                  Cancel
                </Link>
                <button
                  type="submit"
                  className="leafstack-btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Note"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePage;
