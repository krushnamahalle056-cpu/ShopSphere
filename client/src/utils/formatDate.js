// formatDate("2026-12-28T10:30:00Z") -> 28 Dec 2026
// formatDate(value, { withTime: true }) -> 28 Dec 2026, 4:00 pm
const formatDate = (value, { withTime = false } = {}) =>
  new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime && { hour: "numeric", minute: "2-digit" }),
  });

export default formatDate;
