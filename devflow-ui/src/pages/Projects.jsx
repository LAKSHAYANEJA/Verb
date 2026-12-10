import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import toast from "react-hot-toast";
import { usePageTitle } from "../hooks/usePageTitle";
import {
  CodeBubble,
  BracesBubble,
  TypographyTile,
  LimeStarburst,
  ChecklistIcon,
} from "../components/CartoonElements";

const CARD_ACCENTS = [
  {
    topBar: "bg-[#5B5CE6] text-white",
    tile: "bg-[#E2F474] text-[#121213]",
    pill: "bg-[#5B5CE6]/15 text-[#5B5CE6] border-[#5B5CE6]/40",
    dot: "bg-[#5B5CE6]",
  },
  {
    topBar: "bg-[#E2F474] text-[#121213]",
    tile: "bg-[#5B5CE6] text-white",
    pill: "bg-[#E2F474]/20 text-[var(--text)] border-[#E2F474]",
    dot: "bg-[#E2F474]",
  },
  {
    topBar: "bg-[#F49AC1] text-[#121213]",
    tile: "bg-[#121213] text-white border border-white/25",
    pill: "bg-[#F49AC1]/20 text-[#9D2E62] dark:text-[#F49AC1] border-[#F49AC1]/60",
    dot: "bg-[#F49AC1]",
  },
  {
    topBar: "bg-[#F3EFE0] text-[#121213]",
    tile: "bg-[#F49AC1] text-[#121213]",
    pill: "bg-[var(--card)] text-[var(--text-secondary)] border-[var(--border)]",
    dot: "bg-white",
  },
];

const DEFAULT_NOTES = [
  "Sprint kickoff review & roadmap triage",
  "Verify API JWT rotation & Redis cache eviction",
];

export default function Projects() {
  usePageTitle('Projects');
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [quickNote, setQuickNote] = useState('');
  const [notes, setNotes] = useState(() => {
    try {
      const saved = localStorage.getItem('verb_scratchpad_notes');
      return saved ? JSON.parse(saved) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });

  const navigate = useNavigate();
  const location = useLocation();

  const fetchProjectsData = useCallback(() => api.get('/api/v1/projects'), []);

  useEffect(() => {
    let cancelled = false;
    fetchProjectsData()
      .then((res) => {
        if (!cancelled) setProjects(res.data);
      })
      .catch(() => {
        if (!cancelled) toast.error('Failed to load projects');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [location.key, fetchProjectsData]);

  useEffect(() => {
    try {
      localStorage.setItem('verb_scratchpad_notes', JSON.stringify(notes));
    } catch {
      // Ignore storage quota issues
    }
  }, [notes]);

  const createProject = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await api.post('/api/v1/projects', { name, description, isPublic: false });
      setProjects(prev => [res.data, ...prev]);
      setShowModal(false);
      setName('');
      setDescription('');
      toast.success('Project created!');
    } catch {
      toast.error('Failed to create project');
    } finally {
      setCreating(false);
    }
  };

  const deleteProject = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this project?')) return;
    try {
      await api.delete(`/api/v1/projects/${id}`);
      setProjects(prev => prev.filter(p => p.id !== id));
      toast.success('Project deleted');
    } catch {
      toast.error('Failed to delete project');
    }
  };

  const addNote = (e) => {
    e.preventDefault();
    if (!quickNote.trim()) return;
    setNotes(prev => [quickNote.trim(), ...prev]);
    setQuickNote('');
    toast.success('Note pinned!');
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] relative overflow-x-clip">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-5 border-b border-[var(--border)]">
          <div>
            <div className="flex items-center gap-3 mb-1.5">
              <h1 className="text-3xl font-bold tracking-tight uppercase text-[var(--text)]">
                Projects
              </h1>
              <span className="px-3 py-0.5 rounded-full bg-[#E2F474] text-[#121213] font-mono text-xs font-bold">
                {projects.length} Active
              </span>
              <LimeStarburst className="hidden sm:inline-block ml-1" size={26} />
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Select a Verb workspace board or spin up a new engineering pipeline
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#5B5CE6] hover:bg-[#4B4CD4] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors"
          >
            <span className="text-sm leading-none">+</span>
            <span>New Project</span>
          </button>
        </div>

        {/* ── PROJECT CARDS GRID ── */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-52 bg-[var(--surface)] border border-[var(--border)] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16 bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-3xl p-8 mb-12">
            <CodeBubble className="mb-4" />
            <h3 className="text-base font-bold text-[var(--text)] mb-1">No workspaces yet</h3>
            <p className="text-xs text-[var(--text-secondary)] mb-5">Create your first Verb board to start tracking tasks</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-5 py-2.5 bg-[#5B5CE6] hover:bg-[#4B4CD4] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors"
            >
              Create Project →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
            {projects.map((project, idx) => {
              const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
              return (
                <div
                  key={project.id}
                  onClick={() => navigate(`/projects/${project.id}/board`)}
                  className="verb-card group cursor-pointer overflow-hidden flex flex-col justify-between hover:-translate-y-0.5"
                >
                  <div>
                    {/* Mini Poster Chrome Header */}
                    <div className={`${accent.topBar} px-4 py-2.5 flex items-center justify-between`}>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full border border-current opacity-85" />
                        <span className="w-2 h-2 rounded-full border border-current opacity-55" />
                        <span className="w-2 h-2 rounded-full border border-current opacity-55" />
                        <span className="ml-2 font-mono text-[10px] font-bold uppercase tracking-wider">
                          ws_0{idx + 1}
                        </span>
                      </div>

                      <button
                        onClick={(e) => deleteProject(project.id, e)}
                        className="opacity-0 group-hover:opacity-100 px-1.5 py-0.5 rounded text-xs font-mono hover:bg-black/15 transition-all"
                        title="Delete project"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Body */}
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className={`w-10 h-10 ${accent.tile} rounded-xl flex items-center justify-center font-bold text-base flex-shrink-0`}>
                          {project.name.charAt(0).toUpperCase()}
                        </div>
                        {/* Mini wireframe preview icon matching poster */}
                        <div className="w-12 h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] flex items-center justify-center">
                          <svg className="w-6 h-6 text-[#F49AC1]" viewBox="0 0 24 24" fill="none">
                            <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" />
                            <line x1="4" y1="4" x2="20" y2="20" stroke="currentColor" strokeWidth="1.2" />
                            <line x1="20" y1="4" x2="4" y2="20" stroke="currentColor" strokeWidth="1.2" />
                          </svg>
                        </div>
                      </div>

                      <h3 className="font-bold text-base text-[var(--text)] mb-1 group-hover:text-[#5B5CE6] transition-colors">
                        {project.name}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                        {project.description || 'No description added yet. Click to open Kanban board.'}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-5 py-3 border-t border-[var(--border)] flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)]">
                    <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${accent.pill}`}>
                      {project.isPublic ? 'Public' : 'Private'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── LOWER STUDIO WORKSPACE HUB (Balanced, Clean, Zero Clutter) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {/* Quick Scratchpad Window */}
          <div className="lg:col-span-2 verb-card overflow-hidden flex flex-col">
            <div className="bg-[#121213] text-white px-5 py-3 border-b border-[var(--border)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E2F474]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#F49AC1]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#5B5CE6]" />
                <span className="font-mono text-xs font-bold tracking-wide ml-2 uppercase">
                  Sprint Scratchpad
                </span>
              </div>
              <ChecklistIcon className="scale-75" />
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <form onSubmit={addNote} className="flex gap-2">
                <input
                  type="text"
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder="Pin a quick sprint reminder, PR link, or blocker..."
                  className="flex-1 px-4 py-2 text-xs bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-full text-[var(--text)] placeholder-[var(--text-secondary)] focus:outline-none focus:border-[#5B5CE6]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#E2F474] hover:bg-[#d6ec58] text-[#121213] rounded-full font-mono text-xs font-bold transition-colors"
                >
                  + Pin
                </button>
              </form>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {notes.map((n, i) => (
                  <div
                    key={i}
                    className={`p-3.5 rounded-2xl border-[1.5px] flex items-start justify-between gap-2 ${
                      i % 2 === 0
                        ? 'bg-[#F3EFE0] text-[#121213] border-[#D6D0BD]'
                        : 'bg-[#121213] text-white border-white/20'
                    }`}
                  >
                    <p className="text-xs font-medium leading-snug">{n}</p>
                    <button
                      onClick={() => setNotes(prev => prev.filter((_, idx) => idx !== i))}
                      className="text-xs opacity-60 hover:opacity-100 font-mono"
                      title="Remove note"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Studio Kit Card */}
          <div className="bg-[#121213] text-white border-[1.5px] border-white/15 rounded-2xl p-6 flex flex-col justify-between gap-5 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full border border-[#F49AC1] text-[#F49AC1] font-mono text-[10px] font-bold uppercase">
                Verb Kit 26
              </span>
              <TypographyTile className="w-8 h-8 text-base" />
            </div>

            <div className="flex items-center justify-around py-2">
              <CodeBubble className="scale-90" />
              <BracesBubble className="scale-90" />
            </div>

            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mb-2">
                Active Studio Palette
              </p>
              <div className="flex items-center gap-2">
                <span className="h-6 flex-1 rounded-full bg-[#5B5CE6]" title="Periwinkle #5B5CE6" />
                <span className="h-6 flex-1 rounded-full bg-[#E2F474]" title="Acid Lime #E2F474" />
                <span className="h-6 flex-1 rounded-full bg-[#F49AC1]" title="Pink #F49AC1" />
                <span className="h-6 flex-1 rounded-full bg-[#F3EFE0]" title="Cream #F3EFE0" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CREATE PROJECT MODAL ── */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-[var(--text)] uppercase tracking-wide">
                New Verb Project
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text)] text-sm font-mono"
              >
                ✕
              </button>
            </div>
            <form onSubmit={createProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">Project Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  autoFocus
                  placeholder="e.g. Verb Core Backend"
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-xl text-[var(--text)] focus:outline-none focus:border-[#5B5CE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">Description (Optional)</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Goals and scope of this workspace..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-xl text-[var(--text)] focus:outline-none focus:border-[#5B5CE6] resize-none"
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 text-xs font-bold text-[var(--text-secondary)] bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-full hover:border-[#5B5CE6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-[#5B5CE6] hover:bg-[#4B4CD4] rounded-full disabled:opacity-60"
                >
                  {creating ? 'Creating...' : 'Create Project →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
