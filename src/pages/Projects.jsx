import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchProjects, deleteProject } from '../redux/slices/projectSlice';
import {
  getProjectStatusColor, getPriorityColor, formatDate, getProgressPercent, truncate
} from '../utils/helpers';
import ProjectForm from '../components/ProjectForm';
import Avatar from '../components/Avatar';
import LoadingSpinner, { SkeletonCard } from '../components/LoadingSpinner';

const ProjectCard = ({ project, onEdit, onDelete, isAdmin }) => {
  const progress = getProgressPercent(project.tasks);
  const taskCount = project.tasks?.length || 0;
  const completedCount = project.tasks?.filter((t) => t.status === 'Completed').length || 0;

  return (
    <div className="card-hover group animate-slide-up">
      {/* Color accent */}
      <div
        className="h-1.5 rounded-full mb-4 -mt-2 -mx-2"
        style={{ backgroundColor: project.color || '#6366f1' }}
      />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <Link
            to={`/projects/${project._id}`}
            className="text-base font-semibold text-surface-100 hover:text-primary-400 transition-colors line-clamp-1"
          >
            {project.title}
          </Link>
          <p className="text-xs text-surface-500 mt-1 line-clamp-2">
            {project.description || 'No description'}
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(project)}
              className="btn-ghost p-1.5 rounded-lg text-surface-400 hover:text-primary-400"
              title="Edit"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={() => onDelete(project)}
              className="btn-ghost p-1.5 rounded-lg text-surface-400 hover:text-red-400"
              title="Delete"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`badge text-xs ${getProjectStatusColor(project.status)}`}>
          {project.status}
        </span>
        <span className={`badge text-xs ${getPriorityColor(project.priority)}`}>
          {project.priority}
        </span>
        {project.dueDate && (
          <span className="badge text-xs bg-surface-800 text-surface-400 border border-surface-700">
            Due {formatDate(project.dueDate)}
          </span>
        )}
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-surface-500">Progress</span>
          <span className="text-xs font-medium text-surface-300">{completedCount}/{taskCount} tasks</span>
        </div>
        <div className="progress-bar h-1.5">
          <div className="progress-fill h-1.5" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-surface-800">
        <div className="flex -space-x-2">
          {project.members?.slice(0, 4).map((member) => (
            <Avatar key={member._id} name={member.name} size="xs" className="ring-2 ring-surface-900" />
          ))}
          {project.members?.length > 4 && (
            <div className="w-6 h-6 rounded-full bg-surface-700 flex items-center justify-center text-xs text-surface-400 ring-2 ring-surface-900">
              +{project.members.length - 4}
            </div>
          )}
        </div>
        <Link
          to={`/projects/${project._id}`}
          className="text-xs text-primary-400 hover:text-primary-300 font-medium transition-colors"
        >
          View →
        </Link>
      </div>
    </div>
  );
};

const Projects = () => {
  const dispatch = useDispatch();
  const { projects, loading, total, totalPages, currentPage } = useSelector((s) => s.projects);
  const { user } = useSelector((s) => s.auth);
  const isAdmin = user?.role === 'Admin';

  const [showForm, setShowForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    dispatch(fetchProjects({
      search: search || undefined,
      status: statusFilter || undefined,
      priority: priorityFilter || undefined,
      page,
      limit: 9,
    }));
  }, [dispatch, search, statusFilter, priorityFilter, page]);

  useEffect(() => { load(); }, [load]);

  const handleEdit = (project) => {
    setEditingProject(project);
    setShowForm(true);
  };

  const handleDeleteConfirm = async () => {
    setDeleting(true);
    await dispatch(deleteProject(deleteModal._id));
    setDeleting(false);
    setDeleteModal(null);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingProject(null);
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="page-header mb-0">
          <h1 className="page-title">Projects</h1>
          <p className="page-subtitle">{total} project{total !== 1 ? 's' : ''} total</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowForm(true)} className="btn-primary flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Project
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            className="input pl-10"
            placeholder="Search projects..."
            value={search}
            onChange={handleSearch}
          />
        </div>
        <select className="input w-full sm:w-36" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option>Active</option>
          <option>Completed</option>
          <option>On Hold</option>
          <option>Archived</option>
        </select>
        <select className="input w-full sm:w-36" value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}>
          <option value="">All Priority</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : projects.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-16 h-16 bg-surface-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-surface-200 mb-2">No projects found</h3>
          <p className="text-surface-400 text-sm mb-6">
            {isAdmin ? 'Create your first project to get started.' : 'You have not been added to any projects yet.'}
          </p>
          {isAdmin && (
            <button onClick={() => setShowForm(true)} className="btn-primary mx-auto">
              Create Project
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={handleEdit}
                onDelete={setDeleteModal}
                isAdmin={isAdmin}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                className="btn-secondary btn-sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Prev
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                    page === i + 1
                      ? 'bg-primary-600 text-white'
                      : 'bg-surface-800 text-surface-400 hover:text-surface-100'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="btn-secondary btn-sm"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {/* Project Form Modal */}
      <ProjectForm
        isOpen={showForm}
        onClose={handleFormClose}
        project={editingProject}
      />

      {/* Delete Confirm Modal */}
      {deleteModal && (
        <div className="modal-overlay">
          <div className="modal max-w-sm w-full">
            <div className="modal-header">
              <h3 className="text-lg font-semibold text-surface-50">Delete Project</h3>
            </div>
            <div className="modal-body">
              <p className="text-surface-300">
                Are you sure you want to delete{' '}
                <span className="text-surface-100 font-semibold">"{deleteModal.title}"</span>?
                This will also delete all associated tasks. This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button onClick={() => setDeleteModal(null)} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handleDeleteConfirm} disabled={deleting} className="btn-danger">
                {deleting ? 'Deleting...' : 'Delete Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
