import assert from "node:assert/strict";
import { test } from "node:test";

import { ApiRequestError, apiGet, apiUrl, fetchHealth, imageUrl, resolveApiBaseUrl } from "./api";

test("resolveApiBaseUrl falls back to same-origin /api when unset", () => {
  assert.equal(resolveApiBaseUrl(undefined), "/api");
  assert.equal(resolveApiBaseUrl(""), "/api");
  assert.equal(resolveApiBaseUrl("   "), "/api");
});

test("resolveApiBaseUrl trims and strips trailing slashes", () => {
  assert.equal(
    resolveApiBaseUrl(" http://localhost:4000/api/ "),
    "http://localhost:4000/api",
  );
});

test("apiUrl joins paths without double slashes", () => {
  assert.equal(apiUrl("/health"), "/api/health");
  assert.equal(apiUrl("studios"), "/api/studios");
});

test("imageUrl passes absolute URLs through and prefixes stored paths", () => {
  assert.equal(
    imageUrl("https://cdn.example.com/studio-1.jpg"),
    "https://cdn.example.com/studio-1.jpg",
  );
  assert.equal(imageUrl("/studio-1.jpg"), "/studio-1.jpg");
});

/** Replace `fetch` for the duration of `fn`, always restoring the original. */
async function withMockedFetch(
  handler: (input: RequestInfo | URL) => Response | Promise<Response>,
  fn: () => Promise<void>,
): Promise<void> {
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) =>
    handler(input)) as typeof globalThis.fetch;
  try {
    await fn();
  } finally {
    globalThis.fetch = original;
  }
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

test("apiGet unwraps the standard success envelope", async () => {
  await withMockedFetch(
    () =>
      jsonResponse(200, {
        data: { id: "s1", title: "Studio" },
        meta: { requestId: "req-1" },
      }),
    async () => {
      const data = await apiGet<{ id: string; title: string }>("/studios/s1");
      assert.equal(data.id, "s1");
      assert.equal(data.title, "Studio");
    },
  );
});

test("apiGet throws ApiRequestError with code and details on a failure envelope", async () => {
  await withMockedFetch(
    () =>
      jsonResponse(400, {
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed",
          details: [{ path: "hourlyRate", message: "hourlyRate must be greater than 0" }],
        },
        meta: { requestId: "req-2" },
      }),
    async () => {
      await assert.rejects(
        () => apiGet("/studios"),
        (error: unknown) => {
          assert.ok(error instanceof ApiRequestError, "must be an ApiRequestError");
          assert.equal(error.status, 400);
          assert.equal(error.code, "VALIDATION_ERROR");
          assert.equal(error.details?.[0]?.path, "hourlyRate");
          assert.equal(error.message, "Request validation failed");
          return true;
        },
      );
    },
  );
});

test("apiGet surfaces a non-JSON body as an HTTP failure, not a crash", async () => {
  await withMockedFetch(
    () => new Response("<!DOCTYPE html>", { status: 502, headers: { "content-type": "text/html" } }),
    async () => {
      await assert.rejects(
        () => apiGet("/studios"),
        (error: unknown) => {
          assert.ok(error instanceof ApiRequestError);
          assert.equal(error.status, 502);
          assert.equal(error.code, "HTTP_ERROR");
          return true;
        },
      );
    },
  );
});

test("fetchHealth returns the health payload from the envelope", async () => {
  await withMockedFetch(
    () =>
      jsonResponse(200, {
        data: {
          status: "ok",
          service: "studiospace-api",
          timestamp: "2026-12-22T00:00:00.000Z",
          uptimeSeconds: 12,
          db: "disconnected",
        },
        meta: { requestId: "req-3" },
      }),
    async () => {
      const health = await fetchHealth();
      assert.equal(health.status, "ok");
      assert.equal(health.db, "disconnected");
      assert.equal(health.service, "studiospace-api");
    },
  );
});
