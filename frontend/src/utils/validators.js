const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9]{10}$/;
const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]*$/;

export function isValidEmail(email) {
  return EMAIL_REGEX.test((email || '').trim());
}

export function isValidPhone(phone) {
  return PHONE_REGEX.test((phone || '').trim());
}

export function validateEmployeeForm(form, isEdit = false) {
  const errors = {};

  if (!form.firstName?.trim()) {
    errors.firstName = 'First name is required.';
  } else if (form.firstName.trim().length < 2) {
    errors.firstName = 'First name must be at least 2 characters.';
  } else if (!NAME_REGEX.test(form.firstName.trim())) {
    errors.firstName = 'First name can contain only letters and basic punctuation.';
  }

  if (!form.lastName?.trim()) {
    errors.lastName = 'Last name is required.';
  } else if (!NAME_REGEX.test(form.lastName.trim())) {
    errors.lastName = 'Last name can contain only letters and basic punctuation.';
  }

  if (!form.email?.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(form.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!form.phoneNumber?.trim()) {
    errors.phoneNumber = 'Phone number is required.';
  } else if (!isValidPhone(form.phoneNumber)) {
    errors.phoneNumber = 'Phone number must contain exactly 10 digits.';
  }

  if (!form.departmentId) {
    errors.departmentId = 'Please select a department.';
  }

  if (!form.designation?.trim()) {
    errors.designation = 'Designation is required.';
  } else if (form.designation.trim().length < 2) {
    errors.designation = 'Designation must be at least 2 characters.';
  }

  const salaryNum = Number(form.salary);
  if (form.salary === '' || form.salary === null || form.salary === undefined) {
    errors.salary = 'Monthly salary is required.';
  } else if (Number.isNaN(salaryNum) || salaryNum <= 0) {
    errors.salary = 'Salary must be greater than zero.';
  }

  if (!form.joiningDate) {
    errors.joiningDate = 'Joining date is required.';
  } else {
    const selected = new Date(form.joiningDate);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (selected > today) {
      errors.joiningDate = 'Joining date cannot be in the future.';
    }
  }

  if (!form.employmentStatus) {
    errors.employmentStatus = 'Employment status is required.';
  }

  if (!isEdit && form.createLoginAccount) {
    if (!form.accountPassword || form.accountPassword.length < 8) {
      errors.accountPassword = 'Login password must be at least 8 characters.';
    }
    if (form.accountPassword !== form.confirmAccountPassword) {
      errors.confirmAccountPassword = 'Passwords do not match.';
    }
  }

  return errors;
}

export function evaluatePasswordStrength(password = '') {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (!password) return { score: 0, label: '', color: '#E2E8F0' };
  if (score <= 1) return { score: 1, label: 'Weak', color: '#EF4444' };
  if (score === 2) return { score: 2, label: 'Fair', color: '#F59E0B' };
  if (score === 3) return { score: 3, label: 'Good', color: '#2563EB' };
  return { score: 4, label: 'Strong', color: '#10B981' };
}
