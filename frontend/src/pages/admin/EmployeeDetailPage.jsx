import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  KeyRound,
  Pencil,
  ShieldCheck,
  ShieldOff,
  Trash2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { employeeService } from '../../services/employeeService';
import { userService } from '../../services/userService';
import InitialsAvatar from '../../components/InitialsAvatar';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import Modal from '../../components/Modal';
import { extractApiError, formatDate, formatINR } from '../../utils/formatters';

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountPassword, setAccountPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountError, setAccountError] = useState('');
  const [savingAccount, setSavingAccount] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const loadEmployee = useCallback(async () => {
    setLoading(true);
    try {
      const data = await employeeService.getById(id);
      setEmployee(data);
    } catch (error) {
      toast.error(extractApiError(error, 'Employee not found.'));
      navigate('/admin/employees', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadEmployee();
  }, [loadEmployee]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await employeeService.remove(id);
      toast.success('Employee deleted successfully.');
      navigate('/admin/employees', { replace: true });
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to delete employee.'));
      setDeleting(false);
    }
  };

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setAccountError('');
    if (!accountPassword || accountPassword.length < 8) {
      setAccountError('Password must be at least 8 characters long.');
      return;
    }
    if (accountPassword !== confirmPassword) {
      setAccountError('Passwords do not match.');
      return;
    }

    setSavingAccount(true);
    try {
      await userService.createEmployeeAccount(employee.id, accountPassword);
      toast.success('Employee login account created successfully.');
      setAccountModalOpen(false);
      setAccountPassword('');
      setConfirmPassword('');
      await loadEmployee();
    } catch (error) {
      setAccountError(extractApiError(error, 'Could not create login account.'));
    } finally {
      setSavingAccount(false);
    }
  };

  const handleToggleAccount = async () => {
    if (!employee?.userId) return;
    setTogglingStatus(true);
    try {
      const nextEnabled = !employee.userEnabled;
      await userService.updateStatus(employee.userId, nextEnabled);
      toast.success(`Login account ${nextEnabled ? 'activated' : 'deactivated'}.`);
      await loadEmployee();
    } catch (error) {
      toast.error(extractApiError(error, 'Could not update account status.'));
    } finally {
      setTogglingStatus(false);
    }
  };

  if (loading || !employee) {
    return (
      <div className="card" style={{ padding: 48, textAlign: 'center' }}>
        <div className="spinner-dark" style={{ margin: '0 auto 12px' }} />
        <p className="text-muted text-sm">Loading employee profile…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employee Profile</h1>
          <p className="page-subtitle">Complete record for {employee.employeeCode}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link to="/admin/employees" className="btn btn-secondary">
            <ArrowLeft size={16} />
            Back to Directory
          </Link>
          <Link to={`/admin/employees/${employee.id}/edit`} className="btn btn-primary">
            <Pencil size={16} />
            Edit Employee
          </Link>
          <button type="button" className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>

      {/* Header Profile Card */}
      <div className="card mb-6 flex items-center justify-between gap-6 flex-wrap">
        <div className="flex items-center gap-4">
          <InitialsAvatar name={employee.fullName} size={68} />
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700 }}>{employee.fullName}</h2>
              <StatusBadge status={employee.employmentStatus} />
            </div>
            <p className="text-muted text-sm mt-1">
              {employee.designation} • {employee.departmentName}
            </p>
            <div className="mt-2">
              <span className="code-pill">{employee.employeeCode}</span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs text-muted uppercase">Monthly Compensation</div>
          <div className="font-bold tabular-nums" style={{ fontSize: '1.65rem', color: 'var(--color-navy)' }}>
            {formatINR(employee.salary)}
          </div>
          <div className="text-xs text-muted tabular-nums">
            Est. Annual: {formatINR(Number(employee.salary || 0) * 12)}
          </div>
        </div>
      </div>

      {/* Details Grid */}
      <div className="card mb-6">
        <h3 className="card-title mb-4">Personal &amp; Employment Information</h3>
        <div className="info-grid">
          <div className="info-item">
            <div className="info-label">Employee ID</div>
            <div className="info-value">{employee.employeeCode}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Email Address</div>
            <div className="info-value">{employee.email}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Phone Number</div>
            <div className="info-value tabular-nums">{employee.phoneNumber}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Gender</div>
            <div className="info-value">
              {employee.gender ? employee.gender.replaceAll('_', ' ') : 'Not specified'}
            </div>
          </div>
          <div className="info-item">
            <div className="info-label">Department</div>
            <div className="info-value">{employee.departmentName}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Designation</div>
            <div className="info-value">{employee.designation}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Joining Date</div>
            <div className="info-value">{formatDate(employee.joiningDate)}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Employment Status</div>
            <div className="info-value">
              <StatusBadge status={employee.employmentStatus} />
            </div>
          </div>
          <div className="info-item" style={{ gridColumn: '1 / -1' }}>
            <div className="info-label">Address</div>
            <div className="info-value">{employee.address || 'No address recorded'}</div>
          </div>
        </div>
      </div>

      {/* Login Account Card */}
      <div className="card">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h3 className="card-title flex items-center gap-2">
              <KeyRound size={18} color="#2563EB" />
              Portal Login Account
            </h3>
            <p className="card-subtitle mt-1">
              {employee.hasUserAccount
                ? `Linked to ${employee.email} with role ${employee.userRole}.`
                : 'This employee does not have a login account yet.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {employee.hasUserAccount ? (
              <>
                <StatusBadge status={employee.userEnabled} />
                <button
                  type="button"
                  className={`btn ${employee.userEnabled ? 'btn-danger' : 'btn-emerald'} btn-sm`}
                  disabled={togglingStatus}
                  onClick={handleToggleAccount}
                >
                  {employee.userEnabled ? <ShieldOff size={15} /> : <ShieldCheck size={15} />}
                  {employee.userEnabled ? 'Deactivate Account' : 'Activate Account'}
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setAccountError('');
                  setAccountModalOpen(true);
                }}
              >
                <KeyRound size={15} />
                Create Login Account
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Create Login Account Modal */}
      <Modal
        isOpen={accountModalOpen}
        onClose={() => !savingAccount && setAccountModalOpen(false)}
        title={`Create Login Account — ${employee.fullName}`}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={savingAccount}
              onClick={() => setAccountModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="create-account-form"
              className="btn btn-primary"
              disabled={savingAccount}
            >
              {savingAccount && <span className="spinner" />}
              Create Account
            </button>
          </>
        }
      >
        <form id="create-account-form" onSubmit={handleCreateAccount} className="flex-col gap-4">
          <p className="text-sm text-muted">
            Login email: <strong>{employee.email}</strong> (Role: EMPLOYEE)
          </p>
          {accountError && <div className="alert-box alert-error">{accountError}</div>}
          <div className="form-group">
            <label htmlFor="modal-pwd" className="form-label">Password</label>
            <input
              id="modal-pwd"
              type="password"
              className="form-input"
              placeholder="Minimum 8 characters"
              value={accountPassword}
              onChange={(e) => setAccountPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="modal-confirm-pwd" className="form-label">Confirm Password</label>
            <input
              id="modal-confirm-pwd"
              type="password"
              className="form-input"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={confirmDelete}
        title="Delete Employee"
        message={
          <>
            Permanently delete <strong>{employee.fullName}</strong> ({employee.employeeCode})?
            {employee.hasUserAccount && ' Their associated login account will also be removed.'}
          </>
        }
        confirmLabel="Delete Employee"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setConfirmDelete(false)}
      />
    </div>
  );
}
