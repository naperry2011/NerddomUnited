// Founding members are everyone who joins within 90 days of launch.
// Set LAUNCH_DATE (for example "2027-01-15") when the site goes public. Until
// then it is null and everyone who joins counts, since they were here first.
export const LAUNCH_DATE: string | null = null;

const WINDOW_DAYS = 90;

export function isFoundingMember(joined: string | null | undefined) {
  if (!joined) return false;
  if (!LAUNCH_DATE) return true;
  const cutoff = new Date(LAUNCH_DATE).getTime() + WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return new Date(joined).getTime() < cutoff;
}
