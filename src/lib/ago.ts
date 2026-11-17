const steps: [number, string][] = [
  [60, "minute"],
  [24, "hour"],
  [7, "day"],
  [4.35, "week"],
  [12, "month"],
  [Infinity, "year"],
];

export function ago(iso: string) {
  let n = (Date.now() - new Date(iso).getTime()) / 60000;
  if (n < 1) return "just now";
  for (const [size, unit] of steps) {
    if (n < size) {
      const whole = Math.floor(n);
      return `${whole} ${unit}${whole === 1 ? "" : "s"} ago`;
    }
    n /= size;
  }
  return "a long time ago";
}
