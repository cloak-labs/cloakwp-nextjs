import { readProcessEnv } from "../resolveSession.js";
import {
  openPreviewSession,
  previewCookieName,
  type CloakWpPreview,
  type SecretInput,
} from "cloakwp/preview";

/**
 * Reads the verified preview session from an App Router server render.
 * Supports DVA key rings (`"active,previous"` or `["active", "previous"]`)
 * and both CloakWP-sealed and DVA `previewSessions`-sealed HttpOnly cookies.
 */
export async function getCloakWpPreview(
  secret?: SecretInput,
): Promise<CloakWpPreview | undefined> {
  const { cookies, draftMode } = await import("next/headers");
  if (!(await draftMode()).isEnabled) return;
  // Keep cookies() out of normal public renders so static routes can stay static.
  const cookieStore = await cookies();
  const resolvedSecret =
    secret ??
    (readProcessEnv("CLOAKWP_PREVIEW_SECRET") ||
      readProcessEnv("CLOAKWP_SECRET") ||
      readProcessEnv("CLOAKWP_AUTH_SECRET"));
  return openPreviewSession(
    cookieStore.get(previewCookieName)?.value,
    resolvedSecret,
  );
}
