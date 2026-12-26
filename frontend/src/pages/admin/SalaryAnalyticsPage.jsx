import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarRange,
  IndianRupee,
  Info,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'react-toastify';
import { salaryService } from '../../services/salaryService';
import { departmentService } from '../../services/departmentService';
import StatCard from '../../components/StatCard';
import InitialsAvatar from '../../components/InitialsAvatar';
import { CardSkeleton, TableSkeleton } from '../../components/LoadingSkeleton';
import EmptyState from '../../components/EmptyState';
import { extractApiError, formatINR, formatINRShort } from '../../utils/formatters';

export default function SalaryAnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [deptSalaries, setDeptSalaries] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [employeeRows, setEmployeeRows] = useState([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        const [statsRes, deptWiseRes, deptListRes, empRes] = await Promise.all([
          salaryService.getStatistics(),
          salaryService.getDepartmentWise(),
          departmentService.list(),
          salaryService.getEmployeeSalaries(),
        ]);
        setStats(statsRes);
        setDeptSalaries(deptWiseRes || []);
        setDepartments(deptListRes || []);
        setEmployeeRows(empRes || []);
      } catch (error) {
        toast.error(extractApiError(error, 'Failed to load salary analytics.'));
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, []);

  const handleFilterChange = useCallback(async (deptId) => {
    setSelectedDept(deptId);
    setTableLoading(true);
    try {
      const rows = await salaryService.getEmployeeSalaries(deptId || undefined);
      setEmployeeRows(rows || []);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to filter employee salaries.'));
    } finally {
      setTableLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Salary Analytics</h1>
            <p className="page-subtitle">Active payroll metrics calculated with SQL aggregations</p>
          </div>
        </div>
        <CardSkeleton count={5} />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Salary Analytics</h1>
          <p className="page-subtitle">
            Compensation insights across {stats?.activeEmployeeCount ?? 0} active employee(s) in INR (₹)
          </p>
        </div>
      </div>

      {/* Calculation Method Banner */}
      <div className="alert-box alert-info mb-6">
        <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
        <span>
          {stats?.calculationNote ||
            'All salary figures are computed exclusively from ACTIVE employees using BigDecimal precision and SQL aggregate queries (COUNT, SUM, AVG, MAX, MIN, GROUP BY).'}
        </span>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid mb-6">
        <StatCard
          label="Total Monthly Expenditure"
          value={formatINR(stats?.totalMonthlyExpenditure)}
          hint="Active employees / month"
          icon={Wallet}
          variant="blue"
        />
        <StatCard
          label="Estimated Annual Expenditure"
          value={formatINR(stats?.estimatedAnnualExpenditure)}
          hint="Monthly total × 12"
          icon={CalendarRange}
          variant="navy"
        />
        <StatCard
          label="Average Monthly Salary"
          value={formatINR(stats?.averageMonthlySalary)}
          hint="Mean across active staff"
          icon={IndianRupee}
          variant="purple"
        />
        <StatCard
          label="Highest Monthly Salary"
          value={formatINR(stats?.highestMonthlySalary)}
          hint="Maximum active pay"
          icon={TrendingUp}
          variant="emerald"
        />
        <StatCard
          label="Lowest Monthly Salary"
          value={formatINR(stats?.lowestMonthlySalary)}
          hint="Minimum active pay"
          icon={TrendingDown}
          variant="warning"
        />
      </div>

      {/* Charts */}
      <div className="charts-grid mb-6">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Department-wise Expenditure</h2>
              <p className="card-subtitle">Total monthly salary spend per department</p>
            </div>
          </div>
          {deptSalaries.length === 0 ? (
            <EmptyState title="No department data" />
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={deptSalaries} margin={{ top: 8, right: 12, left: 0, bottom: 18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="departmentName"
                    tick={{ fontSize: 11, fill: '#64748B' }}
                    tickFormatter={(v) => (v.length > 10 ? `${v.slice(0, 10)}…` : v)}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} tickFormatter={formatINRShort} />
                  <Tooltip formatter={(val) => [formatINR(val), 'Monthly Expenditure']} />
                  <Bar dataKey="totalMonthlyExpenditure" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={44} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Salary Distribution</h2>
              <p className="card-subtitle">Active employees grouped by monthly pay bracket</p>
            </div>
          </div>
          {!stats?.salaryDistribution?.length ? (
            <EmptyState title="No distribution data" />
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={stats.salaryDistribution} margin={{ top: 8, right: 12, left: 0, bottom: 18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="rangeLabel" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip formatter={(val) => [`${val} employees`, 'Count']} />
                  <Bar dataKey="count" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Department-wise Summary Table */}
      <div className="card mb-6">
        <div className="card-header">
          <div>
            <h2 className="card-title">Department-wise Compensation Breakdown</h2>
            <p className="card-subtitle">Aggregated monthly &amp; annual payroll per department</p>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Active Staff</th>
                <th>Monthly Expenditure</th>
                <th>Est. Annual</th>
                <th>Average Salary</th>
                <th>Highest</th>
                <th>Lowest</th>
              </tr>
            </thead>
            <tbody>
              {deptSalaries.map((d) => (
                <tr key={d.departmentId}>
                  <td className="font-semibold" style={{ color: 'var(--color-text)' }}>
                    {d.departmentName}
                  </td>
                  <td className="tabular-nums">{d.activeEmployees} / {d.totalEmployees}</td>
                  <td className="font-semibold tabular-nums" style={{ color: 'var(--color-navy)' }}>
                    {formatINR(d.totalMonthlyExpenditure)}
                  </td>
                  <td className="tabular-nums">{formatINR(d.estimatedAnnualExpenditure)}</td>
                  <td className="tabular-nums">{formatINR(d.averageMonthlySalary)}</td>
                  <td className="tabular-nums">{formatINR(d.highestMonthlySalary)}</td>
                  <td className="tabular-nums">{formatINR(d.lowestMonthlySalary)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Individual Active Employee Salaries Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Active Employee Salary Table</h2>
            <p className="card-subtitle">Sorted from highest to lowest monthly salary</p>
          </div>
          <select
            className="form-select toolbar-select"
            aria-label="Filter salary table by department"
            value={selectedDept}
            onChange={(e) => handleFilterChange(e.target.value)}
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.departmentName}
              </option>
            ))}
          </select>
        </div>

        {tableLoading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : employeeRows.length === 0 ? (
          <EmptyState title="No active employees found" description="Try selecting another department." />
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Employee Name</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Monthly Salary</th>
                  <th>Est. Annual Salary</th>
                </tr>
              </thead>
              <tbody>
                {employeeRows.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <span className="code-pill">{emp.employeeCode}</span>
                    </td>
                    <td>
                      <Link to={`/admin/employees/${emp.id}`} className="emp-cell">
                        <InitialsAvatar name={emp.fullName} size={32} />
                        <span className="emp-cell-name">{emp.fullName}</span>
                      </Link>
                    </td>
                    <td>{emp.departmentName}</td>
                    <td>{emp.designation}</td>
                    <td className="font-semibold tabular-nums" style={{ color: 'var(--color-navy)' }}>
                      {formatINR(emp.salary)}
                    </td>
                    <td className="tabular-nums">{formatINR(Number(emp.salary || 0) * 12)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
