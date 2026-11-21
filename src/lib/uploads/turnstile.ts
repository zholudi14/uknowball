// Cloudflare Turnstile (anti-spam) check, server side.
// Without TURNSTILE_SECRET_KEY the check is skipped (local development).

const SECRET_KEY = process.env.TURNSTILE_SECRET_KEY;

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";


export async function verify_turnstile(token: string | null, ip: string | null): Promise<boolean> {
  if (!SECRET_KEY) {
    return true;
  }

  if (!token) {
    return false;
  }


  const body = new FormData();

  body.append("secret", SECRET_KEY);
  body.append("response", token);

  if (ip) {
    body.append("remoteip", ip);
  }


  try {
    const response = await fetch(VERIFY_URL, { method: "POST", body });
    const result = (await response.json()) as { success?: boolean };

    return result.success === true;
  } catch {
    return false;
  }
}
