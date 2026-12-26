import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { toast } from 'react-toastify';
import { departmentService } from '../../services/departmentService';
import { useDebounce } from '../../hooks/useDebounce';
import Modal from '../../components/Modal';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import InitialsAvatar from '../../components/InitialsAvatar';
import StatusBadge from '../../components/StatusBadge';
import { extractApiError, extractValidationErrors, formatINR } from '../../utils/formatters';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [form, setForm] = useState({ departmentName: '', description: '' });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [viewDept, setViewDept] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await departmentService.list(debouncedSearch);
      setDepartments(data || []);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load departments.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    loadDepartments();
  }, [loadDepartments]);

  const openAddModal = () => {
    setEditingDept(null);
    setForm({ departmentName: '', description: '' });
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    setForm({
      departmentName: dept.departmentName || '',
      description: dept.description || '',
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.departmentName.trim()) {
      errs.departmentName = 'Department name is required.';
    } else if (form.departmentName.trim().length < 2) {
      errs.departmentName = 'Department name must be at least 2 characters.';
    }
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        departmentName: form.departmentName.trim(),
        description: form.description.trim() || null,
      };
      if (editingDept) {
        await departmentService.update(editingDept.id, payload);
        toast.success('Department updated successfully.');
      } else {
        await departmentService.create(payload);
        toast.success('Department created successfully.');
      }
      setFormOpen(false);
      await loadDepartments();
    } catch (error) {
      const fieldErrs = extractValidationErrors(error);
      if (Object.keys(fieldErrs).length) setFormErrors(fieldErrs);
      toast.error(extractApiError(error, 'Could not save department.'));
    } finally {
      setSaving(false);
    }
  };

  const handleViewEmployees = async (deptId) => {
    setLoadingDetail(true);
    setViewDept({ employees: [] });
    try {
      const data = await departmentService.getById(deptId);
      setViewDept(data);
    } catch (error) {
      setViewDept(null);
      toast.error(extractApiError(error, 'Could not load department employees.'));
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await departmentService.remove(deleteTarget.id);
      toast.success(`Department '${deleteTarget.departmentName}' deleted.`);
      setDeleteTarget(null);
      await loadDepartments();
    } catch (error) {
      toast.error(extractApiError(error, 'Cannot delete this department.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Departments</h1>
          <p className="page-subtitle">Organize teams, monitor headcount, and track average pay by department</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add Department
        </button>
      </div>

      <div className="card mb-6" style={{ padding: 16 }}>
        <div className="input-with-icon" style={{ maxWidth: 420 }}>
          <span className="input-icon-left">
            <Search size={16} />
          </span>
          <input
            type="text"
            className="form-input"
            placeholder="Search departments…"
            aria-label="Search departments"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="dept-grid">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="card">
              <div className="skeleton" style={{ height: 20, width: '60%', marginBottom: 12 }} />
              <div className="skeleton" style={{ height: 38, width: '100%', marginBottom: 16 }} />
              <div className="skeleton" style={{ height: 28, width: '80%' }} />
            </div>
          ))}
        </div>
      ) : departments.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Building2}
            title="No departments found"
            description="Add a department to begin assigning employees."
            action={
              <button type="button" className="btn btn-primary" onClick={openAddModal}>
                <Plus size={16} />
                Add Department
              </button>
            }
          />
        </div>
      ) : (
        <div className="dept-grid">
          {departments.map((dept) => (
            <div key={dept.id} className="card flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-3">
                    <div className="stat-icon blue" style={{ width: 40, height: 40 }}>
                      <Building2 size={18} />
                    </div>
                    <h2 className="card-title">{dept.departmentName}</h2>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className="icon-btn edit"
                      title="Edit department"
                      aria-label={`Edit ${dept.departmentName}`}
                      onClick={() => openEditModal(dept)}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn delete"
                      title="Delete department"
                      aria-label={`Delete ${dept.departmentName}`}
                      onClick={() => setDeleteTarget(dept)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-muted" style={{ minHeight: 40 }}>
                  {dept.description || 'No description provided.'}
                </p>
              </div>

              <div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                    padding: 12,
                    borderRadius: 'var(--radius-sm)',
                    background: '#F8FAFC',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div>
                    <div className="text-xs text-muted">Employees</div>
                    <div className="font-bold tabular-nums" style={{ fontSize: '1.15rem' }}>
                      {dept.employeeCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted">Avg Monthly Salary</div>
                    <div className="font-bold tabular-nums" style={{ fontSize: '1.05rem', color: 'var(--color-navy)' }}>
                      {formatINR(dept.averageSalary)}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary w-full btn-sm mt-3"
                  style={{ marginTop: 12 }}
                  onClick={() => handleViewEmployees(dept.id)}
                >
                  <Users size={15} />
                  View Employees ({dept.employeeCount})
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Department Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => !saving && setFormOpen(false)}
        title={editingDept ? 'Edit Department' : 'Add Department'}
        footer={
          <>
            <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => setFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="dept-form" className="btn btn-primary" disabled={saving}>
              {saving && <span className="spinner" />}
              {editingDept ? 'Save Changes' : 'Create Department'}
            </button>
          </>
        }
      >
        <form id="dept-form" onSubmit={handleSave} className="flex-col gap-4">
          <div className="form-group">
            <label htmlFor="dept-name" className="form-label">
              Department Name<span className="required-star">*</span>
            </label>
            <input
              id="dept-name"
              type="text"
              placeholder="e.g., Product Design"
              className={`form-input ${formErrors.departmentName ? 'invalid' : ''}`}
              value={form.departmentName}
              onChange={(e) => {
                setForm((p) => ({ ...p, departmentName: e.target.value }));
                if (formErrors.departmentName) setFormErrors((p) => ({ ...p, departmentName: '' }));
              }}
            />
            {formErrors.departmentName && <span className="form-error">{formErrors.departmentName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="dept-desc" className="form-label">Description</label>
            <textarea
              id="dept-desc"
              rows={3}
              placeholder="Brief overview of responsibilities…"
              className="form-textarea"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
        </form>
      </Modal>

      {/* View Department Employees Modal */}
      <Modal
        isOpen={Boolean(viewDept)}
        onClose={() => setViewDept(null)}
        size="lg"
        title={viewDept?.departmentName ? `${viewDept.departmentName} — Employees` : 'Department Employees'}
      >
        {loadingDetail ? (
          <div style={{ padding: 32, textAlign: 'center' }}>
            <div className="spinner-dark" style={{ margin: '0 auto 10px' }} />
            <p className="text-sm text-muted">Loading team members…</p>
          </div>
        ) : !viewDept?.employees?.length ? (
          <EmptyState
            icon={Users}
            title="No employees in this department"
            description="Assign employees to this department from the Add/Edit Employee form."
          />
        ) : (
          <div className="table-container">
            <table className="data-table" style={{ minWidth: 560 }}>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Designation</th>
                  <th>Salary</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {viewDept.employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <Link
                        to={`/admin/employees/${emp.id}`}
                        className="emp-cell"
                        onClick={() => setViewDept(null)}
                      >
                        <InitialsAvatar name={emp.fullName} size={32} />
                        <div>
                          <div className="emp-cell-name">{emp.fullName}</div>
                          <div className="emp-cell-sub">{emp.employeeCode}</div>
                        </div>
                      </Link>
                    </td>
                    <td>{emp.designation}</td>
                    <td className="font-semibold tabular-nums">{formatINR(emp.salary)}</td>
                    <td>
                      <StatusBadge status={emp.employmentStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Department"
        message={
          deleteTarget ? (
            <>
              Are you sure you want to delete <strong>{deleteTarget.departmentName}</strong>?
              {deleteTarget.employeeCount > 0 && (
                <p className="mt-2 text-xs" style={{ color: 'var(--color-error)' }}>
                  Note: This department currently has {deleteTarget.employeeCount} employee(s). Deletion is
                  blocked by the server until they are reassigned.
                </p>
              )}
            </>
          ) : null
        }
        confirmLabel="Delete Department"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
