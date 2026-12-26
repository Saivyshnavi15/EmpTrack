import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, KeyRound, Save, UserPlus } from 'lucide-react';
import { toast } from 'react-toastify';
import { employeeService } from '../../services/employeeService';
import { departmentService } from '../../services/departmentService';
import { extractApiError, extractValidationErrors, getTodayISO } from '../../utils/formatters';
import { validateEmployeeForm } from '../../utils/validators';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  gender: '',
  departmentId: '',
  designation: '',
  salary: '',
  joiningDate: getTodayISO(),
  employmentStatus: 'ACTIVE',
  address: '',
  createLoginAccount: false,
  accountPassword: '',
  confirmAccountPassword: '',
};

export default function EmployeeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [employeeCode, setEmployeeCode] = useState('');
  const [departments, setDepartments] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    departmentService
      .list()
      .then((res) => setDepartments(res || []))
      .catch(() => toast.error('Could not load departments.'));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    employeeService
      .getById(id)
      .then((emp) => {
        setEmployeeCode(emp.employeeCode);
        setForm({
          firstName: emp.firstName || '',
          lastName: emp.lastName || '',
          email: emp.email || '',
          phoneNumber: emp.phoneNumber || '',
          gender: emp.gender || '',
          departmentId: emp.departmentId ? String(emp.departmentId) : '',
          designation: emp.designation || '',
          salary: emp.salary !== null && emp.salary !== undefined ? String(emp.salary) : '',
          joiningDate: emp.joiningDate || '',
          employmentStatus: emp.employmentStatus || 'ACTIVE',
          address: emp.address || '',
          createLoginAccount: false,
          accountPassword: '',
          confirmAccountPassword: '',
        });
      })
      .catch((error) => {
        toast.error(extractApiError(error, 'Employee not found.'));
        navigate('/admin/employees', { replace: true });
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate]);

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientErrors = validateEmployeeForm(form, isEdit);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      toast.warning('Please fix the highlighted validation errors.');
      return;
    }

    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phoneNumber: form.phoneNumber.trim(),
      gender: form.gender || null,
      departmentId: Number(form.departmentId),
      designation: form.designation.trim(),
      salary: Number(form.salary),
      joiningDate: form.joiningDate,
      employmentStatus: form.employmentStatus,
      address: form.address.trim() || null,
    };

    if (!isEdit && form.createLoginAccount) {
      payload.createLoginAccount = true;
      payload.accountPassword = form.accountPassword;
    }

    setSubmitting(true);
    try {
      if (isEdit) {
        await employeeService.update(id, payload);
        toast.success('Employee details updated successfully.');
        navigate(`/admin/employees/${id}`);
      } else {
        const created = await employeeService.create(payload);
        toast.success(`Employee ${created.employeeCode} added successfully!`);
        navigate(`/admin/employees/${created.id}`);
      }
    } catch (error) {
      const serverFieldErrors = extractValidationErrors(error);
      if (Object.keys(serverFieldErrors).length > 0) {
        setErrors(serverFieldErrors);
      }
      toast.error(extractApiError(error, isEdit ? 'Failed to update employee.' : 'Failed to create employee.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="card" style={{ padding: 48, textAlign: 'center' }}>
        <div className="spinner-dark" style={{ margin: '0 auto 12px' }} />
        <p className="text-muted text-sm">Loading employee details…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{isEdit ? `Edit Employee (${employeeCode})` : 'Add New Employee'}</h1>
          <p className="page-subtitle">
            {isEdit
              ? 'Update employee record details. Changing the email automatically syncs their login account.'
              : 'Employee code (e.g., EMP021) is generated automatically and guaranteed unique.'}
          </p>
        </div>
        <Link to={isEdit ? `/admin/employees/${id}` : '/admin/employees'} className="btn btn-secondary">
          <ArrowLeft size={16} />
          Back
        </Link>
      </div>

      <form onSubmit={handleSubmit} noValidate className="card" style={{ maxWidth: 920 }}>
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="emp-code" className="form-label">Employee ID</label>
            <input
              id="emp-code"
              type="text"
              className="form-input"
              value={isEdit ? employeeCode : 'Auto-generated (e.g., EMP021)'}
              disabled
            />
          </div>

          <div className="form-group">
            <label htmlFor="emp-status" className="form-label">
              Employment Status<span className="required-star">*</span>
            </label>
            <select
              id="emp-status"
              className={`form-select ${errors.employmentStatus ? 'invalid' : ''}`}
              value={form.employmentStatus}
              onChange={(e) => updateField('employmentStatus', e.target.value)}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
            {errors.employmentStatus && <span className="form-error">{errors.employmentStatus}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-firstName" className="form-label">
              First Name<span className="required-star">*</span>
            </label>
            <input
              id="emp-firstName"
              type="text"
              placeholder="e.g., Aarav"
              className={`form-input ${errors.firstName ? 'invalid' : ''}`}
              value={form.firstName}
              onChange={(e) => updateField('firstName', e.target.value)}
            />
            {errors.firstName && <span className="form-error">{errors.firstName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-lastName" className="form-label">
              Last Name<span className="required-star">*</span>
            </label>
            <input
              id="emp-lastName"
              type="text"
              placeholder="e.g., Sharma"
              className={`form-input ${errors.lastName ? 'invalid' : ''}`}
              value={form.lastName}
              onChange={(e) => updateField('lastName', e.target.value)}
            />
            {errors.lastName && <span className="form-error">{errors.lastName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-email" className="form-label">
              Email Address<span className="required-star">*</span>
            </label>
            <input
              id="emp-email"
              type="email"
              placeholder="name@company.com"
              className={`form-input ${errors.email ? 'invalid' : ''}`}
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-phone" className="form-label">
              Phone Number<span className="required-star">*</span>
            </label>
            <input
              id="emp-phone"
              type="tel"
              maxLength={10}
              placeholder="10-digit mobile number"
              className={`form-input ${errors.phoneNumber ? 'invalid' : ''}`}
              value={form.phoneNumber}
              onChange={(e) => updateField('phoneNumber', e.target.value.replace(/\D/g, ''))}
            />
            {errors.phoneNumber && <span className="form-error">{errors.phoneNumber}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-gender" className="form-label">Gender (Optional)</label>
            <select
              id="emp-gender"
              className="form-select"
              value={form.gender}
              onChange={(e) => updateField('gender', e.target.value)}
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
              <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="emp-dept" className="form-label">
              Department<span className="required-star">*</span>
            </label>
            <select
              id="emp-dept"
              className={`form-select ${errors.departmentId ? 'invalid' : ''}`}
              value={form.departmentId}
              onChange={(e) => updateField('departmentId', e.target.value)}
            >
              <option value="">Select department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.departmentName}
                </option>
              ))}
            </select>
            {errors.departmentId && <span className="form-error">{errors.departmentId}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-designation" className="form-label">
              Designation<span className="required-star">*</span>
            </label>
            <input
              id="emp-designation"
              type="text"
              placeholder="e.g., Senior Software Engineer"
              className={`form-input ${errors.designation ? 'invalid' : ''}`}
              value={form.designation}
              onChange={(e) => updateField('designation', e.target.value)}
            />
            {errors.designation && <span className="form-error">{errors.designation}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-salary" className="form-label">
              Monthly Salary (₹ INR)<span className="required-star">*</span>
            </label>
            <input
              id="emp-salary"
              type="number"
              step="0.01"
              min="1"
              placeholder="e.g., 65000"
              className={`form-input ${errors.salary ? 'invalid' : ''}`}
              value={form.salary}
              onChange={(e) => updateField('salary', e.target.value)}
            />
            {errors.salary && <span className="form-error">{errors.salary}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-joiningDate" className="form-label">
              Joining Date<span className="required-star">*</span>
            </label>
            <input
              id="emp-joiningDate"
              type="date"
              max={getTodayISO()}
              className={`form-input ${errors.joiningDate ? 'invalid' : ''}`}
              value={form.joiningDate}
              onChange={(e) => updateField('joiningDate', e.target.value)}
            />
            {errors.joiningDate && <span className="form-error">{errors.joiningDate}</span>}
          </div>

          <div className="form-group full-span">
            <label htmlFor="emp-address" className="form-label">Address (Optional)</label>
            <textarea
              id="emp-address"
              rows={3}
              placeholder="Street, city, state"
              className={`form-textarea ${errors.address ? 'invalid' : ''}`}
              value={form.address}
              onChange={(e) => updateField('address', e.target.value)}
            />
            {errors.address && <span className="form-error">{errors.address}</span>}
          </div>

          {/* Optional Login Account Creation (Add mode only) */}
          {!isEdit && (
            <div
              className="full-span"
              style={{
                padding: 18,
                borderRadius: 'var(--radius-sm)',
                background: '#F8FAFC',
                border: '1px solid var(--color-border)',
              }}
            >
              <label className="flex items-center gap-2 font-semibold text-sm" style={{ cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.createLoginAccount}
                  onChange={(e) => updateField('createLoginAccount', e.target.checked)}
                />
                <KeyRound size={16} color="#2563EB" />
                Create an EMPLOYEE self-service login account for this employee
              </label>
              <p className="text-xs text-muted mt-1">
                Their email address will be used as the username, hashed securely with BCrypt on the backend.
              </p>

              {form.createLoginAccount && (
                <div className="form-grid mt-4">
                  <div className="form-group">
                    <label htmlFor="emp-acc-pwd" className="form-label">
                      Temporary Password<span className="required-star">*</span>
                    </label>
                    <input
                      id="emp-acc-pwd"
                      type="password"
                      placeholder="Minimum 8 characters"
                      className={`form-input ${errors.accountPassword ? 'invalid' : ''}`}
                      value={form.accountPassword}
                      onChange={(e) => updateField('accountPassword', e.target.value)}
                    />
                    {errors.accountPassword && <span className="form-error">{errors.accountPassword}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="emp-acc-confirm" className="form-label">
                      Confirm Password<span className="required-star">*</span>
                    </label>
                    <input
                      id="emp-acc-confirm"
                      type="password"
                      placeholder="Re-enter password"
                      className={`form-input ${errors.confirmAccountPassword ? 'invalid' : ''}`}
                      value={form.confirmAccountPassword}
                      onChange={(e) => updateField('confirmAccountPassword', e.target.value)}
                    />
                    {errors.confirmAccountPassword && (
                      <span className="form-error">{errors.confirmAccountPassword}</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6" style={{ justifyContent: 'flex-end' }}>
          <Link to={isEdit ? `/admin/employees/${id}` : '/admin/employees'} className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? (
              <span className="spinner" />
            ) : isEdit ? (
              <Save size={16} />
            ) : (
              <UserPlus size={16} />
            )}
            {isEdit ? 'Save Changes' : 'Add Employee'}
          </button>
        </div>
      </form>
    </div>
  );
}
