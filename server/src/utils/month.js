export function monthRange(month) {
  if (!/^\d{4}-\d{2}$/.test(month)) {
    throw new Error('Month must be in YYYY-MM format');
  }

  const [year, monthNumber] = month.split('-').map(Number);

  if (monthNumber < 1 || monthNumber > 12) {
    throw new Error('Invalid month');
  }

  return {
    start: new Date(Date.UTC(year, monthNumber - 1, 1)),
    end: new Date(Date.UTC(year, monthNumber, 1))
  };
}