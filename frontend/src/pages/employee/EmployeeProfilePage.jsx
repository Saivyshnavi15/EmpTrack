import { useEffect, useState } from 'react';
import { Lock, Phone, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import { profileService } from '../../services/profileService';
import InitialsAvatar from '../../components/InitialsAvatar';
import StatusBadge from '../../components/StatusBadge';
import { extractApiError, formatDate } from '../../utils/formatters';
import { isValidPhone } from '../../utils/validators';

export default function EmployeeProfilePage() {
  const [profile, setProfile] = useState(null);
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    profileService
      .getMyProfile()
      .then((res) => {
        setProfile(res);
        setPhone(res.phoneNumber || '');
      })
      .catch((error) => toast.error(extractApiError(error, 'Failed to load profile.')))
      .finally(() => setLoading(false));
  }, []);

  const handlePhoneUpdate = async (e) => {
    e.preventDefault();
    setPhoneError('');
    if (!phone.trim()) {
      setPhoneError('Phone number is required.');
      return;
    }
    if (!isValidPhone(phone)) {
      setPhoneError('Phone number must contain exactly 10 digits.');
      return;
    }

    setSaving(true);
    try {
      const updated = await profileService.updateMyPhone(phone.trim());
      setProfile(updated);
      toast.success('Phone number updated successfully.');
    } catch (error) {
      const msg = extractApiError(error, 'Failed to update phone number.');
      setPhoneError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card" style={{ padding: 48, textAlign: 'center' }}>
        <div className="spinner-dark" style={{ margin: '0 auto 12px' }} />
        <p className="text-muted text-sm">Loading your profile…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">View your employment details and update your contact phone number.</p>
        </div>
      </div>

      <div className="card mb-6" style={{ maxWidth: 860 }}>
        <div className="flex items-center gap-4 mb-6 flex-wrap">
          <InitialsAvatar name={profile?.fullName} size={64} />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{profile?.fullName}</h2>
              <StatusBadge status={profile?.employmentStatus || 'ACTIVE'} />
            </div>
            <p className="text-sm text-muted mt-1">
              {profile?.designation} • {profile?.departmentName}
            </p>
            <div className="mt-2">
              <span className="code-pill">{profile?.employeeCode}</span>
            </div>
          </div>
        </div>

        <div className="info-grid">
          <div className="info-item">
            <div className="info-label">Full Name</div>
            <div className="info-value">{profile?.fullName}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Employee ID</div>
            <div className="info-value">{profile?.employeeCode || '—'}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Email Address</div>
            <div className="info-value">{profile?.email}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Department</div>
            <div className="info-value">{profile?.departmentName}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Designation</div>
            <div className="info-value">{profile?.designation}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Joining Date</div>
            <div className="info-value">{formatDate(profile?.joiningDate)}</div>
          </div>
          <div className="info-item" style={{ gridColumn: '1 / -1' }}>
            <div className="info-label">Address</div>
            <div className="info-value">{profile?.address || 'No address on file'}</div>
          </div>
        </div>
      </div>

      {/* Editable Phone Number Card */}
      <div className="card" style={{ maxWidth: 860 }}>
        <h3 className="card-title flex items-center gap-2 mb-1">
          <Phone size={18} color="#2563EB" />
          Update Contact Number
        </h3>
        <p className="card-subtitle mb-4">
          You can update your own phone number. Other fields are managed by HR Administration.
        </p>

        <form onSubmit={handlePhoneUpdate} noValidate className="flex gap-3 flex-wrap" style={{ alignItems: 'flex-start' }}>
          <div className="form-group" style={{ flex: '1 1 260px', maxWidth: 340 }}>
            <label htmlFor="self-phone" className="sr-only">Phone Number</label>
            <input
              id="self-phone"
              type="tel"
              maxLength={10}
              placeholder="10-digit phone number"
              className={`form-input ${phoneError ? 'invalid' : ''}`}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/\D/g, ''));
                if (phoneError) setPhoneError('');
              }}
            />
            {phoneError && <span className="form-error">{phoneError}</span>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving || phone === profile?.phoneNumber}>
            {saving ? <span className="spinner" /> : <Save size={16} />}
            Save Phone Number
          </button>
        </form>

        <div className="alert-box alert-info mt-4">
          <Lock size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            For security reasons, designation, salary, department, and role changes can only be performed by an authorized HR Admin.
          </span>
        </div>
      </div>
    </div>
  );
}
