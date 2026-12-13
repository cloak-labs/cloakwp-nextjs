import { handleCloakWpRequest } from "cloakwp/rest";
import { legacyPreviewDataCookieName, previewCookieName, sealPreviewSession, } from "cloakwp/preview";
import { warmPaths } from "../warmCache.js";
import { resolveCloakWpSession, readProcessEnv } from "../resolveSession.js";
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
export function createCloakWpRouteHandler(options = {}) {
    return {
        GET: createCloakWpHandler(options),
        POST: createCloakWpHandler(options),
        PUT: createCloakWpHandler(options),
        PATCH: createCloakWpHandler(options),
        DELETE: createCloakWpHandler(options),
    };
}
function resolveSession(options) {
    if (typeof options.session === "function") {
        return options.session();
    }
    return options.session ?? resolveCloakWpSession();
}
function resolveSecretValue(configured, envFallback) {
    if (typeof configured === "function") {
        return configured();
    }
    return configured ?? envFallback();
}
function createCloakWpHandler(options) {
    return async function handler(req) {
        const { revalidatePath } = await import("next/cache");
        const { after } = await import("next/server");
        const { draftMode, cookies } = await import("next/headers");
        const url = new URL(req.url);
        const pathAfterPrefix = url.pathname.replace(/^\/api\/cloakwp\/?/, "");
        const route = pathAfterPrefix.split("/").filter(Boolean);
        const secure = url.protocol === "https:";
        const baseSecret = resolveSecretValue(options.secret, () => readProcessEnv("CLOAKWP_SECRET") ||
            readProcessEnv("CLOAKWP_AUTH_SECRET"));
        const previewSecret = resolveSecretValue(options.previewSecret, () => readProcessEnv("CLOAKWP_PREVIEW_SECRET") || "") || baseSecret;
        const revalidationSecret = resolveSecretValue(options.revalidateSecret, () => readProcessEnv("CLOAKWP_REVALIDATE_SECRET") || "") || baseSecret;
        const allowQueryToken = options.allowQueryToken ??
            readProcessEnv("CLOAKWP_ALLOW_QUERY_PREVIEW_TOKEN") !== "0";
        const emitLegacyCookie = options.legacyPreviewDataCookie ??
            readProcessEnv("CLOAKWP_LEGACY_PREVIEW_COOKIE") === "1";
        return handleCloakWpRequest(req, {
            route,
            secret: baseSecret,
            previewSecret,
            revalidationSecret,
            allowQueryToken,
            revalidatePath(path) {
                revalidatePath(path);
            },
            scheduleCacheWarming(paths) {
                after(async () => {
                    await warmPaths(url.origin, paths);
                });
            },
            async enablePreviewMode({ data, pathname, maxAge }) {
                const draft = await draftMode();
                draft.enable();
                const cookieStore = await cookies();
                const cookieOptions = {
                    httpOnly: true,
                    sameSite: secure ? "none" : "lax",
                    secure,
                    path: pathname,
                    maxAge,
                };
                cookieStore.set(previewCookieName, await sealPreviewSession({ data, pathname }, previewSecret, maxAge), cookieOptions);
                if (emitLegacyCookie) {
                    cookieStore.set(legacyPreviewDataCookieName, JSON.stringify(data), cookieOptions);
                }
            },
            async exitPreviewMode(pathname) {
                const draft = await draftMode();
                draft.disable();
                const cookieStore = await cookies();
                for (const name of [previewCookieName, legacyPreviewDataCookieName]) {
                    cookieStore.set(name, "", {
                        httpOnly: true,
                        sameSite: secure ? "none" : "lax",
                        secure,
                        path: pathname,
                        maxAge: 0,
                    });
                }
            },
            session: resolveSession(options),
        });
    };
}
