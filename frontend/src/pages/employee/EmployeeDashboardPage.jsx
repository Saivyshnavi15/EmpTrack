import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  IdCard,
  IndianRupee,
  KeyRound,
  User,
  Wallet,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { profileService } from '../../services/profileService';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import InitialsAvatar from '../../components/InitialsAvatar';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { extractApiError, formatDate, formatINR } from '../../utils/formatters';

export default function EmployeeDashboardPage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    profileService
      .getMyProfile()
      .then((res) => setProfile(res))
      .catch((error) => toast.error(extractApiError(error, 'Failed to load your dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">My Dashboard</h1>
            <p className="page-subtitle">Your personal employment overview</p>
          </div>
        </div>
        <CardSkeleton count={6} />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {profile?.firstName || profile?.fullName}</h1>
          <p className="page-subtitle">Here is your personal employment summary at a glance.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Link to="/employee/salary" className="btn btn-secondary">
            <Wallet size={16} />
            My Salary
          </Link>
          <Link to="/employee/profile" className="btn btn-primary">
            <User size={16} />
            My Profile
          </Link>
        </div>
      </div>

      {/* Key Personal Cards */}
      <div className="stats-grid mb-6">
        <StatCard
          label="Employee ID"
          value={profile?.employeeCode || '—'}
          hint="Unique company code"
          icon={IdCard}
          variant="navy"
        />
        <StatCard
          label="Department"
          value={profile?.departmentName || '—'}
          hint="Assigned team"
          icon={Building2}
          variant="blue"
        />
        <StatCard
          label="Designation"
          value={profile?.designation || '—'}
          hint="Current role"
          icon={Briefcase}
          variant="purple"
        />
        <StatCard
          label="Monthly Salary"
          value={formatINR(profile?.salary)}
          hint="Gross monthly compensation"
          icon={IndianRupee}
          variant="emerald"
        />
        <StatCard
          label="Joining Date"
          value={formatDate(profile?.joiningDate)}
          hint="Date of onboarding"
          icon={Calendar}
          variant="cyan"
        />
        <StatCard
          label="Employment Status"
          value={profile?.employmentStatus === 'ACTIVE' ? 'Active' : 'Inactive'}
          hint="Account status"
          icon={BadgeCheck}
          variant={profile?.employmentStatus === 'ACTIVE' ? 'emerald' : 'error'}
        />
      </div>

      {/* Personal Information Overview */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center gap-3">
            <InitialsAvatar name={profile?.fullName} size={48} />
            <div>
              <h2 className="card-title">{profile?.fullName}</h2>
              <p className="card-subtitle">{profile?.email}</p>
            </div>
          </div>
          <StatusBadge status={profile?.employmentStatus || 'ACTIVE'} />
        </div>

        <div className="info-grid">
          <div className="info-item">
            <div className="info-label">Phone Number</div>
            <div className="info-value tabular-nums">{profile?.phoneNumber || '—'}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Gender</div>
            <div className="info-value">
              {profile?.gender ? profile.gender.replaceAll('_', ' ') : 'Not specified'}
            </div>
          </div>
          <div className="info-item" style={{ gridColumn: '1 / -1' }}>
            <div className="info-label">Address</div>
            <div className="info-value">{profile?.address || 'Not provided'}</div>
          </div>
        </div>

        <div className="flex gap-3 mt-6 flex-wrap">
          <Link to="/employee/profile" className="btn btn-secondary btn-sm">
            <User size={15} />
            Update Phone Number
          </Link>
          <Link to="/employee/change-password" className="btn btn-secondary btn-sm">
            <KeyRound size={15} />
            Change Password
          </Link>
        </div>
      </div>
    </div>
  );
}
