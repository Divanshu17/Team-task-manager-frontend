import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllUsers } from '../redux/slices/dashboardSlice';
import api from '../services/api';
import Avatar from '../components/Avatar';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatRelative } from '../utils/helpers';
import toast from 'react-hot-toast';

const Team = () => {
  const dispatch = useDispatch();
  const { users, totalUsers, loading } = useSelector((s) => s.dashboard);
  const { user: currentUser } = useSelector((s) => s.auth);

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    dispatch(fetchAllUsers({ search: search || undefined, role: roleFilter || undefined }));
  }, [dispatch, search, roleFilter]);

  const handleRoleChange = async (userId, newRole) => {
    if (userId === currentUser._id) {
      toast.error("You can't change your own role");
      return;
    }
    setUpdatingId(userId);
    try {
      await api.put(`/users/${userId}/role`, { role: newRole });
      toast.success('Role updated successfully');
      dispatch(fetchAllUsers());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    } finally {
      setUpdatingId(null);
    }
  };

  const admins = users.filter((u) => u.role === 'Admin');
  const members = users.filter((u) => u.role === 'Member');

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Team Members</h1>
          <p className="page-subtitle">{totalUsers} member{totalUsers !== 1 ? 's' : ''} in your organization</p>
        </div>
      </div>

      {/* Team stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card bg-gradient-to-br from-primary-600/10 to-transparent border-primary-600/20 flex items-center gap-4">
          <div className="stat-icon bg-primary-600/20">
            <svg className="w-5 h-5 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
            </svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-surface-50">{admins.length}</p>
            <p className="text-sm text-surface-400">Admins</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="stat-icon bg-blue-500/15">
            <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <p className="text-2xl font-bold text-surface-50">{members.length}</p>
            <p className="text-sm text-surface-400">Members</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            className="input pl-10"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input w-full sm:w-36" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          <option>Admin</option>
          <option>Member</option>
        </select>
      </div>

      {/* Members Table */}
      <div className="card p-0 overflow-hidden">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Email</th>
                <th>Role</th>
                <th>Projects</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12">
                    <LoadingSpinner size="md" />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-surface-500 text-sm">
                    No team members found
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className={u._id === currentUser._id ? 'bg-primary-600/5' : ''}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} size="sm" />
                        <div>
                          <p className="font-medium text-surface-200 flex items-center gap-2">
                            {u.name}
                            {u._id === currentUser._id && (
                              <span className="badge bg-primary-500/10 text-primary-400 border border-primary-500/20 text-xs">
                                You
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="text-surface-400 text-xs">{u.email}</td>
                    <td>
                      <span
                        className={`badge ${
                          u.role === 'Admin'
                            ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                            : 'bg-surface-800 text-surface-400 border border-surface-700'
                        }`}
                      >
                        {u.role === 'Admin' ? '👑 ' : '👤 '}{u.role}
                      </span>
                    </td>
                    <td className="text-surface-400 text-xs">
                      {u.assignedProjects?.length || 0} project{u.assignedProjects?.length !== 1 ? 's' : ''}
                    </td>
                    <td className="text-surface-500 text-xs">{formatRelative(u.createdAt)}</td>
                    <td>
                      {u._id !== currentUser._id ? (
                        <select
                          className="input py-1 px-2 text-xs w-28"
                          value={u.role}
                          disabled={updatingId === u._id}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        >
                          <option>Admin</option>
                          <option>Member</option>
                        </select>
                      ) : (
                        <span className="text-xs text-surface-600">—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card border-primary-600/20 bg-primary-600/5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">👑</span>
            <h4 className="font-semibold text-surface-100">Admin Permissions</h4>
          </div>
          <ul className="space-y-1.5 text-sm text-surface-400">
            <li className="flex items-center gap-2">
              <span className="text-green-400">✓</span> Create & manage projects
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-400">✓</span> Add / remove members
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-400">✓</span> Create, assign & delete tasks
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-400">✓</span> Manage team roles
            </li>
          </ul>
        </div>
        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">👤</span>
            <h4 className="font-semibold text-surface-100">Member Permissions</h4>
          </div>
          <ul className="space-y-1.5 text-sm text-surface-400">
            <li className="flex items-center gap-2">
              <span className="text-green-400">✓</span> View assigned projects
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-400">✓</span> View assigned tasks
            </li>
            <li className="flex items-center gap-2">
              <span className="text-green-400">✓</span> Update task status
            </li>
            <li className="flex items-center gap-2">
              <span className="text-red-400">✗</span> Cannot create or delete resources
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Team;
