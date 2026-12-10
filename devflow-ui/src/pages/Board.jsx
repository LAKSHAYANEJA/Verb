import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  closestCorners,
} from '@dnd-kit/core';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';
import { usePageTitle } from '../hooks/usePageTitle';

const STATUSES = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];

const STATUS_CONFIG = {
  TODO: { label: 'To Do', badge: 'bg-[#F3EFE0] text-[#121213]' },
  IN_PROGRESS: { label: 'In Progress', badge: 'bg-[#5B5CE6] text-white' },
  IN_REVIEW: { label: 'In Review', badge: 'bg-[#E2F474] text-[#121213]' },
  DONE: { label: 'Done', badge: 'bg-[#F49AC1] text-[#121213]' },
};

const PRIORITY_CONFIG = {
  URGENT: { label: 'Urgent', color: 'text-[#C84B84] dark:text-[#F49AC1]', dot: 'bg-[#F49AC1]' },
  HIGH: { label: 'High', color: 'text-[#52525B] dark:text-[#E2F474]', dot: 'bg-[#E2F474]' },
  MEDIUM: { label: 'Medium', color: 'text-[#5B5CE6]', dot: 'bg-[#5B5CE6]' },
  LOW: { label: 'Low', color: 'text-[var(--text-secondary)]', dot: 'bg-zinc-400' },
};

const ACTION_LABELS = {
  STATUS_CHANGED: 'moved status',
  TASK_CREATED: 'created task in',
  ASSIGNEE_CHANGED: 'reassigned',
  PRIORITY_CHANGED: 'changed priority',
  TITLE_CHANGED: 'renamed task',
  DUE_DATE_CHANGED: 'updated due date',
  LABEL_ADDED: 'added label',
  LABEL_REMOVED: 'removed label',
};

const isOverdue = (dueDate) => dueDate && new Date(dueDate) < new Date();

function formatValueLabel(value) {
  if (!value) return '';
  return STATUS_CONFIG[value]?.label || value;
}

function ActivityEntryRow({ act, showTaskTitle = false, onOpenTask }) {
  const actionVerb = ACTION_LABELS[act.action] || act.action.toLowerCase().replaceAll('_', ' ');

  return (
    <div className="text-[11px] leading-relaxed">
      {showTaskTitle && act.taskTitle && (
        <button
          type="button"
          onClick={() => onOpenTask?.(act.taskId)}
          className="block text-left font-bold text-[#5B5CE6] hover:underline mb-0.5 truncate max-w-full"
        >
          {act.taskTitle}
        </button>
      )}
      <div>
        <span className="font-semibold text-[var(--text)]">{act.actorName}</span>{' '}
        <span className="text-[var(--text-secondary)]">{actionVerb}</span>{' '}
        {act.oldValue && act.newValue && (
          <>
            <span className="px-1.5 py-0.5 rounded bg-[var(--bg)] border border-[var(--border)] text-[var(--text-secondary)] font-mono">
              {formatValueLabel(act.oldValue)}
            </span>{' '}
            <span className="text-[var(--text-secondary)] font-mono">→</span>{' '}
          </>
        )}
        {act.newValue ? (
          <span className="px-1.5 py-0.5 rounded bg-[#E2F474] text-[#121213] font-mono font-bold">
            {formatValueLabel(act.newValue)}
          </span>
        ) : (
          act.oldValue && (
            <span className="px-1.5 py-0.5 rounded bg-[#F49AC1]/25 text-[var(--text)] font-mono font-semibold">
              {formatValueLabel(act.oldValue)}
            </span>
          )
        )}
      </div>
      <div className="text-[10px] font-mono text-[var(--text-secondary)] mt-0.5">
        {new Date(act.createdAt).toLocaleString()}
      </div>
    </div>
  );
}

function TaskCardBody({ task }) {
  return (
    <>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-start gap-2 min-w-0">
          <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${PRIORITY_CONFIG[task.priority]?.dot || 'bg-zinc-400'}`} />
          <p className="text-xs font-semibold text-[var(--text)] leading-snug break-words">{task.title}</p>
        </div>
        <span
          className="text-[10px] font-mono text-[var(--text-secondary)]/60 flex-shrink-0 select-none"
          aria-hidden="true"
          title="Drag to move column"
        >
          ⋮⋮
        </span>
      </div>

      {task.labels?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2.5">
          {task.labels.map(lbl => (
            <span
              key={lbl.id}
              style={{ backgroundColor: lbl.color + '20', color: lbl.color, borderColor: lbl.color + '50' }}
              className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border"
            >
              {lbl.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-[var(--border)] text-[10px] font-mono text-[var(--text-secondary)]">
        {task.dueDate ? (
          <span className={isOverdue(task.dueDate) ? 'text-[#F49AC1] font-semibold' : ''}>
            {isOverdue(task.dueDate) ? '! ' : ''}{new Date(task.dueDate).toLocaleDateString()}
          </span>
        ) : <span />}
        {task.assigneeName && (
          <div className="w-5 h-5 rounded-full bg-[#5B5CE6] flex items-center justify-center text-white text-[9px] font-bold">
            {task.assigneeName.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </>
  );
}

function DraggableTaskCard({ task, onOpen }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: String(task.id),
    data: { task },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      data-task-id={task.id}
      onClick={() => onOpen(task)}
      className={`bg-[var(--bg)] border-[1.5px] rounded-xl p-3.5 select-none transition-all cursor-grab active:cursor-grabbing ${
        isDragging
          ? 'opacity-35 scale-[0.98] border-dashed border-[#5B5CE6]'
          : 'border-[var(--border)] hover:border-[#5B5CE6]'
      }`}
    >
      <TaskCardBody task={task} />
    </div>
  );
}

function KanbanColumn({ status, columnTasks, onOpenTask, onOpenCreate }) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: { status },
  });

  return (
    <div
      ref={setNodeRef}
      data-status={status}
      className={`min-w-0 flex flex-col bg-[var(--surface)] border-[1.5px] rounded-2xl p-3.5 transition-all ${
        isOver
          ? 'border-[#5B5CE6] ring-2 ring-[#5B5CE6]/30 bg-[#5B5CE6]/[0.04]'
          : 'border-[var(--border)]'
      }`}
    >
      <div className="flex items-center justify-between mb-3.5 pb-2.5 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <span className={`text-[11px] font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full ${STATUS_CONFIG[status].badge}`}>
            {STATUS_CONFIG[status].label}
          </span>
          <span className="text-xs font-mono text-[var(--text-secondary)]">
            {columnTasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onOpenCreate(status)}
          className="w-6 h-6 rounded-full border border-[var(--border)] hover:border-[#5B5CE6] text-xs text-[var(--text-secondary)] hover:text-[#5B5CE6] font-bold flex items-center justify-center transition-colors"
          title="Add task to column"
        >
          +
        </button>
      </div>

      {/* Tasks List */}
      <div className="flex-1 space-y-2.5 overflow-y-auto min-h-[140px]">
        {columnTasks.map(task => (
          <DraggableTaskCard key={task.id} task={task} onOpen={onOpenTask} />
        ))}

        {columnTasks.length === 0 && (
          <div
            onClick={() => onOpenCreate(status)}
            className={`border border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
              isOver
                ? 'border-[#5B5CE6] bg-[#5B5CE6]/10 text-[#5B5CE6]'
                : 'border-[var(--border)] hover:border-[#5B5CE6] text-[var(--text-secondary)]'
            }`}
          >
            <p className="text-xs font-medium">
              {isOver ? `Drop into ${STATUS_CONFIG[status].label}` : '+ Add task or drop here'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Board() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);

  usePageTitle(project?.name ? `${project.name} • Board` : 'Board');

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [activeTask, setActiveTask] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showActivityDrawer, setShowActivityDrawer] = useState(false);
  const [createStatus, setCreateStatus] = useState('TODO');
  const [activity, setActivity] = useState([]);
  const [projectActivity, setProjectActivity] = useState([]);
  const [labels, setLabels] = useState([]);
  const [showLabelForm, setShowLabelForm] = useState(false);
  const [labelName, setLabelName] = useState('');
  const [labelColor, setLabelColor] = useState('#5B5CE6');
  const [taskForm, setTaskForm] = useState({
    title: '', description: '', priority: 'MEDIUM', dueDate: '',
  });
  const [creating, setCreating] = useState(false);
  const tasksRef = useRef([]);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor)
  );

  const fetchPerTaskActivityFallback = useCallback(async (taskList) => {
    const candidates = (taskList || []).slice(0, 20);
    if (candidates.length === 0) {
      setProjectActivity([]);
      return;
    }
    const settled = await Promise.allSettled(
      candidates.map((t) => api.get(`/api/v1/tasks/${t.id}/activity`))
    );
    const merged = [];
    settled.forEach((result, idx) => {
      if (result.status !== 'fulfilled' || !Array.isArray(result.value?.data)) return;
      const t = candidates[idx];
      result.value.data.forEach((entry) => {
        merged.push({
          ...entry,
          id: `${t.id}-${entry.id}`,
          taskId: t.id,
          taskTitle: t.title,
        });
      });
    });
    merged.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setProjectActivity(merged);
  }, []);

  const loadBoardData = useCallback(() => Promise.allSettled([
    api.get(`/api/v1/projects/${id}`),
    api.get(`/api/v1/projects/${id}/tasks?size=100`),
    api.get(`/api/v1/projects/${id}/labels`),
    api.get(`/api/v1/projects/${id}/activity`),
  ]), [id]);

  const applyBoardResults = useCallback(async (results, isCancelled = () => false) => {
    if (isCancelled()) return;
    const [projectRes, tasksRes, labelsRes, activityRes] = results;

    if (projectRes.status === 'fulfilled') {
      setProject(projectRes.value.data);
    }

    let loadedTasks = tasksRef.current;
    if (tasksRes.status === 'fulfilled') {
      loadedTasks = tasksRes.value.data?.content || tasksRes.value.data || [];
      tasksRef.current = loadedTasks;
      setTasks(loadedTasks);
    } else {
      const status = tasksRes.reason?.response?.status;
      toast.error(status ? `Failed to load tasks (HTTP ${status})` : 'Failed to load board details');
    }

    if (labelsRes.status === 'fulfilled') {
      setLabels(labelsRes.value.data || []);
    }

    if (activityRes.status === 'fulfilled') {
      setProjectActivity(activityRes.value.data || []);
    } else {
      await fetchPerTaskActivityFallback(loadedTasks);
    }
  }, [fetchPerTaskActivityFallback]);

  const fetchProjectActivity = useCallback(async (overrideTasks) => {
    try {
      const res = await api.get(`/api/v1/projects/${id}/activity`);
      setProjectActivity(res.data || []);
    } catch {
      await fetchPerTaskActivityFallback(overrideTasks ?? tasksRef.current);
    }
  }, [id, fetchPerTaskActivityFallback]);

  const fetchAll = useCallback(async ({ showSpinner = true } = {}) => {
    if (showSpinner) setLoading(true);
    try {
      const results = await loadBoardData();
      await applyBoardResults(results);
    } catch {
      toast.error('Failed to load board details');
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, [loadBoardData, applyBoardResults]);

  useEffect(() => {
    let cancelled = false;
    loadBoardData()
      .then((results) => applyBoardResults(results, () => cancelled))
      .catch(() => {
        if (!cancelled) toast.error('Failed to load board details');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadBoardData, applyBoardResults]);

  const fetchActivity = async (taskId) => {
    try {
      const res = await api.get(`/api/v1/tasks/${taskId}/activity`);
      setActivity(res.data);
    } catch {
      setActivity([]);
    }
  };

  const openTask = (task) => {
    setSelectedTask(task);
    fetchActivity(task.id);
  };

  const openTaskById = (taskId) => {
    const found = tasks.find(t => t.id === taskId);
    if (found) {
      setShowActivityDrawer(false);
      openTask(found);
    }
  };

  const updateStatus = async (taskId, newStatus) => {
    const previousTask = tasks.find(t => t.id === taskId);
    if (!previousTask || previousTask.status === newStatus) return;

    // Optimistic UI move across columns
    setTasks(prev => prev.map(t => (t.id === taskId ? { ...t, status: newStatus } : t)));
    if (selectedTask?.id === taskId) {
      setSelectedTask(prev => (prev ? { ...prev, status: newStatus } : prev));
    }

    try {
      const res = await api.patch(`/api/v1/tasks/${taskId}/status`, { status: newStatus });
      setTasks(prev => prev.map(t => (t.id === taskId ? res.data : t)));
      if (selectedTask?.id === taskId) {
        setSelectedTask(res.data);
        fetchActivity(taskId);
      }
      fetchProjectActivity();
      toast.success(`Moved to ${STATUS_CONFIG[newStatus]?.label || newStatus}`);
    } catch {
      // Revert optimistic move when backend update fails
      setTasks(prev => prev.map(t => (t.id === taskId ? previousTask : t)));
      if (selectedTask?.id === taskId) {
        setSelectedTask(previousTask);
      }
      toast.error('Failed to update status — changes reverted');
    }
  };

  const handleDragStart = ({ active }) => {
    const taskId = Number(active.id);
    const dragged = tasks.find(t => t.id === taskId) || null;
    setActiveTask(dragged);
  };

  const handleDragEnd = ({ active, over }) => {
    setActiveTask(null);
    if (!over) return;

    const taskId = Number(active.id);
    const targetStatus = String(over.id);
    if (!STATUSES.includes(targetStatus)) return;

    const dragged = tasks.find(t => t.id === taskId);
    if (!dragged || dragged.status === targetStatus) return;

    updateStatus(taskId, targetStatus);
  };

  const deleteTask = async (taskId) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/api/v1/tasks/${taskId}`);
      const nextTasks = tasksRef.current.filter(t => t.id !== taskId);
      tasksRef.current = nextTasks;
      setTasks(nextTasks);
      setSelectedTask(null);
      fetchProjectActivity(nextTasks);
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    try {
      const res = await api.post(`/api/v1/projects/${id}/tasks`, {
        ...taskForm,
        status: createStatus,
        dueDate: taskForm.dueDate || null,
      });
      let created = res.data;
      if (created?.id && createStatus !== 'TODO' && created.status !== createStatus) {
        try {
          const patchRes = await api.patch(`/api/v1/tasks/${created.id}/status`, { status: createStatus });
          created = patchRes.data;
        } catch {
          // Keep created task even if optional column move fails
        }
      }
      if (created?.id) {
        const nextTasks = [created, ...tasksRef.current.filter(t => t.id !== created.id)];
        tasksRef.current = nextTasks;
        setTasks(nextTasks);
      }
      setShowCreateModal(false);
      setTaskForm({ title: '', description: '', priority: 'MEDIUM', dueDate: '' });
      toast.success('Task created!');
      await fetchAll({ showSpinner: false });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
    } finally {
      setCreating(false);
    }
  };

  const createLabel = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/api/v1/projects/${id}/labels`, { name: labelName, color: labelColor });
      setLabels(prev => [...prev, res.data]);
      setLabelName('');
      setShowLabelForm(false);
      toast.success('Label created!');
    } catch {
      toast.error('Failed to create label');
    }
  };

  const attachLabel = async (taskId, labelId) => {
    try {
      await api.post(`/api/v1/tasks/${taskId}/labels/${labelId}`);
      const res = await api.get(`/api/v1/tasks/${taskId}`);
      setTasks(prev => prev.map(t => (t.id === taskId ? res.data : t)));
      setSelectedTask(res.data);
      fetchActivity(taskId);
      fetchProjectActivity();
      toast.success('Label attached');
    } catch {
      toast.error('Failed to attach label');
    }
  };

  const removeLabel = async (taskId, labelId) => {
    try {
      await api.delete(`/api/v1/tasks/${taskId}/labels/${labelId}`);
      const res = await api.get(`/api/v1/tasks/${taskId}`);
      setTasks(prev => prev.map(t => (t.id === taskId ? res.data : t)));
      setSelectedTask(res.data);
      fetchActivity(taskId);
      fetchProjectActivity();
      toast.success('Label removed');
    } catch {
      toast.error('Failed to remove label');
    }
  };

  const tasksByStatus = (status) => tasks.filter(t => t.status === status);
  const openCreateInColumn = (status) => {
    setCreateStatus(status);
    setShowCreateModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#5B5CE6] border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
      <Navbar />

      {/* Board Header Bar */}
      <div className="border-b border-[var(--border)] bg-[var(--surface)] px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => navigate('/projects')}
            className="w-8 h-8 rounded-full border-[1.5px] border-[var(--border)] hover:border-[#5B5CE6] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
            title="Back to Projects"
          >
            ←
          </button>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base font-bold uppercase tracking-tight text-[var(--text)]">
              {project?.name}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E2F474] text-[#121213] font-mono text-[10px] font-bold">
              {tasks.length} Tasks
            </span>
          </div>
          <button
            onClick={() => navigate(`/projects/${id}/members`)}
            className="ml-1 px-3 py-1 rounded-full border-[1.5px] border-[var(--border)] hover:border-[#F49AC1] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors flex items-center gap-1.5"
          >
            <span>Members</span>
          </button>
          <button
            type="button"
            onClick={() => setShowActivityDrawer(true)}
            className="px-3 py-1 rounded-full border-[1.5px] border-[var(--border)] hover:border-[#E2F474] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors flex items-center gap-1.5"
          >
            <span>Activity Logs</span>
            <span className="px-1.5 py-0.2 rounded-full bg-[#5B5CE6] text-white font-mono text-[10px] font-bold">
              {projectActivity.length}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden lg:inline text-[11px] font-mono text-[var(--text-secondary)]">
            Drag cards across columns to update &amp; log
          </span>
          <button
            onClick={() => openCreateInColumn('TODO')}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#5B5CE6] hover:bg-[#4B4CD4] text-white text-xs font-bold uppercase tracking-wider rounded-full transition-colors"
          >
            <span>+</span>
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Kanban Columns with Drag and Drop */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveTask(null)}
      >
        <div className="flex-1 p-5 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 h-full max-w-7xl mx-auto">
            {STATUSES.map(status => (
              <KanbanColumn
                key={status}
                status={status}
                columnTasks={tasksByStatus(status)}
                onOpenTask={openTask}
                onOpenCreate={openCreateInColumn}
              />
            ))}
          </div>
        </div>

        <DragOverlay dropAnimation={null}>
          {activeTask ? (
            <div className="bg-[var(--bg)] border-2 border-[#5B5CE6] rounded-xl p-3.5 shadow-2xl rotate-1 opacity-95 w-[260px]">
              <TaskCardBody task={activeTask} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Task Detail Drawer */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/50 backdrop-blur-xs" onClick={() => setSelectedTask(null)} />
          <div className="w-full max-w-md bg-[var(--surface)] border-l-[1.5px] border-[var(--border)] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <span className={`text-[10px] font-bold uppercase px-3 py-1 rounded-full ${STATUS_CONFIG[selectedTask.status]?.badge}`}>
                {STATUS_CONFIG[selectedTask.status]?.label}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => deleteTask(selectedTask.id)}
                  className="px-2.5 py-1 text-xs font-mono text-[var(--text-secondary)] hover:text-[#F49AC1] rounded-full border border-[var(--border)] hover:border-[#F49AC1] transition-colors"
                  title="Delete"
                >
                  Delete
                </button>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text)] rounded font-mono"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              <div>
                <h2 className="text-lg font-bold text-[var(--text)] mb-2">{selectedTask.title}</h2>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {selectedTask.description || 'No description provided.'}
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-1.5">
                  Status
                </label>
                <select
                  value={selectedTask.status}
                  onChange={e => updateStatus(selectedTask.id, e.target.value)}
                  className="w-full p-2.5 bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-xl text-[var(--text)] focus:outline-none focus:border-[#5B5CE6]"
                >
                  {STATUSES.map(s => (
                    <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                  ))}
                </select>
              </div>

              {/* Labels */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold uppercase tracking-wide text-[11px] text-[var(--text-secondary)]">Labels</span>
                  <button
                    onClick={() => setShowLabelForm(!showLabelForm)}
                    className="text-[#5B5CE6] font-bold hover:underline"
                  >
                    + New Label
                  </button>
                </div>

                {showLabelForm && (
                  <form onSubmit={createLabel} className="flex gap-2 mb-3">
                    <input
                      type="text"
                      placeholder="Label name"
                      value={labelName}
                      onChange={e => setLabelName(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-full text-[var(--text)] focus:outline-none focus:border-[#5B5CE6]"
                      required
                    />
                    <input
                      type="color"
                      value={labelColor}
                      onChange={e => setLabelColor(e.target.value)}
                      className="w-8 h-8 rounded-full border border-[var(--border)] cursor-pointer bg-transparent"
                    />
                    <button type="submit" className="px-3.5 bg-[#E2F474] text-[#121213] rounded-full font-bold">
                      Add
                    </button>
                  </form>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {labels.map(lbl => {
                    const attached = selectedTask.labels?.some(l => l.id === lbl.id);
                    return (
                      <button
                        key={lbl.id}
                        onClick={() => attached ? removeLabel(selectedTask.id, lbl.id) : attachLabel(selectedTask.id, lbl.id)}
                        style={{
                          backgroundColor: attached ? lbl.color + '25' : 'transparent',
                          borderColor: lbl.color,
                          color: lbl.color,
                        }}
                        className="px-3 py-1 rounded-full border text-[11px] font-mono font-semibold"
                      >
                        {attached ? '✓ ' : '+ '}{lbl.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Activity */}
              <div>
                <span className="font-semibold uppercase tracking-wide text-[11px] text-[var(--text-secondary)] block mb-3">
                  Audit Trail
                </span>
                {activity.length === 0 ? (
                  <p className="text-[var(--text-secondary)]">No recorded actions yet.</p>
                ) : (
                  <div className="space-y-3 border-l-2 border-[#5B5CE6]/40 pl-3.5">
                    {activity.map(act => (
                      <ActivityEntryRow key={act.id} act={act} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Board-Wide Activity Logs Drawer */}
      {showActivityDrawer && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/50 backdrop-blur-xs" onClick={() => setShowActivityDrawer(false)} />
          <div className="w-full max-w-md bg-[var(--surface)] border-l-[1.5px] border-[var(--border)] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-[#E2F474] text-[#121213] text-[10px] font-bold uppercase tracking-wider">
                  Board Audit Log
                </span>
                <span className="text-xs font-mono text-[var(--text-secondary)]">
                  {projectActivity.length} entries
                </span>
              </div>
              <button
                onClick={() => setShowActivityDrawer(false)}
                className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text)] rounded font-mono"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {projectActivity.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  No board activity recorded yet. Drag a card between columns to generate a change log.
                </p>
              ) : (
                <div className="space-y-4 border-l-2 border-[#5B5CE6]/40 pl-3.5">
                  {projectActivity.map(act => (
                    <ActivityEntryRow
                      key={act.id}
                      act={act}
                      showTaskTitle
                      onOpenTask={openTaskById}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--surface)] border-[1.5px] border-[var(--border)] rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[var(--text)] uppercase tracking-wide">Create New Task</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text)] text-sm font-mono"
              >
                ✕
              </button>
            </div>
            <form onSubmit={createTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">Title</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={e => setTaskForm(p => ({ ...p, title: e.target.value }))}
                  required
                  autoFocus
                  placeholder="e.g. Implement refresh token rotation"
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-xl text-[var(--text)] focus:outline-none focus:border-[#5B5CE6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">Description</label>
                <textarea
                  value={taskForm.description}
                  onChange={e => setTaskForm(p => ({ ...p, description: e.target.value }))}
                  rows={2}
                  placeholder="Task details and acceptance criteria..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-xl text-[var(--text)] focus:outline-none focus:border-[#5B5CE6] resize-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">Priority</label>
                  <select
                    value={taskForm.priority}
                    onChange={e => setTaskForm(p => ({ ...p, priority: e.target.value }))}
                    className="w-full px-3 py-2 text-xs bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-xl text-[var(--text)]"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">Column</label>
                  <select
                    value={createStatus}
                    onChange={e => setCreateStatus(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-xl text-[var(--text)]"
                  >
                    {STATUSES.map(s => (
                      <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text)] mb-1.5">Due Date (Optional)</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={e => setTaskForm(p => ({ ...p, dueDate: e.target.value }))}
                  className="w-full px-3 py-2 text-xs bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-xl text-[var(--text)]"
                />
              </div>
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 text-xs font-bold bg-[var(--bg)] border-[1.5px] border-[var(--border)] rounded-full text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 py-2.5 text-xs font-bold text-white bg-[#5B5CE6] hover:bg-[#4B4CD4] rounded-full disabled:opacity-60"
                >
                  {creating ? 'Creating...' : 'Create Task →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
