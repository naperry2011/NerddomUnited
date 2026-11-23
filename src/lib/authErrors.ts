// Sign up and log in failures, in plain words. Supabase's own messages are
// written for developers ("Invalid login credentials").
const plain: Record<string, string> = {
  invalid_credentials: "That email and password do not match. Check them, or use Forgot password.",
  email_not_confirmed: "Confirm your email first. Open the link we sent you, then log in.",
  user_already_exists: "There is already an account with that email. Log in, or use Forgot password.",
  email_exists: "There is already an account with that email. Log in, or use Forgot password.",
  weak_password: "That password is too easy to guess. Use at least 8 characters, and avoid common words.",
  same_password: "That is your current password. Choose a different one.",
  over_email_send_rate_limit: "We have sent too many emails in a short time. Wait a few minutes and try again.",
  over_request_rate_limit: "Too many tries in a short time. Wait a minute and try again.",
  email_address_invalid: "That email address does not look right. Check it for typos.",
  email_address_not_authorized: "We could not send an email to that address right now. Tell a staff member.",
  otp_expired: "That link has expired or was already used. Ask for a new one.",
  signup_disabled: "New accounts are paused right now. Check back soon.",
  user_banned: "This account has been closed. Contact a staff member if you think that is a mistake.",
};

export function explainAuthError(error: { code?: string; message: string } | null | undefined) {
  if (!error) return "";
  if (error.code && plain[error.code]) return plain[error.code];
  if (/failed to fetch|network/i.test(error.message)) return "We could not reach the server. Check your connection and try again.";
  return "That did not work. Try again in a moment.";
}
