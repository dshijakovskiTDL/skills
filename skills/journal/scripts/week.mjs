// ISO week helpers. Weeks start Monday. Filename: YYYY-Www.md

export function isoWeekId(date = new Date()) {
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = local.getDay() || 7;
  local.setDate(local.getDate() + 4 - day);
  const year = local.getFullYear();
  const yearStart = new Date(year, 0, 1);
  const week = Math.ceil(((local - yearStart) / 86400000 + 1) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}

export function weeklyLogName(date = new Date()) {
  return `${isoWeekId(date)}.md`;
}
