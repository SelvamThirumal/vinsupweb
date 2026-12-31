/**
 * Generate a unique sequential letter number (e.g., VINSUP/HR/2026/001).
 */
export function generateLetterNumber(existingLetters = [], dateString) {
  const year = dateString
    ? new Date(dateString).getFullYear()
    : new Date().getFullYear();
  const safeYear = Number.isNaN(year) ? new Date().getFullYear() : year;
  const prefix = `VINSUP/HR/${safeYear}/`;

  let maxSeq = 0;
  for (const letter of existingLetters) {
    const num = letter?.letterNumber || '';
    if (num.startsWith(prefix)) {
      const suffix = num.slice(prefix.length);
      const parsed = parseInt(suffix, 10);
      if (!Number.isNaN(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(3, '0');
  return `${prefix}${nextSeq}`;
}

/**
 * Generate a reference number derived from the letter sequence.
 */
export function generateReferenceNumber(existingLetters = [], dateString) {
  const year = dateString
    ? new Date(dateString).getFullYear()
    : new Date().getFullYear();
  const safeYear = Number.isNaN(year) ? new Date().getFullYear() : year;
  const prefix = `REF/VINSUP/${safeYear}/`;

  let maxSeq = 0;
  for (const letter of existingLetters) {
    const ref = letter?.referenceNumber || '';
    if (ref.startsWith(prefix)) {
      const parsed = parseInt(ref.slice(prefix.length), 10);
      if (!Number.isNaN(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }

  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

/**
 * Format an ISO date string (YYYY-MM-DD) as ordinal formal date (e.g., "1st August, 2024").
 */
export function formatFormalDate(dateString) {
  if (!dateString) return '';
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;

  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'long' });
  const year = date.getFullYear();

  const ordinal = getOrdinalSuffix(day);
  return `${day}${ordinal} ${month}, ${year}`;
}

/**
 * Format ISO date for compact tables (e.g., "31 Dec 2026").
 */
export function formatShortDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(
    dateString.includes('T') ? dateString : `${dateString}T00:00:00`
  );
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getOrdinalSuffix(day) {
  if (day >= 11 && day <= 13) return 'th';
  switch (day % 10) {
    case 1:
      return 'st';
    case 2:
      return 'nd';
    case 3:
      return 'rd';
    default:
      return 'th';
  }
}

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
