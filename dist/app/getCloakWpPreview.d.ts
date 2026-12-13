import { type CloakWpPreview, type SecretInput } from "cloakwp/preview";
/**
 * Reads the verified preview session from an App Router server render.
 * Supports DVA key rings (`"active,previous"` or `["active", "previous"]`)
 * and both CloakWP-sealed and DVA `previewSessions`-sealed HttpOnly cookies.
 */
export declare function getCloakWpPreview(secret?: SecretInput): Promise<CloakWpPreview | undefined>;
//# sourceMappingURL=getCloakWpPreview.d.ts.map