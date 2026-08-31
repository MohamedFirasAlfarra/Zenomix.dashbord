import React, { useState } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Tag, 
  Calendar, 
  User, 
  FolderKanban, 
  Check, 
  MoreHorizontal,
  ChevronRight,
  TrendingUp
} from './icons';
import { useApp } from '../context/AppContext';
import { TaskStatus, TaskPriority, TaskItem } from '../types';

interface ProjectsTasksViewProps {
  isTaskModalOpen: boolean;
  setIsTaskModalOpen: (open: boolean) => void;
}

export const ProjectsTasksView: React.FC<ProjectsTasksViewProps> = ({
  isTaskModalOpen,
  setIsTaskModalOpen
}) => {
  const { 
    t, 
    tasks, 
    addTask, 
    updateTaskStatus, 
    toggleTaskChecklist, 
    projects, 
    employees, 
    activeCompany 
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState('emp-4');
  const [priority, setPriority] = useState<TaskPriority>('Hoch');
  const [dueDate, setDueDate] = useState('2026-08-30');
  const [tagInput, setTagInput] = useState('Personal, Compliance');
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');

  const companyTasks = tasks.filter(t => t.companyId === activeCompany.id);
  const companyProjects = projects.filter(p => p.companyId === activeCompany.id);

  const columns: { id: TaskStatus; label: string; count: number; color: string }[] = [
    { id: 'todo', label: t('todo'), count: companyTasks.filter(t => t.status === 'todo').length, color: 'bg-slate-100 text-slate-700' },
    { id: 'in_progress', label: t('inProgress'), count: companyTasks.filter(t => t.status === 'in_progress').length, color: 'bg-blue-100 text-blue-700' },
    { id: 'review', label: t('inReview'), count: companyTasks.filter(t => t.status === 'review').length, color: 'bg-amber-100 text-amber-700' },
    { id: 'done', label: t('done'), count: companyTasks.filter(t => t.status === 'done').length, color: 'bg-emerald-100 text-emerald-700' },
  ];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const assignee = employees.find(e => e.id === assigneeId) || employees[0];
    const project = projects.find(p => p.id === selectedProjectId);

    addTask({
      title,
      description,
      assigneeId: assignee.id,
      assigneeName: `${assignee.firstName} ${assignee.lastName}`,
      assigneeAvatar: assignee.avatar,
      priority,
      status: 'todo',
      dueDate,
      tags: tagInput.split(',').map(s => s.trim()).filter(Boolean),
      projectId: project?.id,
      projectName: project?.title,
      checklist: [
        { id: `c-${Date.now()}-1`, text: 'Erstprüfung & Vorbereitung', completed: false },
        { id: `c-${Date.now()}-2`, text: 'Umsetzung & Abstimmung', completed: false }
      ]
    });

    setIsTaskModalOpen(false);
    setTitle('');
    setDescription('');
  };

  const getPriorityBadge = (p: TaskPriority) => {
    switch (p) {
      case 'Dringend': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">{t('prioUrgent')}</span>;
      case 'Hoch': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700">{t('prioHigh')}</span>;
      case 'Normal': return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">{t('prioNormal')}</span>;
      default: return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">{t('prioLow')}</span>;
    }
  };

  return (
    <div id="zenomix-projects-tasks-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <CheckSquare className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">{t('projectsTasks')}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kanban-Board, Projektmeilensteine und Aufgabenverteilung für {activeCompany.name}.
          </p>
        </div>

        <button
          id="add-task-header-btn"
          onClick={() => setIsTaskModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          {t('newTask')}
        </button>
      </div>

      {/* Projects Mini-Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {companyProjects.map(proj => (
          <div key={proj.id} className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-start justify-between min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 px-2 py-0.5 rounded bg-blue-50">
                {proj.department}
              </span>
              <span className="text-xs font-semibold text-slate-500">{proj.progress}%</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{proj.title}</h3>
            <p className="text-xs text-slate-500 line-clamp-2">{proj.description}</p>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-blue-600 h-full rounded-full transition-all" 
                style={{ width: `${proj.progress}%` }} 
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span>Frist: {proj.deadline}</span>
              <span className="text-emerald-600 font-medium">{proj.status}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        {columns.map(col => {
          const colTasks = companyTasks.filter(t => t.status === col.id);

          return (
            <div 
              key={col.id}
              className="p-4 rounded-2xl bg-slate-100/70 border border-slate-200/70 space-y-3 min-h-[480px] flex flex-col"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-slate-800">{col.label}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${col.color}`}>
                    {colTasks.length}
                  </span>
                </div>
              </div>

              {/* Tasks List */}
              <div className="space-y-3 flex-1">
                {colTasks.map(task => (
                  <div
                    key={task.id}
                    className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      {getPriorityBadge(task.priority)}
                      <span className="text-[10px] text-slate-400 flex items-center gap-1 min-w-0">
                        <Calendar className="w-3 h-3" />
                        {task.dueDate}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-snug">{task.title}</h4>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{task.description}</p>
                    </div>

                    {/* Tags */}
                    {task.tags && task.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {task.tags.map((tag, idx) => (
                          <span key={idx} className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Checklist items */}
                    {task.checklist && task.checklist.length > 0 && (
                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 space-y-1.5">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Checkliste ({task.checklist.filter(c => c.completed).length}/{task.checklist.length})
                        </div>
                        {task.checklist.map(chk => (
                          <label 
                            key={chk.id}
                            className="flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={chk.completed}
                              onChange={() => toggleTaskChecklist(task.id, chk.id)}
                              className="rounded text-blue-600 focus:ring-0"
                            />
                            <span className={chk.completed ? 'line-through text-slate-400' : ''}>
                              {chk.text}
                            </span>
                          </label>
                        ))}
                      </div>
                    )}

                    {/* Assignee & Status changer */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <img 
                          src={task.assigneeAvatar} 
                          alt={task.assigneeName} 
                          className="w-5 h-5 rounded-full object-cover" 
                        />
                        <span className="text-[11px] text-slate-600 font-medium truncate max-w-[90px]">
                          {task.assigneeName.split(' ')[0]}
                        </span>
                      </div>

                      {/* Move to next stage button */}
                      <div className="flex items-center gap-1">
                        {col.id !== 'done' && (
                          <button
                            onClick={() => {
                              const nextStatus: TaskStatus = 
                                col.id === 'todo' ? 'in_progress' :
                                col.id === 'in_progress' ? 'review' : 'done';
                              updateTaskStatus(task.id, nextStatus);
                            }}
                            className="p-1 rounded bg-slate-100 hover:bg-blue-50 text-slate-600 hover:text-blue-600 text-[10px] font-semibold flex items-center gap-0.5"
                            title={t('tkNextStatus')}
                          >
                            <span>{t('tkNext')}</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* New Task Modal */}
      {isTaskModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{t('newTask')}</h3>
              </div>
              <button 
                onClick={() => setIsTaskModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('tkTitle')}</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="z.B. Qualifikationsmatrix für neues Projekt prüfen"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('tkDescription')}</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Details zur Durchführung eingeben..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('tkAssignTo')}</label>
                  <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName} ({emp.role})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('priority')}</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  >
                    <option value="Dringend">{t('prioUrgent')}</option>
                    <option value="Hoch">{t('prioHigh')}</option>
                    <option value="Normal">{t('prioNormal')}</option>
                    <option value="Niedrig">{t('prioLow')}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('dueDate')}</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('dmTags')}</label>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Recruiting, Vertrag"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  {t('tkCreate')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
