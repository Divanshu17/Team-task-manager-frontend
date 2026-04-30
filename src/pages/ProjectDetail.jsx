import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProjectById, deleteProject, removeMemberFromProject } from '../redux/slices/projectSlice';
import { fetchTasksByProject, deleteTask } from '../redux/slices/taskSlice';
import {
  getStatusColor, getPriorityColor, formatDate, formatRelative,
  getProjectStatusColor, getProgressPercent, isOverdue
} from '../utils/helpers';
import TaskForm from '../components/TaskForm';
import ProjectForm from '../components/ProjectForm';
import Avatar from '../components/Avatar';
import LoadingSpinner from '../components/LoadingSpinner';

const KANBAN_COLUMNS = ['Todo', 'In Progress', 'Completed'];

const TaskCard = ({ task, onEdit, onDelete, isAdmin }) => {
  const overdue = isOverdue(task.dueDate, task.status);
  return (
    <div className="kanban-card group">
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className="text-sm font-medium text-surface-200 flex-1">{task.title}</p>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1 rounded-md hover:bg-surface-700 text-surface-500 hover:text-primary-400 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          {isAdmin && (
            <button
              onClick={() => onDelete(task)}
              className="p-1 rounded-md hover:bg-surface-700 text-surface-500 hover:text-red-400 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-surface-500 mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className={`badge text-xs ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </span>
        {task.tags?.map((tag) => (
          <span key={tag} className="badge text-xs bg-surface-700 text-surface-400">
            #{tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between">
        {task.assignedTo ? (
          <div className="flex items-center gap-1.5">
            <Avatar name={task.assignedTo.name} size="xs" />
            <span className="text-xs text-surface-400">{task.assignedTo.name}</span>
          </div>
        ) : (
          <span className="text-xs text-surface-600">Unassigned</span>
        )}
        {task.dueDate && (
          <span className={`text-xs ${overdue ? 'text-red-400' : 'text-surface-500'}`}>
            {overdue ? '⚠ ' : ''}{formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
};

const ProjectDetail = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentProject, loading: projLoading } = useSelector((s) => s.projects);
  const { tasks, loading: taskLoading } = useSelector((s) => s.tasks);
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'Admin';
  const isOwner = currentProject?.createdBy?._id === user?._id;

  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [deleteTaskModal, setDeleteTaskModal] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [view, setView] = useState('kanban');

  useEffect(() => {
    dispatch(fetchProjectById(id));
    dispatch(fetchTasksByProject({ projectId: id }));
  }, [dispatch, id]);

  const handleDeleteProject = async () => {
    if (window.confirm('Delete this project and all its tasks?')) {
      await dispatch(deleteProject(id));
      navigate('/projects');
    }
  };

  const handleDeleteTask = async () => {
    setDeleting(true);
    await dispatch(deleteTask(deleteTaskModal._id));
    setDeleting(false);
    setDeleteTaskModal(null);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setTaskFormOpen(true);
  };

  const handleTaskFormClose = () => {
    setTaskFormOpen(false);
    setEditingTask(null);
  };

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false;
    if (priorityFilter && t.priority !== priorityFilter) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const tasksByStatus = (status) => filteredTasks.filter((t) => t.status === status);

  const progress = getProgressPercent(tasks);

  if (projLoading && !currentProject) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!currentProject) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Project Header */}
      <div className="card">
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-2xl flex-shrink-0 flex items-center justify-center text-white font-bold text-lg"
            style={{ backgroundColor: currentProject.color || '#6366f1' }}
          >
            {currentProject.title?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold text-surface-50">{currentProject.title}</h1>
                {currentProject.description && (
                  <p className="text-surface-400 text-sm mt-1">{currentProject.description}</p>
                )}
              </div>
              {isAdmin && isOwner && (
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => setEditProjectOpen(true)} className="btn-secondary btn-sm">
                    Edit
                  </button>
                  <button onClick={handleDeleteProject} className="btn-danger btn-sm">
                    Delete
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
              <span className={`badge ${getProjectStatusColor(currentProject.status)}`}>
                {currentProject.status}
              </span>
              <span className={`badge ${getPriorityColor(currentProject.priority)}`}>
                {currentProject.priority} Priority
              </span>
              {currentProject.dueDate && (
                <span className="badge bg-surface-800 text-surface-400 border border-surface-700">
                  Due {formatDate(currentProject.dueDate)}
                </span>
              )}
              <span className="badge bg-surface-800 text-surface-400 border border-surface-700">
                Created {formatRelative(currentProject.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-5 pt-5 border-t border-surface-800">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-6 text-sm">
              <span className="text-surface-400">
                <span className="text-surface-100 font-semibold">{tasks.length}</span> total tasks
              </span>
              <span className="text-surface-400">
                <span className="text-green-400 font-semibold">{tasks.filter(t => t.status === 'Completed').length}</span> completed
              </span>
              <span className="text-surface-400">
                <span className="text-red-400 font-semibold">
                  {tasks.filter(t => isOverdue(t.dueDate, t.status)).length}
                </span> overdue
              </span>
            </div>
            <span className="text-sm font-semibold text-surface-100">{progress}%</span>
          </div>
          <div className="progress-bar h-2">
            <div className="progress-fill h-2" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Members */}
        <div className="mt-4 flex items-center gap-3">
          <span className="text-xs text-surface-500 font-medium">Team:</span>
          <div className="flex -space-x-2">
            {currentProject.members?.map((m) => (
              <Avatar key={m._id} name={m.name} size="sm" className="ring-2 ring-surface-900" title={m.name} />
            ))}
          </div>
          {currentProject.members?.length === 0 && (
            <span className="text-xs text-surface-600">No members added</span>
          )}
          <span className="text-xs text-surface-500">
            {currentProject.members?.length} member{currentProject.members?.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Task Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="relative flex-1 w-full">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            className="input pl-10 w-full"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input w-full sm:w-36" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option>Todo</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
        <select className="input w-full sm:w-36" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All Priority</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>

        {/* View Toggle */}
        <div className="flex bg-surface-800 rounded-xl p-1 gap-1">
          {[{ key: 'kanban', label: 'Board' }, { key: 'list', label: 'List' }].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setView(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${view === key ? 'bg-primary-600 text-white' : 'text-surface-400 hover:text-surface-200'}`}
            >
              {label}
            </button>
          ))}
        </div>

        {isAdmin && isOwner && (
          <button onClick={() => setTaskFormOpen(true)} className="btn-primary flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Task
          </button>
        )}
      </div>

      {/* Kanban or List View */}
      {taskLoading ? (
        <div className="flex items-center justify-center h-32">
          <LoadingSpinner size="md" />
        </div>
      ) : view === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {KANBAN_COLUMNS.map((col) => {
            const colTasks = tasksByStatus(col);
            const headerColors = {
              'Todo': 'text-surface-400 border-surface-700',
              'In Progress': 'text-blue-400 border-blue-500/30',
              'Completed': 'text-green-400 border-green-500/30',
            };
            return (
              <div key={col} className="bg-surface-900/50 rounded-2xl p-4 border border-surface-800">
                <div className={`flex items-center justify-between mb-4 pb-3 border-b ${headerColors[col]}`}>
                  <h3 className="text-sm font-semibold">{col}</h3>
                  <span className="badge bg-surface-800 text-surface-400 border border-surface-700">
                    {colTasks.length}
                  </span>
                </div>
                <div className="kanban-column">
                  {colTasks.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      onEdit={handleEditTask}
                      onDelete={setDeleteTaskModal}
                      isAdmin={isAdmin && isOwner}
                    />
                  ))}
                  {colTasks.length === 0 && (
                    <div className="text-center py-8 text-surface-600 text-xs border-2 border-dashed border-surface-800 rounded-xl">
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Assigned To</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-surface-500">
                      No tasks found
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task) => (
                    <tr key={task._id}>
                      <td>
                        <div>
                          <p className="font-medium text-surface-200">{task.title}</p>
                          {task.description && (
                            <p className="text-xs text-surface-500 mt-0.5 truncate max-w-xs">{task.description}</p>
                          )}
                        </div>
                      </td>
                      <td><span className={`badge ${getStatusColor(task.status)}`}>{task.status}</span></td>
                      <td><span className={`badge ${getPriorityColor(task.priority)}`}>{task.priority}</span></td>
                      <td>
                        {task.assignedTo ? (
                          <div className="flex items-center gap-2">
                            <Avatar name={task.assignedTo.name} size="xs" />
                            <span className="text-xs">{task.assignedTo.name}</span>
                          </div>
                        ) : <span className="text-surface-600 text-xs">—</span>}
                      </td>
                      <td>
                        {task.dueDate ? (
                          <span className={isOverdue(task.dueDate, task.status) ? 'text-red-400 text-xs' : 'text-xs'}>
                            {formatDate(task.dueDate)}
                          </span>
                        ) : <span className="text-surface-600 text-xs">—</span>}
                      </td>
                      <td>
                        <div className="flex gap-1">
                          <button onClick={() => handleEditTask(task)} className="btn-ghost p-1.5 rounded-lg text-xs">
                            Edit
                          </button>
                          {isAdmin && isOwner && (
                            <button onClick={() => setDeleteTaskModal(task)} className="btn-ghost p-1.5 rounded-lg text-red-400 hover:text-red-300 text-xs">
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Task Form */}
      <TaskForm
        isOpen={taskFormOpen}
        onClose={handleTaskFormClose}
        task={editingTask}
        projectId={id}
        members={currentProject?.members || []}
      />

      {/* Edit Project */}
      <ProjectForm
        isOpen={editProjectOpen}
        onClose={() => setEditProjectOpen(false)}
        project={currentProject}
      />

      {/* Delete Task Modal */}
      {deleteTaskModal && (
        <div className="modal-overlay">
          <div className="modal max-w-sm w-full">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-surface-50">Delete Task</h3>
            </div>
            <div className="modal-body">
              <p className="text-surface-300">
                Delete "<span className="text-surface-100 font-semibold">{deleteTaskModal.title}</span>"? This cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteTaskModal(null)} className="btn-secondary">Cancel</button>
              <button onClick={handleDeleteTask} disabled={deleting} className="btn-danger">
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
