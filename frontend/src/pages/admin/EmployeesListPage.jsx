import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { employeeService } from '../../services/employeeService';
import { departmentService } from '../../services/departmentService';
import { useDebounce } from '../../hooks/useDebounce';
import InitialsAvatar from '../../components/InitialsAvatar';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import { TableSkeleton } from '../../components/LoadingSkeleton';
import { extractApiError, formatDate, formatINR } from '../../utils/formatters';

export default function EmployeesListPage() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [departmentId, setDepartmentId] = useState('');
  const [status, setStatus] = useState('');
  const [sortOption, setSortOption] = useState('createdAt:desc');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [meta, setMeta] = useState({ totalElements: 0, totalPages: 0, first: true, last: true });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    departmentService
      .list()
      .then((res) => setDepartments(res || []))
      .catch(() => {});
  }, []);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const [sortBy, sortDir] = sortOption.split(':');
      const data = await employeeService.list({
        search: debouncedSearch,
        departmentId,
        status,
        sortBy,
        sortDir,
        page,
        size,
      });
      setEmployees(data.content || []);
      setMeta({
        totalElements: data.totalElements ?? 0,
        totalPages: data.totalPages ?? 0,
        first: Boolean(data.first),
        last: Boolean(data.last),
      });
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load employees.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, departmentId, status, sortOption, page, size]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleResetFilters = () => {
    setSearch('');
    setDepartmentId('');
    setStatus('');
    setSortOption('createdAt:desc');
    setPage(0);
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const [sortBy, sortDir] = sortOption.split(':');
      await employeeService.exportCsv({
        search: debouncedSearch,
        departmentId,
        status,
        sortBy,
        sortDir,
      });
      toast.success('Employee records exported as CSV.');
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to export CSV.'));
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await employeeService.remove(deleteTarget.id);
      toast.success(`${deleteTarget.fullName} was deleted successfully.`);
      setDeleteTarget(null);
      if (employees.length === 1 && page > 0) {
        setPage((p) => p - 1);
      } else {
        fetchEmployees();
      }
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to delete employee.'));
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(search || departmentId || status || sortOption !== 'createdAt:desc');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">
            Manage your workforce directory ({meta.totalElements} record{meta.totalElements === 1 ? '' : 's'})
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button type="button" className="btn btn-secondary" onClick={handleExportCsv} disabled={exporting}>
            {exporting ? <span className="spinner" style={{ borderTopColor: 'var(--color-navy)' }} /> : <Download size={16} />}
            Export CSV
          </button>
          <Link to="/admin/employees/new" className="btn btn-primary">
            <UserPlus size={16} />
            Add Employee
          </Link>
        </div>
      </div>

      <div className="card">
        {/* Search & Filter Toolbar */}
        <div className="toolbar">
          <div className="input-with-icon toolbar-search">
            <span className="input-icon-left">
              <Search size={16} />
            </span>
            <input
              type="text"
              className="form-input"
              placeholder="Search by name, EMP ID, or email…"
              aria-label="Search employees"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
          </div>

          <select
            className="form-select toolbar-select"
            aria-label="Filter by department"
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.departmentName}
              </option>
            ))}
          </select>

          <select
            className="form-select toolbar-select"
            aria-label="Filter by status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <select
            className="form-select toolbar-select"
            aria-label="Sort employees"
            value={sortOption}
            onChange={(e) => {
              setSortOption(e.target.value);
              setPage(0);
            }}
          >
            <option value="createdAt:desc">Newest Added</option>
            <option value="name:asc">Name (A–Z)</option>
            <option value="name:desc">Name (Z–A)</option>
            <option value="salary:desc">Salary (High → Low)</option>
            <option value="salary:asc">Salary (Low → High)</option>
            <option value="joiningDate:desc">Joining Date (Latest)</option>
            <option value="joiningDate:asc">Joining Date (Oldest)</option>
            <option value="employeeCode:asc">Employee ID (Asc)</option>
          </select>

          {hasFilters && (
            <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
              <RotateCcw size={15} />
              Reset
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <TableSkeleton rows={6} cols={8} />
        ) : employees.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No employees found"
            description={
              hasFilters
                ? 'Try adjusting or clearing your search and filter criteria.'
                : 'Start building your organization by adding your first employee.'
            }
            action={
              hasFilters ? (
                <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                  Clear All Filters
                </button>
              ) : (
                <Link to="/admin/employees/new" className="btn btn-primary">
                  <UserPlus size={16} />
                  Add Employee
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Employee Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Monthly Salary</th>
                    <th>Joining Date</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <span className="code-pill">{emp.employeeCode}</span>
                      </td>
                      <td>
                        <div className="emp-cell">
                          <InitialsAvatar name={emp.fullName} size={34} />
                          <div>
                            <div className="emp-cell-name">{emp.fullName}</div>
                            {emp.hasUserAccount && (
                              <span className="text-xs" style={{ color: emp.userEnabled ? '#047857' : '#B91C1C' }}>
                                Login {emp.userEnabled ? 'Enabled' : 'Disabled'}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{emp.email}</td>
                      <td className="tabular-nums">{emp.phoneNumber}</td>
                      <td>{emp.departmentName}</td>
                      <td>{emp.designation}</td>
                      <td className="font-semibold tabular-nums" style={{ color: 'var(--color-navy)' }}>
                        {formatINR(emp.salary)}
                      </td>
                      <td>{formatDate(emp.joiningDate)}</td>
                      <td>
                        <StatusBadge status={emp.employmentStatus} />
                      </td>
                      <td>
                        <div className="flex gap-1" style={{ justifyContent: 'flex-end' }}>
                          <Link
                            to={`/admin/employees/${emp.id}`}
                            className="icon-btn view"
                            title="View details"
                            aria-label={`View ${emp.fullName}`}
                          >
                            <Eye size={15} />
                          </Link>
                          <Link
                            to={`/admin/employees/${emp.id}/edit`}
                            className="icon-btn edit"
                            title="Edit employee"
                            aria-label={`Edit ${emp.fullName}`}
                          >
                            <Pencil size={15} />
                          </Link>
                          <button
                            type="button"
                            className="icon-btn delete"
                            title="Delete employee"
                            aria-label={`Delete ${emp.fullName}`}
                            onClick={() => setDeleteTarget(emp)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="pagination-bar">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="pagination-info">
                  Showing {page * size + 1}–{Math.min((page + 1) * size, meta.totalElements)} of {meta.totalElements}
                </span>
                <select
                  className="form-select"
                  aria-label="Rows per page"
                  style={{ width: 'auto', padding: '5px 10px', fontSize: '0.82rem' }}
                  value={size}
                  onChange={(e) => {
                    setSize(Number(e.target.value));
                    setPage(0);
                  }}
                >
                  <option value={5}>5 per page</option>
                  <option value={10}>10 per page</option>
                  <option value={20}>20 per page</option>
                </select>
              </div>

              <div className="pagination-controls">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={meta.first || page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>
                <span className="text-sm font-medium" style={{ padding: '0 6px' }}>
                  Page {meta.totalPages === 0 ? 0 : page + 1} of {meta.totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={meta.last || page + 1 >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Employee"
        message={
          deleteTarget ? (
            <>
              Are you sure you want to permanently delete <strong>{deleteTarget.fullName}</strong>{' '}
              ({deleteTarget.employeeCode})?
              {deleteTarget.hasUserAccount && (
                <p className="mt-2 text-xs" style={{ color: 'var(--color-error)' }}>
                  Their associated login account ({deleteTarget.email}) will also be permanently removed.
                </p>
              )}
            </>
          ) : null
        }
        confirmLabel="Delete Employee"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
