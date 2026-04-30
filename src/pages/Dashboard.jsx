import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { fetchDashboardStats } from '../redux/slices/dashboardSlice';
import { getStatusColor, getPriorityColor, formatDate, formatRelative } from '../utils/helpers';
import LoadingSpinner from '../components/LoadingSpinner';
import Avatar from '../components/Avatar';

const COLORS = ['#6366f1', '#3b82f6', '#22c55e'];
const PRIORITY_COLORS = { High: '#ef4444', Medium: '#eab308', Low: '#14b8a6' };

const StatCard = ({ label, value, icon, color, sub }) => (
  <div className="stat-card animate-slide-up">
    <div className={`stat-icon ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-surface-50">{value ?? 0}</p>
      <p className="text-sm font-medium text-surface-300">{label}</p>
      {sub && <p className="text-xs text-surface-500 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-800 border border-surface-700 rounded-xl p-3 text-xs shadow-xl">
        <p className="font-medium text-surface-200 mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.dataKey} style={{ color: p.fill || p.color }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const dispatch = useDispatch();
  const { stats, priorityStats, recentTasks, weeklyActivity, loading } = useSelector(
    (state) => state.dashboard
  );
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const statusChartData = [
    { name: 'Todo', value: stats?.todoTasks || 0 },
    { name: 'In Progress', value: stats?.inProgressTasks || 0 },
    { name: 'Completed', value: stats?.completedTasks || 0 },
  ];

  const priorityChartData = priorityStats
    ? Object.entries(priorityStats).map(([name, value]) => ({ name, value }))
    : [];

  const completionRate = stats?.totalTasks
    ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
    : 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'},{' '}
          <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="page-subtitle">Here's what's happening with your projects today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Tasks"
          value={stats?.totalTasks}
          color="bg-primary-600/15"
          sub={`${stats?.totalProjects || 0} projects`}
          icon={
            <svg className="w-6 h-6 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <StatCard
          label="Completed"
          value={stats?.completedTasks}
          color="bg-green-500/15"
          sub={`${completionRate}% completion rate`}
          icon={
            <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="In Progress"
          value={stats?.inProgressTasks}
          color="bg-blue-500/15"
          sub={`${stats?.todoTasks || 0} pending`}
          icon={
            <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          label="Overdue"
          value={stats?.overdueTasks}
          color="bg-red-500/15"
          sub="Need immediate attention"
          icon={
            <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity Bar Chart */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-semibold text-surface-100">Weekly Activity</h3>
              <p className="text-xs text-surface-500">Tasks created & completed this week</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyActivity} barSize={10} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="created" name="Created" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="completed" name="Completed" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status Pie Chart */}
        <div className="card">
          <div className="mb-6">
            <h3 className="text-base font-semibold text-surface-100">Task Status</h3>
            <p className="text-xs text-surface-500">Distribution by status</p>
          </div>
          {stats?.totalTasks ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={statusChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusChartData.map((_, index) => (
                    <Cell key={index} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => <span className="text-xs text-surface-400">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-52 text-surface-500 text-sm">
              No task data yet
            </div>
          )}
        </div>
      </div>

      {/* Priority + Recent Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Priority Distribution */}
        <div className="card">
          <h3 className="text-base font-semibold text-surface-100 mb-5">By Priority</h3>
          <div className="space-y-4">
            {priorityChartData.map(({ name, value }) => {
              const pct = stats?.totalTasks ? Math.round((value / stats.totalTasks) * 100) : 0;
              return (
                <div key={name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-surface-300">{name}</span>
                    <span className="text-sm font-semibold text-surface-100">{value}</span>
                  </div>
                  <div className="progress-bar h-2">
                    <div
                      className="progress-fill h-2"
                      style={{
                        width: `${pct}%`,
                        background: PRIORITY_COLORS[name],
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Completion Ring */}
          <div className="mt-6 pt-5 border-t border-surface-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-surface-300">Completion Rate</p>
                <p className="text-2xl font-bold text-surface-50 mt-1">{completionRate}%</p>
              </div>
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-sm font-bold"
                style={{
                  background: `conic-gradient(#6366f1 ${completionRate * 3.6}deg, #1e293b 0deg)`,
                  color: '#a5bafc',
                }}
              >
                {completionRate}%
              </div>
            </div>
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="card lg:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-surface-100">Recent Tasks</h3>
            <Link to="/tasks" className="text-xs text-primary-400 hover:text-primary-300 transition-colors font-medium">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {recentTasks.length === 0 ? (
              <div className="text-center py-8 text-surface-500 text-sm">
                No tasks yet. Create your first project to get started.
              </div>
            ) : (
              recentTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center gap-4 p-3 rounded-xl hover:bg-surface-800/50 transition-colors cursor-pointer"
                >
                  <div
                    className="w-1 h-10 rounded-full flex-shrink-0"
                    style={{ backgroundColor: task.projectId?.color || '#6366f1' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-surface-200 truncate">{task.title}</p>
                    <p className="text-xs text-surface-500">
                      {task.projectId?.title} · {formatRelative(task.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`badge text-xs ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    <span className={`badge text-xs ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Admin stats */}
      {user?.role === 'Admin' && stats?.totalUsers && (
        <div className="card bg-gradient-to-br from-primary-600/10 to-purple-600/10 border-primary-600/20">
          <div className="flex items-center gap-4">
            <div className="stat-icon bg-primary-600/20">
              <svg className="w-6 h-6 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-50">{stats.totalUsers}</p>
              <p className="text-sm text-surface-300">Total Team Members</p>
            </div>
            <Link to="/team" className="ml-auto btn-secondary btn-sm">
              Manage Team
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
