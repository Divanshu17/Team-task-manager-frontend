import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createProject, updateProject } from '../redux/slices/projectSlice';
import { fetchAllUsers } from '../redux/slices/dashboardSlice';
import Modal from './Modal';
import Avatar from './Avatar';

const PROJECT_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444',
  '#f97316', '#eab308', '#22c55e', '#14b8a6',
  '#06b6d4', '#3b82f6',
];

const ProjectForm = ({ isOpen, onClose, project = null }) => {
  const dispatch = useDispatch();
  const { users } = useSelector((state) => state.dashboard);
  const { user } = useSelector((state) => state.auth);
  const isEdit = !!project;

  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Active',
    dueDate: '',
    color: '#6366f1',
    members: [],
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.role === 'Admin') dispatch(fetchAllUsers());
  }, [dispatch, user]);

  useEffect(() => {
    if (project) {
      setForm({
        title: project.title || '',
        description: project.description || '',
        priority: project.priority || 'Medium',
        status: project.status || 'Active',
        dueDate: project.dueDate ? project.dueDate.split('T')[0] : '',
        color: project.color || '#6366f1',
        members: project.members?.map((m) => m._id || m) || [],
      });
    } else {
      setForm({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Active',
        dueDate: '',
        color: '#6366f1',
        members: [],
      });
    }
    setErrors({});
  }, [project, isOpen]);

  const validate = () => {
    const newErrors = {};
    if (!form.title.trim()) newErrors.title = 'Title is required';
    if (form.title.length > 100) newErrors.title = 'Title too long';
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      if (isEdit) {
        await dispatch(updateProject({ id: project._id, data: form })).unwrap();
      } else {
        await dispatch(createProject(form)).unwrap();
      }
      onClose();
    } catch {
      // handled by slice
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMember = (userId) => {
    setForm((prev) => ({
      ...prev,
      members: prev.members.includes(userId)
        ? prev.members.filter((id) => id !== userId)
        : [...prev.members, userId],
    }));
  };

  const availableUsers = users.filter((u) => u._id !== user?._id);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Project' : 'Create Project'} size="lg">
      <form onSubmit={handleSubmit}>
        <div className="modal-body space-y-5">
          {/* Title */}
          <div>
            <label className="label">Project Title *</label>
            <input
              className={`input ${errors.title ? 'input-error' : ''}`}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Website Redesign"
            />
            {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="label">Description</label>
            <textarea
              className="input resize-none h-24"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the project goals..."
            />
          </div>

          {/* Priority, Status, Due Date */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option>Active</option>
                <option>On Hold</option>
                <option>Completed</option>
                <option>Archived</option>
              </select>
            </div>
            <div>
              <label className="label">Due Date</label>
              <input
                type="date"
                className="input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="label">Project Color</label>
            <div className="flex gap-2 flex-wrap">
              {PROJECT_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm({ ...form, color })}
                  className={`w-8 h-8 rounded-lg transition-all duration-200 ${form.color === color ? 'ring-2 ring-offset-2 ring-offset-surface-800 ring-white scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Members */}
          {availableUsers.length > 0 && (
            <div>
              <label className="label">Add Team Members</label>
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {availableUsers.map((u) => (
                  <label
                    key={u._id}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-800 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={form.members.includes(u._id)}
                      onChange={() => toggleMember(u._id)}
                      className="rounded border-surface-600 text-primary-600 focus:ring-primary-500 bg-surface-700"
                    />
                    <Avatar name={u.name} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-surface-200">{u.name}</p>
                      <p className="text-xs text-surface-500">{u.role}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {isEdit ? 'Updating...' : 'Creating...'}
              </span>
            ) : isEdit ? 'Update Project' : 'Create Project'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ProjectForm;
