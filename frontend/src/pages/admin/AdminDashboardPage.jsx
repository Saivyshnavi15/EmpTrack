import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  IndianRupee,
  TrendingDown,
  TrendingUp,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'react-toastify';
import { dashboardService } from '../../services/dashboardService';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import InitialsAvatar from '../../components/InitialsAvatar';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';
import { extractApiError, formatDate, formatINR, formatINRShort } from '../../utils/formatters';

const CHART_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#7C3AED', '#0891B2', '#EF4444', '#0F172A', '#EC4899'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [trends, setTrends] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, deptRes, trendsRes, recentRes] = await Promise.all([
        dashboardService.getStatistics(),
        dashboardService.getDepartmentDistribution(),
        dashboardService.getJoiningTrends(),
        dashboardService.getRecentEmployees(5),
      ]);
      setStats(statsRes);
      setDepartments(deptRes || []);
      setTrends(trendsRes || []);
      setRecent(recentRes || []);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load dashboard analytics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">Real-time workforce overview and payroll metrics</p>
          </div>
        </div>
        <CardSkeleton count={6} />
      </div>
    );
  }

  const pieData = departments.filter((d) => d.employeeCount > 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Live workforce insights powered by MySQL database aggregates</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link to="/admin/salaries" className="btn btn-secondary">
            <IndianRupee size={16} />
            Salary Analytics
          </Link>
          <Link to="/admin/employees/new" className="btn btn-primary">
            <UserPlus size={16} />
            Quick Add Employee
          </Link>
        </div>
      </div>

      {/* 6 Core Statistics Cards */}
      <div className="stats-grid mb-6">
        <StatCard
          label="Total Employees"
          value={stats?.totalEmployees ?? 0}
          hint="All registered staff"
          icon={Users}
          variant="blue"
        />
        <StatCard
          label="Active Employees"
          value={stats?.activeEmployees ?? 0}
          hint="Currently employed"
          icon={UserCheck}
          variant="emerald"
        />
        <StatCard
          label="Inactive Employees"
          value={stats?.inactiveEmployees ?? 0}
          hint="Separated or on hold"
          icon={UserX}
          variant="error"
        />
        <StatCard
          label="Total Departments"
          value={stats?.totalDepartments ?? 0}
          hint="Active organizational units"
          icon={Building2}
          variant="navy"
        />
        <StatCard
          label="Average Monthly Salary"
          value={formatINR(stats?.averageMonthlySalary)}
          hint="Active employees average"
          icon={IndianRupee}
          variant="purple"
        />
        <StatCard
          label="Monthly Salary Expenditure"
          value={formatINR(stats?.totalMonthlySalaryExpenditure)}
          hint="Total active payroll / month"
          icon={Wallet}
          variant="cyan"
        />
      </div>

      {/* High / Low Salary Quick Highlights */}
      <div className="charts-grid mb-6">
        <div className="card card-compact flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="stat-icon emerald">
              <TrendingUp size={20} />
            </div>
            <div>
              <div className="stat-label">Highest Monthly Salary</div>
              <div className="font-bold tabular-nums" style={{ fontSize: '1.25rem' }}>
                {formatINR(stats?.highestSalary)}
              </div>
            </div>
          </div>
          <span className="badge badge-active">Active Payroll Max</span>
        </div>

        <div className="card card-compact flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="stat-icon warning">
              <TrendingDown size={20} />
            </div>
            <div>
              <div className="stat-label">Lowest Monthly Salary</div>
              <div className="font-bold tabular-nums" style={{ fontSize: '1.25rem' }}>
                {formatINR(stats?.lowestSalary)}
              </div>
            </div>
          </div>
          <span className="badge badge-neutral">Active Payroll Min</span>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-grid mb-6">
        {/* Donut Chart: Department distribution */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Department-wise Distribution</h2>
              <p className="card-subtitle">Employee headcount across departments</p>
            </div>
          </div>
          {pieData.length === 0 ? (
            <EmptyState title="No department data yet" description="Add employees to see department distribution." />
          ) : (
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="employeeCount"
                    nameKey="departmentName"
                    cx="50%"
                    cy="50%"
                    innerRadius={62}
                    outerRadius={102}
                    paddingAngle={3}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.departmentId} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => [`${val} employees`, 'Headcount']} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bar Chart: Department average salary */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Department-wise Average Salary</h2>
              <p className="card-subtitle">Average monthly INR pay (active employees)</p>
            </div>
          </div>
          {departments.length === 0 ? (
            <EmptyState title="No salary data yet" description="Create departments and employees to view averages." />
          ) : (
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer>
                <BarChart data={departments} margin={{ top: 8, right: 12, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="departmentName"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    tickFormatter={(name) => (name.length > 10 ? `${name.slice(0, 10)}…` : name)}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={formatINRShort} />
                  <Tooltip formatter={(val) => [formatINR(val), 'Avg Monthly Salary']} />
                  <Bar dataKey="averageSalary" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Line Chart: Joining Trends */}
      <div className="card mb-6">
        <div className="card-header">
          <div>
            <h2 className="card-title">Monthly Employee Joining Trends</h2>
            <p className="card-subtitle">Historical onboarding count grouped by month</p>
          </div>
        </div>
        {trends.length === 0 ? (
          <EmptyState title="No joining trends yet" description="Employee joining history will appear here automatically." />
        ) : (
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <LineChart data={trends} margin={{ top: 10, right: 20, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(val) => [`${val} joined`, 'Employees']} />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#10B981' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Bottom Split: Recently Added Employees + Department Overview */}
      <div className="dashboard-split">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recently Added Employees</h2>
              <p className="card-subtitle">Latest workforce records</p>
            </div>
            <Link to="/admin/employees" className="btn btn-secondary btn-sm">
              View All
              <ArrowRight size={14} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <EmptyState
              title="No employees added yet"
              description="Get started by adding your first employee."
              action={
                <Link to="/admin/employees/new" className="btn btn-primary btn-sm">
                  <UserPlus size={15} />
                  Add Employee
                </Link>
              }
            />
          ) : (
            <div className="table-container">
              <table className="data-table" style={{ minWidth: 520 }}>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <Link to={`/admin/employees/${emp.id}`} className="emp-cell">
                          <InitialsAvatar name={emp.fullName} size={34} />
                          <div>
                            <div className="emp-cell-name">{emp.fullName}</div>
                            <div className="emp-cell-sub">{emp.employeeCode} • {emp.designation}</div>
                          </div>
                        </Link>
                      </td>
                      <td>{emp.departmentName}</td>
                      <td>{formatDate(emp.joiningDate)}</td>
                      <td>
                        <StatusBadge status={emp.employmentStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Department Overview</h2>
              <p className="card-subtitle">Headcount and active monthly payroll</p>
            </div>
            <Link to="/admin/departments" className="btn btn-secondary btn-sm">
              Manage
            </Link>
          </div>
          {departments.length === 0 ? (
            <EmptyState title="No departments yet" description="Create departments to organize your team." />
          ) : (
            <div className="flex-col gap-3">
              {departments.map((d, idx) => (
                <div
                  key={d.departmentId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '11px 14px',
                    borderRadius: 'var(--radius-sm)',
                    background: '#F8FAFC',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: CHART_COLORS[idx % CHART_COLORS.length],
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div className="font-semibold text-sm" style={{ color: 'var(--color-text)' }}>
                        {d.departmentName}
                      </div>
                      <div className="text-xs text-muted">
                        {d.employeeCount} total • {d.activeEmployeeCount} active
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-sm tabular-nums" style={{ color: 'var(--color-navy)' }}>
                      {formatINR(d.totalSalaryExpenditure)}
                    </div>
                    <div className="text-xs text-muted">Avg {formatINR(d.averageSalary)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
