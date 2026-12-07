// A release owns one explicit clock. With no override, interactive operations
// continue to use wall time. Invalid overrides fail instead of hiding drift.
export function referenceTime() {
  const value = typeof process !== 'undefined' ? process.env.PFOTENTECHNIK_BUILD_AT : undefined;
  if (!value) return Date.now();
  const time = Date.parse(value);
  if (!Number.isFinite(time)) throw new Error('Invalid PFOTENTECHNIK_BUILD_AT');
  return time;
}
export const referenceDate = () => new Date(referenceTime());
