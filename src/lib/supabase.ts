import { createClient } from "@supabase/supabase-js";

// How the visitor arrived, read before the client below consumes the address.
// A password reset link lands with "type=recovery". An expired or reused link
// lands with an error code instead.
const arrival = typeof window === "undefined" ? "" : window.location.hash;
export const arrivedForRecovery = arrival.includes("type=recovery");
export const arrivedWithExpiredLink = arrival.includes("error_code=otp_expired") || arrival.includes("error=access_denied");

// The publishable key is safe in the browser: row level security decides what
// it can reach. No secret key is used anywhere in this site.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
);
