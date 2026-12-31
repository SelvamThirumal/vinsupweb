/**
 * Calculate gross monthly salary and annual CTC from salary components.
 */
export function calculateSalary({
  basicSalary = 0,
  hra = 0,
  allowances = 0,
  otherBenefits = 0,
} = {}) {
  const basic = toSafeNumber(basicSalary);
  const houseRent = toSafeNumber(hra);
  const allow = toSafeNumber(allowances);
  const benefits = toSafeNumber(otherBenefits);

  const grossMonthly = Math.round((basic + houseRent + allow + benefits) * 100) / 100;
  const annualCtc = Math.round(grossMonthly * 12 * 100) / 100;

  return {
    basicSalary: basic,
    hra: houseRent,
    allowances: allow,
    otherBenefits: benefits,
    grossMonthly,
    annualCtc,
  };
}

export function toSafeNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

/**
 * Format a numeric value using the Indian numbering system (e.g., 22,615).
 */
export function formatIndianNumber(value) {
  const num = toSafeNumber(value);
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Format currency in INR for dashboard and tables (e.g., ₹22,615).
 */
export function formatINR(value) {
  return `₹${formatIndianNumber(value)}`;
}
