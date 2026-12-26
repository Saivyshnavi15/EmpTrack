import { useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';
import { authService } from '../services/authService';
import { extractApiError, extractValidationErrors } from '../utils/formatters';
import { evaluatePasswordStrength } from '../utils/validators';

export default function ChangePasswordPage() {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const strength = evaluatePasswordStrength(form.newPassword);

  const validate = () => {
    const next = {};
    if (!form.currentPassword) next.currentPassword = 'Current password is required.';
    if (!form.newPassword) {
      next.newPassword = 'New password is required.';
    } else if (form.newPassword.length < 8) {
      next.newPassword = 'New password must be at least 8 characters long.';
    } else if (form.newPassword === form.currentPassword) {
      next.newPassword = 'New password must be different from your current password.';
    }
    if (!form.confirmPassword) {
      next.confirmPassword = 'Please confirm your new password.';
    } else if (form.confirmPassword !== form.newPassword) {
      next.confirmPassword = 'New password and confirm password do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await authService.changePassword(form);
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setStatusMessage({ type: 'success', text: res.message || 'Password updated successfully.' });
      toast.success('Password changed successfully.');
    } catch (error) {
      const fieldErrs = extractValidationErrors(error);
      if (Object.keys(fieldErrs).length) setErrors(fieldErrs);
      const msg = extractApiError(error, 'Failed to change password.');
      setStatusMessage({ type: 'error', text: msg });
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const renderField = (key, label, placeholder, toggleKey) => (
    <div className="form-group">
      <label htmlFor={`pwd-${key}`} className="form-label">
        {label}
        <span className="required-star">*</span>
      </label>
      <div className="input-with-icon">
        <span className="input-icon-left">
          <KeyRound size={15} />
        </span>
        <input
          id={`pwd-${key}`}
          type={show[toggleKey] ? 'text' : 'password'}
          placeholder={placeholder}
          style={{ paddingRight: 42 }}
          className={`form-input ${errors[key] ? 'invalid' : ''}`}
          value={form[key]}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, [key]: e.target.value }));
            if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
          }}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShow((prev) => ({ ...prev, [toggleKey]: !prev[toggleKey] }))}
          aria-label={show[toggleKey] ? `Hide ${label}` : `Show ${label}`}
        >
          {show[toggleKey] ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
      {errors[key] && <span className="form-error">{errors[key]}</span>}
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Change Password</h1>
          <p className="page-subtitle">Keep your EmpTrack account secure with a strong password.</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        {statusMessage && (
          <div
            className={`alert-box ${statusMessage.type === 'success' ? 'alert-success' : 'alert-error'} mb-4`}
            role="alert"
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            ) : (
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="flex-col gap-4">
          {renderField('currentPassword', 'Current Password', 'Enter your current password', 'current')}

          <div>
            {renderField('newPassword', 'New Password', 'Minimum 8 characters', 'next')}
            {form.newPassword && (
              <div className="mt-2">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-muted">Password strength</span>
                  <span style={{ color: strength.color, fontWeight: 600 }}>{strength.label}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      style={{
                        height: 5,
                        borderRadius: 4,
                        backgroundColor: strength.score >= level ? strength.color : '#E2E8F0',
                        transition: 'background-color 0.2s ease',
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {renderField('confirmPassword', 'Confirm New Password', 'Re-enter your new password', 'confirm')}

          <div className="alert-box alert-info mt-2">
            <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              Use at least 8 characters combining uppercase, lowercase, numbers, and symbols for maximum protection.
            </span>
          </div>

          <div className="flex gap-3 mt-2">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting && <span className="spinner" />}
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
