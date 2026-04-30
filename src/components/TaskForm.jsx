import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createTask, updateTask } from '../redux/slices/taskSlice';
import Modal from './Modal';
import Avatar from './Avatar';

const TaskForm = ({ isOpen, onClose, task = null, projectId, members = [] }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const isEdit = !!task;
  const isMember = user?.role === 'Member';

  const [form, setForm] = useState({
    title: '',
    description: '',
    projectId: projectId || '',
    assignedTo: '',
    status: 'Todo',
    priority: 'Medium',
    dueDate: '',
    tags: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        projectId: task.projectId?._id || task.projectId || '',
        assignedTo: task.assignedTo?._id || task.assignedTo || '',
        status: task.status || 'Todo',
        priority: task.priority || 'Medium',
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
        tags: task.tags?.join(', ') || '',
      });
    } else {
      setForm({
        title: '',
        description: '',
        projectId: projectId || '',
        assignedTo: '',
        status: 'Todo',
        priority: 'Medium',
        dueDate: '',
        tags: '',
      });
    }
    setErrors({});
  }, [task, isOpen, projectId]);

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.projectId) errs.projectId = 'Project is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSubmitting(true);
    const payload = {
      ...form,
      tags: form.tags ? form.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
    };

    try {
      if (isEdit) {
        // Members can only update status
        const updatePayload = isMember ? { status: form.status } : payload;
        await dispatch(updateTask({ id: task._id, data: updatePayload })).unwrap();
      } else {
        await dispatch(createTask(payload)).unwrap();
      }
      onClose();
    } catch {
      // handled by slice
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Task' : 'Create Task'}>
      <form onSubmit={handleSubmit}>
        <div className="modal-body space-y-5">
          {/* Title */}
          {!isMember && (
            <div>
              <label className="label">Task Title *</label>
              <input
                className={`input ${errors.title ? 'input-error' : ''}`}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Design homepage mockup"
                disabled={isMember}
              />
              {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
            </div>
          )}

          {/* Description */}
          {!isMember && (
            <div>
              <label className="label">Description</label>
              <textarea
                className="input resize-none h-24"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Task details..."
              />
            </div>
          )}

          {/* Status + Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Status</label>
              <select
                className="input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option>Todo</option>
                <option>In Progress</option>
                <option>Completed</option>
              </select>
            </div>
            {!isMember && (
              <div>
                <label className="label">Priority</label>
                <select
                  className="input"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>
            )}
          </div>

          {/* Assign + Due Date */}
          {!isMember && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Assign To</label>
                <select
                  className="input"
                  value={form.assignedTo}
                  onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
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
          )}

          {/* Tags */}
          {!isMember && (
            <div>
              <label className="label">Tags (comma-separated)</label>
              <input
                className="input"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                placeholder="design, frontend, urgent"
              />
            </div>
          )}

          {isMember && isEdit && (
            <div className="bg-surface-800/50 rounded-xl p-4 border border-surface-700">
              <p className="text-sm text-surface-400">
                As a member, you can only update the task status.
              </p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </span>
            ) : isEdit ? 'Update Task' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskForm;
