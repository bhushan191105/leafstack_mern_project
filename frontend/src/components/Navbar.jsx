import { Link } from "react-router";
import { Leaf, Plus } from "lucide-react";

const Navbar = () => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-canvas/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/20 transition duration-200 group-hover:scale-105">
            <Leaf className="size-5 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-white">
              Leaf<span className="text-amber-400">Stack</span>
            </h1>
            <p className="hidden text-xs font-medium text-slate-400 sm:block">
              Your personal notes workspace
            </p>
          </div>
        </Link>

        <Link to="/create" className="leafstack-btn-primary">
          <Plus className="size-4 stroke-[2.5]" />
          <span>New Note</span>
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
