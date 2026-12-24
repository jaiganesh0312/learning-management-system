/** Course and path durations are entered in hours. */
export default function formatDuration(hours, fallback = 'Self-paced') {
  const value = Number(hours);
  if (!value) return fallback;
  return `${value} ${value === 1 ? 'hour' : 'hours'}`;
}
