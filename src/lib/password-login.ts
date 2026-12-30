export const PASSWORD_LOGIN_DISABLED_MESSAGE = "Password sign-in is turned off. Use Google.";

// Password sign-in stays off even if PASSWORD_LOGIN_ENABLED is set.
export function passwordLoginEnabled() {
  return false;
}
