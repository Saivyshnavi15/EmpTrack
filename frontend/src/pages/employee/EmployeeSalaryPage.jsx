import { useEffect, useState } from 'react';
import { Briefcase, Building2, CalendarRange, IndianRupee, Lock } from 'lucide-react';
import { toast } from 'react-toastify';
import { profileService } from '../../services/profileService';
import StatCard from '../../components/StatCard';
import { CardSkeleton } from '../../components/LoadingSkeleton';
import { extractApiError, formatDate, formatINR } from '../../utils/formatters';

export default function EmployeeSalaryPage() {
  const [salary, setSalary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    profileService
      .getMySalary()
      .then((res) => setSalary(res))
      .catch((error) => toast.error(extractApiError(error, 'Failed to load salary summary.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">My Salary</h1>
            <p className="page-subtitle">Your private compensation overview</p>
          </div>
        </div>
        <CardSkeleton count={4} />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Salary</h1>
          <p className="page-subtitle">Confidential compensation summary for {salary?.employeeCode}</p>
        </div>
      </div>

      <div className="stats-grid mb-6">
        <StatCard
          label="Monthly Salary"
          value={formatINR(salary?.monthlySalary)}
          hint="Current monthly compensation"
          icon={IndianRupee}
          variant="emerald"
        />
        <StatCard
          label="Estimated Annual Salary"
          value={formatINR(salary?.estimatedAnnualSalary)}
          hint="Monthly salary × 12"
          icon={CalendarRange}
          variant="blue"
        />
        <StatCard
          label="Department"
          value={salary?.departmentName || '—'}
          hint="Assigned unit"
          icon={Building2}
          variant="navy"
        />
        <StatCard
          label="Designation"
          value={salary?.designation || '—'}
          hint="Current job title"
          icon={Briefcase}
          variant="purple"
        />
      </div>

      <div className="card" style={{ maxWidth: 720 }}>
        <h2 className="card-title mb-4">Compensation Details</h2>
        <div className="info-grid">
          <div className="info-item">
            <div className="info-label">Employee Name</div>
            <div className="info-value">{salary?.fullName}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Employee Code</div>
            <div className="info-value">{salary?.employeeCode}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Joining Date</div>
            <div className="info-value">{formatDate(salary?.joiningDate)}</div>
          </div>
          <div className="info-item">
            <div className="info-label">Status</div>
            <div className="info-value">{salary?.employmentStatus}</div>
          </div>
        </div>

        <div className="alert-box alert-info mt-4">
          <Lock size={16} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            This salary record is strictly private to your authenticated account and isolated on the backend API.
          </span>
        </div>
      </div>
    </div>
  );
}
