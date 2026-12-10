import test from "node:test";
import assert from "node:assert/strict";
import { GET } from "../app/assistant/[...path]/route.ts";

test("marketing assistant remains available but never automatically opens", async () => {
  const previousKey = process.env.ASSISTANT_PROXY_KEY;
  const previousUrl = process.env.ASSISTANT_URL;
  const previousFetch = globalThis.fetch;
  process.env.ASSISTANT_PROXY_KEY = "local-test-only";
  process.env.ASSISTANT_URL = "http://127.0.0.1:3046";
  try {
    globalThis.fetch = async () =>
      Response.json({
        enabled: true,
        autoOpen: true,
        autoOpenDelay: 8,
        title: "Help",
      });
    const response = await GET(
      new Request("https://inmomentservices.com/assistant/config"),
    );
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      enabled: true,
      autoOpen: false,
      autoOpenDelay: 8,
      title: "Help",
    });
    assert.equal(response.headers.get("cache-control"), "no-store");
    globalThis.fetch = async () =>
      new Response("upstream unavailable", { status: 503 });
    const failure = await GET(
      new Request("https://inmomentservices.com/assistant/config"),
    );
    assert.equal(failure.status, 503);
    assert.equal(await failure.text(), "upstream unavailable");
  } finally {
    globalThis.fetch = previousFetch;
    if (previousKey === undefined) delete process.env.ASSISTANT_PROXY_KEY;
    else process.env.ASSISTANT_PROXY_KEY = previousKey;
    if (previousUrl === undefined) delete process.env.ASSISTANT_URL;
    else process.env.ASSISTANT_URL = previousUrl;
  }
});
