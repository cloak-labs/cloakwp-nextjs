import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

test("login and logout pages import their forms without loading the block renderer", async () => {
  const hooks = registerHooks({
    resolve(name, context, next) {
      assert.ok(
        ![
          "@cloakwp/react",
          "cloakwp/blocks",
          "@cloakui/block-renderer",
        ].includes(name),
      );
      return next(name, context);
    },
  });
  try {
    const login = await import("@cloakwp/nextjs/login");
    assert.equal(typeof login.CloakWpLoginPage, "function");
    assert.equal(typeof login.CloakWpLogoutPage, "function");
  } finally {
    hooks.deregister();
  }
});
