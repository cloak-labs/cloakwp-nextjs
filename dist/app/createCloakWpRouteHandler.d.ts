import { type CloakWpSessionOptions } from "cloakwp/rest";
import { type SecretInput } from "cloakwp/preview";
export type CreateCloakWpRouteHandlerOptions = {
    session?: CloakWpSessionOptions | (() => CloakWpSessionOptions);
    /** Secret or key ring (`"active,previous"` or `["active", "previous"]`). Defaults to `CLOAKWP_SECRET` -> `CLOAKWP_AUTH_SECRET`. */
    secret?: SecretInput | (() => SecretInput);
    /** Optional dedicated preview secret or key ring (defaults to `CLOAKWP_PREVIEW_SECRET` -> `secret`). */
    previewSecret?: SecretInput | (() => SecretInput);
    /** Optional dedicated revalidation secret or key ring (defaults to `CLOAKWP_REVALIDATE_SECRET` -> `secret`). */
    revalidateSecret?: SecretInput | (() => SecretInput);
    /**
     * Allow legacy WordPress PHP GET `?token=...` preview redirects.
     * Defaults to `true` unless disabled via option or `CLOAKWP_ALLOW_QUERY_PREVIEW_TOKEN="0"`.
     */
    allowQueryToken?: boolean;
    /**
     * Emit the legacy raw JSON `__cloakwp_preview_data` cookie alongside the sealed HttpOnly `__cloakwp_preview` cookie.
     * Defaults to `false` unless explicitly opted in via option `true` or `CLOAKWP_LEGACY_PREVIEW_COOKIE="1"`.
     */
    legacyPreviewDataCookie?: boolean;
};
/**
 * App Router handlers for `/api/cloakwp/[[...route]]`.
 *
 * Preview uses Draft Mode plus a DVA HMAC-signed, pathname-scoped HttpOnly session cookie
 * (supporting POST-to-HttpOnly-cookie exchange and opt-in legacy GET redirects during WP plugin migration).
 * Revalidation accepts DVA key rings, DVA signed headers, and legacy `X-CloakWP-*` signatures.
 * Session cookies and wp-admin handshakes are handled by `auth/*` on the same catch-all.
 *
 * ```ts
 * import { createCloakWpRouteHandler } from "@cloakwp/nextjs/app";
 *
 * export const { GET, POST, PUT, PATCH, DELETE } = createCloakWpRouteHandler();
 * ```
 */
export declare function createCloakWpRouteHandler(options?: CreateCloakWpRouteHandlerOptions): {
    GET: (req: Request) => Promise<Response>;
    POST: (req: Request) => Promise<Response>;
    PUT: (req: Request) => Promise<Response>;
    PATCH: (req: Request) => Promise<Response>;
    DELETE: (req: Request) => Promise<Response>;
};
//# sourceMappingURL=createCloakWpRouteHandler.d.ts.map