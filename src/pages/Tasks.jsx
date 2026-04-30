import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyTasks, updateTask, deleteTask, setFilters } from '../redux/slices/taskSlice';
import { getStatusColor, getPriorityColor, formatDate, isOverdue, formatRelative } from '../utils/helpers';
import TaskForm from '../components/TaskForm';
import Avatar from '../components/Avatar';
import LoadingSpinner, { SkeletonRow } from '../components/LoadingSpinner';
import { Link } from 'react-router-dom';

const StatusBadge = ({ status, taskId, onUpdate, isAdmin }) => {
  const [open, setOpen] = useState(false);
  const statuses = ['Todo', 'In Progress', 'Completed'];

  if (!isAdmin) {
    return (
      <div className="relative">
        <button
          onClick={() => setOpen(!open)}
          className={`badge cursor-pointer hover:opacity-80 transition-opacity ${getStatusColor(status)}`}
        >
          {status} ▾
        </button>
        {open && (
          <div className="absolute top-full left-0 mt-1 z-20 bg-surface-800 border border-surface-700 rounded-xl shadow-xl overflow-hidden min-w-32">
            {statuses.map((s) => (
              <button
                key={s}
                className="block w-full text-left px-3 py-2 text-xs text-surface-300 hover:bg-surface-700 hover:text-surface-100 transition-colors"
                onClick={() => { onUpdate(taskId, s); setOpen(false); }}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return <span className={`badge ${getStatusColor(status)}`}>{status}</span>;
};

const Tasks = () => {
  const dispatch = useDispatch();
  const { tasks, loading, total, totalPages } = useSelector((s) => s.tasks);
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'Admin';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    dispatch(fetchMyTasks({
      search: search || undefined,
      status: statusFilter || undefined,
      priority: priorityFilter || undefined,
      page,
      limit: 15,
    }));
  }, [dispatch, search, statusFilter, priorityFilter, page]);

  useEffect(() => { load(); }, [load]);

  const handleStatusUpdate = async (id, status) => {
    await dispatch(updateTask({ id, data: { status } }));
    load();
  };

  const handleDelete = async () => {
    setDeleting(true);
    await dispatch(deleteTask(deleteModal._id));
    setDeleting(false);
    setDeleteModal(null);
  };

  const overdueTasks = tasks.filter((t) => isOverdue(t.dueDate, t.status)).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">My Tasks</h1>
          <p className="page-subtitle">
            {total} task{total !== 1 ? 's' : ''} total
            {overdueTasks > 0 && (
              <span className="ml-2 text-red-400">· {overdueTasks} overdue</span>
            )}
          </p>
        </div>
      </div>

      {/* Quick Stats Bar */}
      <div className="flex gap-3 overflow-x-auto pb-1">
        {[
          { label: 'All', filter: '' },
          { label: 'Todo', filter: 'Todo' },
          { label: 'In Progress', filter: 'In Progress' },
          { label: 'Completed', filter: 'Completed' },
        ].map(({ label, filter }) => {
          const count = filter ? tasks.filter((t) => t.status === filter).length : tasks.length;
          return (
            <button
              key={label}
              onClick={() => { setStatusFilter(filter); setPage(1); }}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-200 ${
                statusFilter === filter
                  ? 'bg-primary-600/15 border-primary-500/40 text-primary-400'
                  : 'bg-surface-800 border-surface-700 text-surface-400 hover:text-surface-200'
              }`}
            >
              {label}
              <span className="ml-2 text-xs opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            className="input pl-10"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="input w-full sm:w-36"
          value={priorityFilter}
          onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Priority</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Assigned To</th>
                <th>Due Date</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => <SkeletonRow key={i} />)
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-12 h-12 bg-surface-800 rounded-xl flex items-center justify-center">
                        <svg className="w-6 h-6 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                      </div>
                      <p className="text-surface-400 text-sm">No tasks found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                tasks.map((task) => {
                  const overdue = isOverdue(task.dueDate, task.status);
                  return (
                    <tr key={task._id} className={overdue ? 'bg-red-500/5' : ''}>
                      <td className="max-w-xs">
                        <div>
                          <p className="font-medium text-surface-200 truncate">{task.title}</p>
                          {task.description && (
                            <p className="text-xs text-surface-500 mt-0.5 truncate">{task.description}</p>
                          )}
                          {task.tags?.length > 0 && (
                            <div className="flex gap-1 mt-1 flex-wrap">
                              {task.tags.slice(0, 3).map((tag) => (
                                <span key={tag} className="badge text-xs bg-surface-700 text-surface-400">#{tag}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        {task.projectId ? (
                          <Link
                            to={`/projects/${task.projectId._id || task.projectId}`}
                            className="text-xs text-primary-400 hover:text-primary-300 transition-colors flex items-center gap-1.5"
                          >
                            <span
                              className="w-2 h-2 rounded-full flex-shrink-0"
                              style={{ backgroundColor: task.projectId.color || '#6366f1' }}
                            />
                            {task.projectId.title || '—'}
                          </Link>
                        ) : <span className="text-surface-600 text-xs">—</span>}
                      </td>
                      <td>
                        <StatusBadge
                          status={task.status}
                          taskId={task._id}
                          onUpdate={handleStatusUpdate}
                          isAdmin={isAdmin}
                        />
                      </td>
                      <td>
                        <span className={`badge ${getPriorityColor(task.priority)}`}>{task.priority}</span>
                      </td>
                      <td>
                        {task.assignedTo ? (
                          <div className="flex items-center gap-1.5">
                            <Avatar name={task.assignedTo.name} size="xs" />
                            <span className="text-xs text-surface-300">{task.assignedTo.name}</span>
                          </div>
                        ) : <span className="text-surface-600 text-xs">—</span>}
                      </td>
                      <td>
                        {task.dueDate ? (
                          <span className={`text-xs ${overdue ? 'text-red-400 font-medium' : 'text-surface-400'}`}>
                            {overdue && '⚠ '}{formatDate(task.dueDate)}
                          </span>
                        ) : <span className="text-surface-600 text-xs">—</span>}
                      </td>
                      <td className="text-xs text-surface-500">{formatRelative(task.createdAt)}</td>
                      <td>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setEditingTask(task)}
                            className="btn-ghost p-1.5 rounded-lg text-xs text-surface-400 hover:text-primary-400"
                          >
                            Edit
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => setDeleteModal(task)}
                              className="btn-ghost p-1.5 rounded-lg text-xs text-surface-400 hover:text-red-400"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button className="btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
            ← Prev
          </button>
          <span className="text-sm text-surface-400">Page {page} of {totalPages}</span>
          <button className="btn-secondary btn-sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>
            Next →
          </button>
        </div>
      )}

      {/* Task Edit Form */}
      {editingTask && (
        <TaskForm
          isOpen={!!editingTask}
          onClose={() => setEditingTask(null)}
          task={editingTask}
          projectId={editingTask.projectId?._id || editingTask.projectId}
          members={[]}
        />
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div className="modal-overlay">
          <div className="modal max-w-sm w-full">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-surface-50">Delete Task</h3>
            </div>
            <div className="modal-body">
              <p className="text-surface-300">
                Delete "<span className="text-surface-100 font-semibold">{deleteModal.title}</span>"?
              </p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteModal(null)} className="btn-secondary">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="btn-danger">
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
