// Time and Date Range Utility Functions

export function parseTimeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

export function doTimesOverlap(start1, end1, isAllDay1, start2, end2, isAllDay2) {
  if (isAllDay1 || isAllDay2) return true;

  const s1 = parseTimeToMinutes(start1);
  const e1 = parseTimeToMinutes(end1);
  const s2 = parseTimeToMinutes(start2);
  const e2 = parseTimeToMinutes(end2);

  return s1 < e2 && s2 < e1;
}

export function getDatesInRange(startDateStr, endDateStr) {
  if (!startDateStr) return [];
  if (!endDateStr || endDateStr === startDateStr) return [startDateStr];

  const dates = [];
  let current = new Date(startDateStr);
  const end = new Date(endDateStr);

  while (current <= end) {
    dates.push(current.toISOString().split('T')[0]);
    current.setDate(current.getDate() + 1);
  }

  return dates;
}
