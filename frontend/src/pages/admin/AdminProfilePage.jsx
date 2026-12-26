import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';
import { profileService } from '../../services/profileService';
import InitialsAvatar from '../../components/InitialsAvatar';
import StatusBadge from '../../components/StatusBadge';
import { extractApiError, formatDate } from '../../utils/formatters';

export default function AdminProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    profileService
      .getMyProfile()
      .then((res) => setProfile(res))
      .catch((error) => toast.error(extractApiError(error, 'Could not load profile.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="card" style={{ padding: 48, textAlign: 'center' }}>
        <div className="spinner-dark" style={{ margin: '0 auto 12px' }} />
        <p className="text-muted text-sm">Loading administrator profile…</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Your administrator account information</p>
        </div>
        <Link to="/admin/change-password" className="btn btn-primary">
          <KeyRound size={16} />
          Change Password
        </Link>
      </div>

      <div className="card" style={{ maxWidth: 760 }}>
        <div className="flex items-center gap-4 mb-6">
          <InitialsAvatar name={profile?.fullName || 'System Administrator'} size={68} />
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>{profile?.fullName}</h2>
              <span className="badge badge-blue">
                <ShieldCheck size={12} />
                {profile?.role}
              </span>
            </div>
            <p className="text-sm text-muted mt-1">{profile?.email}</p>
          </div>
        </div>

        <div className="info-grid">
          <div className="info-item">
            <div className="info-label">Account Role</div>
            <div className="info-value">{profile?.role}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Account Status</div>
            <div className="info-value">
              <StatusBadge status={profile?.enabled} />
            </div>
          </div>
          <div className="info-item">
            <div className="info-label">Department</div>
            <div className="info-value">{profile?.departmentName || 'Administration'}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Account Created</div>
            <div className="info-value">{formatDate(profile?.accountCreatedAt)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
