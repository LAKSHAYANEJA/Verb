import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  closestCorners,
} from '@dnd-kit/core';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../hooks/useDarkMode';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  VerbWordmark,
  PosterLoopCurves,
  CodeBubble,
  BracesBubble,
  CssBubble,
  PasswordPill,
  CreamBrowserWindow,
  TypographyTile,
  PinkHandCursor,
  LimeHandStylus,
  LimeStarburst,
  PeriwinkleSplash,
  GearIcon,
  ChecklistIcon,
  PinkPyramid,
  DualRing,
} from '../components/CartoonElements';

const PILLARS = [
  {
    id: 'kanban',
    label: 'KANBAN BOARDS',
    style: 'bg-[#5B5CE6] text-white border-[#5B5CE6]',
    headline: 'Visual Task Velocity',
    detail: 'Move cards seamlessly across To Do, In Progress, In Review, and Done with optimistic concurrency protection.',
  },
  {
    id: 'workflows',
    label: 'TEAM WORKFLOWS',
    style: 'bg-[#E2F474] text-[#121213] border-[#E2F474]',
    headline: 'Role-Based Collaboration',
    detail: 'Invite engineers, assign project owners and members, track workload stats, and keep sprints aligned.',
  },
  {
    id: 'audit',
    label: 'AUDIT TRAILS',
    style: 'bg-transparent text-white border-[#F49AC1]',
    headline: 'Every Change Logged',
    detail: 'Automatic status history, color-coded labels, and REST API endpoints built on Spring Boot & Redis.',
  },
];

const FEATURES = [
  {
    title: 'Visual Kanban Boards',
    desc: 'Organize engineering tasks across structured columns with instant status transitions and due-date alerts.',
    tag: '</>',
    accent: 'bg-[#E2F474] text-[#121213]',
  },
  {
    title: 'Team Access & Roles',
    desc: 'Invite developers by email, manage project permissions, and coordinate assignments across workspaces.',
    tag: 'TEAM',
    accent: 'bg-[#5B5CE6] text-white',
  },
  {
    title: 'Color-Coded Labels',
    desc: 'Create custom hex tags for backend, UI, infra, and bug triage directly inside your task drawer.',
    tag: 'TAGS',
    accent: 'bg-[#F49AC1] text-[#121213]',
  },
  {
    title: 'Immutable Activity Logs',
    desc: 'Inspect every status shift and priority update chronologically with actor attribution and timestamps.',
    tag: 'LOGS',
    accent: 'bg-[#F3EFE0] text-[#121213]',
  },
  {
    title: 'JWT + Rate Limiting',
    desc: 'Stateless JWT security, BCrypt password hashing, and Bucket4j request throttling built into the core API.',
    tag: '***',
    accent: 'bg-[#121213] text-white border-[1.5px] border-white/70',
  },
  {
    title: 'Swagger & REST Ready',
    desc: 'Clean OpenAPI 3 documentation, paginated queries, and Postgres Flyway migrations ready for production.',
    tag: '{}',
    accent: 'bg-[#5B5CE6] text-white',
  },
];

const STATUSES = [
  { label: 'To Do', pill: 'bg-[#F3EFE0] text-[#121213]' },
  { label: 'In Progress', pill: 'bg-[#5B5CE6] text-white' },
  { label: 'In Review', pill: 'bg-[#E2F474] text-[#121213]' },
  { label: 'Done', pill: 'bg-[#F49AC1] text-[#121213]' },
];

const INITIAL_DEMO_TASKS = [
  { id: 1, title: 'Design Verb poster design tokens', status: 0, tag: 'UI', dot: '#E2F474' },
  { id: 2, title: 'JWT auth & refresh token flow', status: 1, tag: 'API', dot: '#5B5CE6' },
  { id: 3, title: 'Redis cache-aside invalidation', status: 2, tag: 'Infra', dot: '#F49AC1' },
  { id: 4, title: 'Optimistic locking on task patch', status: 3, tag: 'Core', dot: '#E2F474' },
  { id: 5, title: 'Flyway PostgreSQL schema V7', status: 1, tag: 'DB', dot: '#F49AC1' },
];

function DemoCardBody({ task }) {
  return (
    <>
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="flex items-start gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: task.dot }} />
          <p className="text-xs font-semibold text-white group-hover:text-[#E2F474] transition-colors">
            {task.title}
          </p>
        </div>
        <span className="text-[10px] font-mono text-zinc-500 flex-shrink-0" aria-hidden="true">⋮⋮</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border border-white/20 text-zinc-300">
          {task.tag}
        </span>
        <span className="text-[10px] font-mono text-zinc-500">Drag or Click →</span>
      </div>
    </>
  );
}

function DemoDraggableCard({ task, onCycle }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `demo-task-${task.id}`,
    data: { task },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...listeners}
      {...attributes}
      onClick={() => onCycle(task.id)}
      className={`w-full text-left bg-[#121213] rounded-xl p-3.5 select-none transition-all group cursor-grab active:cursor-grabbing border ${
        isDragging
          ? 'opacity-35 border-dashed border-[#5B5CE6]'
          : 'border-white/15 hover:border-[#5B5CE6]'
      }`}
    >
      <DemoCardBody task={task} />
    </button>
  );
}

function DemoDroppableColumn({ st, statusIdx, colTasks, onCycle }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `demo-col-${statusIdx}`,
  });

  return (
    <div
      ref={setNodeRef}
      className={`bg-[#1A1A1F] border rounded-2xl p-3.5 flex flex-col transition-all ${
        isOver ? 'border-[#5B5CE6] ring-2 ring-[#5B5CE6]/30' : 'border-white/10'
      }`}
    >
      <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-white/10">
        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${st.pill}`}>
          {st.label}
        </span>
        <span className="text-xs font-mono text-zinc-400">{colTasks.length}</span>
      </div>
      <div className="space-y-2.5 flex-1 min-h-[110px]">
        {colTasks.map((task) => (
          <DemoDraggableCard key={task.id} task={task} onCycle={onCycle} />
        ))}
        {colTasks.length === 0 && (
          <div className="border border-dashed border-white/15 rounded-xl p-6 text-center text-xs font-mono text-zinc-500">
            Drop card here
          </div>
        )}
      </div>
    </div>
  );
}

export default function Landing() {
  usePageTitle('Sprint & Kanban Workspace');
  const [isDark, setIsDark] = useDarkMode();
  const [activePillar, setActivePillar] = useState(0);
  const [demoTasks, setDemoTasks] = useState(INITIAL_DEMO_TASKS);
  const [activeDemoTask, setActiveDemoTask] = useState(null);
  const [lastDemoLog, setLastDemoLog] = useState('STATUS_CHANGED • Drag or click a card to log a transition');
  const navigate = useNavigate();
  const { user } = useAuth();

  const demoSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const moveDemoTask = (id, targetStatus) => {
    const existing = demoTasks.find((t) => t.id === id);
    if (!existing || existing.status === targetStatus) return;
    const fromLabel = STATUSES[existing.status]?.label;
    const toLabel = STATUSES[targetStatus]?.label;
    setDemoTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, status: targetStatus } : task))
    );
    setLastDemoLog(`"${existing.title}" • ${fromLabel} → ${toLabel}`);
  };

  const cycleDemoTask = (id) => {
    const existing = demoTasks.find((t) => t.id === id);
    if (!existing) return;
    moveDemoTask(id, (existing.status + 1) % 4);
  };

  const handleDemoDragEnd = ({ active, over }) => {
    setActiveDemoTask(null);
    if (!over) return;
    const taskId = Number(String(active.id).replace('demo-task-', ''));
    const targetCol = Number(String(over.id).replace('demo-col-', ''));
    if (!Number.isNaN(taskId) && targetCol >= 0 && targetCol < STATUSES.length) {
      moveDemoTask(taskId, targetCol);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3EFE0] dark:bg-[#0B0B0D] text-[var(--text)] overflow-x-clip">
      {/* ── TOP NAV BAR ── */}
      <nav className="sticky top-0 z-40 bg-[#F3EFE0]/90 dark:bg-[#121213]/95 backdrop-blur-md border-b border-black/10 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2.5">
            <VerbWordmark />
          </button>

          <div className="hidden md:flex items-center gap-7 text-xs font-semibold tracking-wide uppercase text-[var(--text-secondary)]">
            <a href="#features" className="hover:text-[#5B5CE6] transition-colors">Features</a>
            <a href="#demo" className="hover:text-[#5B5CE6] transition-colors">Board Demo</a>
            <a href="https://devflow-fcbo.onrender.com/swagger-ui/index.html" target="_blank" rel="noreferrer" className="hover:text-[#5B5CE6] transition-colors">
              API Docs
            </a>
            <a href="https://github.com/LAKSHAYANEJA/DevFlow" target="_blank" rel="noreferrer" className="hover:text-[#5B5CE6] transition-colors">
              GitHub
            </a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsDark(prev => !prev)}
              className="w-9 h-9 rounded-full border-[1.5px] border-black/15 dark:border-white/20 flex items-center justify-center text-[var(--text)] hover:border-[#5B5CE6] transition-colors"
              aria-label="Toggle theme"
              title={isDark ? 'Switch to Cream Light Mode' : 'Switch to Charcoal Dark Mode'}
            >
              {isDark ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41l-1.06-1.06zm1.06-12.37l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0zM7.05 18.36l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06c.39-.39.39-1.03 0-1.41s-1.03-.39-1.41 0z" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z" />
                </svg>
              )}
            </button>

            {user ? (
              <button
                onClick={() => navigate('/projects')}
                className="px-4 py-2 rounded-full bg-[#5B5CE6] hover:bg-[#4B4CD4] text-white text-xs font-bold tracking-wide transition-colors"
              >
                Open Verb →
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="text-xs font-semibold px-3 py-2 text-[var(--text)] hover:text-[#5B5CE6] transition-colors"
                >
                  Log in
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="px-4 py-2 rounded-full bg-[#5B5CE6] hover:bg-[#4B4CD4] text-white text-xs font-bold tracking-wide transition-colors"
                >
                  Get started
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── POSTER HERO SECTION (Exact Poster Aesthetic from Image) ── */}
      <section className="py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto poster-card bg-[#121213] text-white rounded-[2rem] relative overflow-hidden px-6 sm:px-12 pt-8 pb-10">
          {/* Background organic loop curves */}
          <PosterLoopCurves className="absolute inset-0 w-full h-full" />

          {/* Poster Top Chrome Row: ○○○ | STUDIO RELEASE | × */}
          <div className="relative z-10 flex items-center justify-between mb-7">
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-full border-[1.5px] border-white/85" />
              <span className="w-3.5 h-3.5 rounded-full border-[1.5px] border-white/85" />
              <span className="w-3.5 h-3.5 rounded-full border-[1.5px] border-white/85" />
            </div>

            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1F] border border-white/20 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2F474]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F49AC1]" />
              Sprint & Kanban • 26
            </span>

            <button
              onClick={() => navigate(user ? '/projects' : '/register')}
              className="text-white/80 hover:text-[#E2F474] transition-colors text-xl leading-none font-light"
              title="Open Workspace"
            >
              ✕
            </button>
          </div>

          {/* Poster Main Headline: Prominent Highlighted VERB + Compact Feature Strip */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 flex flex-col items-center text-center mb-8"
          >
            <div className="relative inline-flex items-center justify-center px-6 py-3 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_50px_rgba(91,92,230,0.22)]">
              <VerbWordmark size="hero" onDark />
              <span className="ml-3 -mt-6 px-2 py-0.5 rounded-full bg-[#E2F474] text-[#121213] font-mono text-[11px] font-bold tracking-wider">
                v26
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono">
              <span className="px-2.5 py-1 rounded-full bg-[#E2F474] text-[#121213] font-bold">
                Drag & Drop Sprints
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#5B5CE6] text-white font-bold">
                Live Audit Logs
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#F49AC1] text-[#121213] font-bold">
                Team Workflows
              </span>
            </div>
          </motion.div>

          {/* ── CENTER STAGE WITH FLOATING FLAT-VECTOR STICKERS ── */}
          <div className="relative z-10 max-w-4xl mx-auto my-6">
            <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-6">
              {/* LEFT COLLAGE CLUSTER */}
              <div className="hidden md:flex md:col-span-3 flex-col items-end gap-5 relative pr-2">
                <motion.div whileHover={{ y: -4, rotate: -3 }} className="self-start ml-2">
                  <CodeBubble />
                </motion.div>
                <div className="flex items-center gap-5 w-full justify-between px-2">
                  <PinkPyramid />
                  <GearIcon size={30} />
                </div>
                <motion.div whileHover={{ scale: 1.05 }} className="self-center">
                  <CssBubble label="API" />
                </motion.div>
                <div className="w-full flex items-end justify-between -ml-10 pt-2">
                  <PinkHandCursor className="-ml-4" />
                  <TypographyTile className="mb-1" />
                </div>
              </div>

              {/* CENTER SHOWCASE FRAME */}
              <div className="md:col-span-6 flex flex-col items-center">
                {/* Password Pill (***) floating above center box */}
                <PasswordPill className="mb-5" value="***" />

                {/* Periwinkle Stipple Showcase Box + White Chrome Outline */}
                <div className="relative w-full max-w-[330px]">
                  {/* Back Periwinkle Textured Square */}
                  <div className="w-full aspect-square bg-[#5B5CE6] bg-stipple rounded-2xl p-6 flex flex-col justify-center relative overflow-hidden">
                    {/* Crisp White Inner Frame with ○○○ and ⌄ + ⊞ */}
                    <div className="absolute inset-2.5 rounded-xl border-[1.5px] border-white/90 pointer-events-none" />

                    {/* Frame top icons */}
                    <div className="absolute top-5 left-5 right-5 flex items-center justify-between text-white/95">
                      <div className="flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-full border border-white" />
                        <span className="w-2.5 h-2.5 rounded-full border border-white" />
                        <span className="w-2.5 h-2.5 rounded-full border border-white" />
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono">
                        <span className="w-4 h-4 rounded-full border border-white inline-flex items-center justify-center text-[9px]">⌄</span>
                        <span>+</span>
                        <span>⊞</span>
                      </div>
                    </div>

                    {/* Interactive Highlighted Feature Card Inside Frame */}
                    <div className="relative z-10 mt-6 bg-[#121213] border-[1.5px] border-white/90 rounded-2xl p-4 text-left shadow-xl">
                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E2F474] text-[#121213] text-[10px] font-mono font-bold uppercase">
                          verb.studio
                        </span>
                        <span className="text-[10px] font-mono text-[#F49AC1]">LIVE v2</span>
                      </div>
                      <h3 className="text-base font-bold text-white leading-snug mb-1.5">
                        {PILLARS[activePillar].headline}
                      </h3>
                      <p className="text-xs text-zinc-300 leading-relaxed mb-4">
                        {PILLARS[activePillar].detail}
                      </p>
                      <div className="flex items-center justify-between pt-2.5 border-t border-white/15">
                        <div className="flex -space-x-1.5">
                          <span className="w-6 h-6 rounded-full bg-[#E2F474] text-[#121213] text-[10px] font-bold flex items-center justify-center border border-[#121213]">VB</span>
                          <span className="w-6 h-6 rounded-full bg-[#F49AC1] text-[#121213] text-[10px] font-bold flex items-center justify-center border border-[#121213]">LA</span>
                        </div>
                        <button
                          onClick={() => navigate(user ? '/projects' : '/register')}
                          className="text-[11px] font-bold text-[#E2F474] hover:underline"
                        >
                          {user ? 'Open Boards →' : 'Launch App →'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Mobile inline stickers */}
                  <div className="flex md:hidden items-center justify-center gap-3 mt-4">
                    <CodeBubble className="scale-75" />
                    <BracesBubble className="scale-75" />
                    <TypographyTile className="scale-90" />
                  </div>
                </div>

                {/* Acid Lime Starburst below center frame */}
                <LimeStarburst className="mt-5" size={52} />
              </div>

              {/* RIGHT COLLAGE CLUSTER */}
              <div className="hidden md:flex md:col-span-3 flex-col items-start gap-5 relative pl-2">
                <motion.div whileHover={{ y: -4, rotate: 2 }} className="-mt-6">
                  <CreamBrowserWindow />
                </motion.div>
                <div className="flex items-center justify-between w-full">
                  <motion.div whileHover={{ scale: 1.06 }}>
                    <BracesBubble />
                  </motion.div>
                  <LimeHandStylus className="-mr-12" />
                </div>
                <div className="flex items-center justify-between w-full pr-2">
                  <DualRing size={38} />
                  <PeriwinkleSplash size={82} className="-mr-4" />
                </div>
                <ChecklistIcon className="-mt-3" />
              </div>
            </div>
          </div>

          {/* ── 3 SIGNATURE PILLS ROW (WEB DESIGN / UI DESIGN / UX DESIGN layout) ── */}
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-8 mb-6">
            {PILLARS.map((pillar, index) => {
              const isSelected = activePillar === index;
              return (
                <button
                  key={pillar.id}
                  onClick={() => setActivePillar(index)}
                  className={`px-6 py-2.5 rounded-full border-[1.5px] text-xs font-bold tracking-wider uppercase transition-transform hover:-translate-y-0.5 ${
                    pillar.style
                  } ${isSelected ? 'ring-2 ring-white/40 ring-offset-2 ring-offset-[#121213]' : ''}`}
                >
                  {pillar.label}
                </button>
              );
            })}
          </div>

          {/* Poster Copy & Action Row */}
          <div className="relative z-10 max-w-xl mx-auto text-center mb-10">
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed mb-6">
              Verb is the focused project management workspace built for software teams.
              Plan sprints, track tasks across Kanban columns, and collaborate with crisp speed.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => navigate(user ? '/projects' : '/register')}
                className="px-6 py-3 rounded-full bg-[#E2F474] hover:bg-[#d6ec58] text-[#121213] text-xs font-bold tracking-wide uppercase transition-all"
              >
                {user ? 'Go to Projects →' : 'Create Free Account →'}
              </button>
              <a
                href="#demo"
                className="px-6 py-3 rounded-full border-[1.5px] border-white/30 hover:border-white text-white text-xs font-bold tracking-wide uppercase transition-all"
              >
                Try Interactive Board
              </a>
            </div>
          </div>

          {/* Poster Bottom Footer Strip */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10 text-xs text-zinc-400">
            <div className="flex items-center gap-2.5">
              <a
                href="https://github.com/LAKSHAYANEJA/DevFlow"
                target="_blank"
                rel="noreferrer"
                className="w-6 h-6 rounded-full bg-[#5B5CE6] text-white flex items-center justify-center font-mono text-[10px] font-bold hover:bg-[#E2F474] hover:text-[#121213] transition-colors"
                title="GitHub"
              >
                GH
              </a>
              <a
                href="https://devflow-fcbo.onrender.com/swagger-ui/index.html"
                target="_blank"
                rel="noreferrer"
                className="w-6 h-6 rounded-full bg-[#5B5CE6] text-white flex items-center justify-center font-mono text-[10px] font-bold hover:bg-[#E2F474] hover:text-[#121213] transition-colors"
                title="API Docs"
              >
                SW
              </a>
              <a
                href="https://linkedin.com/in/lakshayaneja4976"
                target="_blank"
                rel="noreferrer"
                className="w-6 h-6 rounded-full bg-[#5B5CE6] text-white flex items-center justify-center font-mono text-[10px] font-bold hover:bg-[#E2F474] hover:text-[#121213] transition-colors"
                title="LinkedIn"
              >
                IN
              </a>
              <span className="font-mono text-white/80 ml-1">@verb.tracker</span>
            </div>
            <span className="font-mono text-white/80">verb.dev</span>
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE KANBAN DEMO SECTION ── */}
      <section id="demo" className="py-12 px-6 max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="verb-pill mb-2">Interactive Sandbox</span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
              Drag or click any card to move status
            </h2>
          </div>
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            Live state preview • verb://workspace/sprint-26
          </span>
        </div>

        <div className="bg-[#121213] text-white rounded-3xl border-[1.5px] border-black/15 dark:border-white/15 overflow-hidden shadow-2xl">
          {/* Window Bar */}
          <div className="bg-[#1A1A1F] border-b border-white/10 px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#F49AC1]" />
              <span className="w-3 h-3 rounded-full bg-[#E2F474]" />
              <span className="w-3 h-3 rounded-full bg-[#5B5CE6]" />
              <span className="ml-3 font-mono text-xs text-zinc-400">verb / core-platform / board</span>
            </div>
            <span className="px-3 py-0.5 rounded-full bg-[#5B5CE6] text-white font-mono text-[10px] font-bold">
              {demoTasks.length} TASKS
            </span>
          </div>

          <DndContext
            sensors={demoSensors}
            collisionDetection={closestCorners}
            onDragStart={({ active }) => {
              const tid = Number(String(active.id).replace('demo-task-', ''));
              setActiveDemoTask(demoTasks.find((t) => t.id === tid) || null);
            }}
            onDragEnd={handleDemoDragEnd}
            onDragCancel={() => setActiveDemoTask(null)}
          >
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {STATUSES.map((st, statusIdx) => {
                const colTasks = demoTasks.filter((t) => t.status === statusIdx);
                return (
                  <DemoDroppableColumn
                    key={st.label}
                    st={st}
                    statusIdx={statusIdx}
                    colTasks={colTasks}
                    onCycle={cycleDemoTask}
                  />
                );
              })}
            </div>
            <DragOverlay dropAnimation={null}>
              {activeDemoTask ? (
                <div className="w-[240px] bg-[#121213] border-2 border-[#5B5CE6] rounded-xl p-3.5 shadow-2xl rotate-1">
                  <DemoCardBody task={activeDemoTask} />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>

          <div className="bg-[#1A1A1F] border-t border-white/10 px-5 py-2.5 flex items-center justify-between gap-3 text-[11px] font-mono">
            <span className="text-[#E2F474] font-bold">AUDIT LOG PREVIEW</span>
            <span className="text-zinc-300 truncate">{lastDemoLog}</span>
          </div>
        </div>
      </section>

      {/* ── FEATURES SECTION ── */}
      <section id="features" className="py-16 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <span className="verb-pill mb-3">Built for Engineers</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text)]">
            Everything your team needs to ship
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="verb-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className={`px-3 py-1 rounded-xl font-mono text-xs font-bold ${f.accent}`}>
                    {f.tag}
                  </span>
                  <span className="w-2 h-2 rounded-full bg-[#5B5CE6]" />
                </div>
                <h3 className="text-base font-bold text-[var(--text)] mb-2">{f.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-black/10 dark:border-white/10 py-8 px-6 bg-[var(--surface)]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-3">
            <VerbWordmark />
            <span>•</span>
            <span>Verb Project Tracker</span>
          </div>
          <div className="flex gap-6 font-medium">
            <a href="https://github.com/LAKSHAYANEJA/DevFlow" target="_blank" rel="noreferrer" className="hover:text-[#5B5CE6]">
              GitHub
            </a>
            <a href="https://devflow-fcbo.onrender.com/swagger-ui/index.html" target="_blank" rel="noreferrer" className="hover:text-[#5B5CE6]">
              Swagger API
            </a>
            <a href="https://linkedin.com/in/lakshayaneja4976" target="_blank" rel="noreferrer" className="hover:text-[#5B5CE6]">
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
