import assert from "node:assert/strict";
import { test } from "node:test";

import { ApiRequestError, apiGet, apiPost, apiUrl, fetchHealth, imageUrl, resolveApiBaseUrl } from "./api";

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
  handler: (input: RequestInfo | URL, init?: RequestInit) => Response | Promise<Response>,
  fn: () => Promise<void>,
): Promise<void> {
  const original = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) =>
    handler(input, init)) as typeof globalThis.fetch;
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

test("apiPost sends credentials and a JSON body without touching storage", async () => {
  let seen: RequestInit | undefined;
  await withMockedFetch(
    (_input, init) => {
      seen = init;
      return jsonResponse(200, { data: { user: { id: "u1" } }, meta: { requestId: "req-4" } });
    },
    async () => {
      const data = await apiPost<{ user: { id: string } }>("/auth/login", {
        email: "ada@example.com",
        password: "Passw0rd",
      });
      assert.equal(data.user.id, "u1");
    },
  );
  assert.equal(seen?.method, "POST");
  assert.equal(seen?.credentials, "include");
  assert.equal(new Headers(seen?.headers).get("content-type"), "application/json");
  assert.equal(seen?.body, JSON.stringify({ email: "ada@example.com", password: "Passw0rd" }));
});

test("fetchMe helper maps a 401 to null (no client-side token check)", async () => {
  const { fetchMe } = await import("./auth-api");
  await withMockedFetch(
    () =>
      jsonResponse(401, {
        error: { code: "UNAUTHORIZED", message: "Authentication required" },
        meta: { requestId: "req-5" },
      }),
    async () => {
      const user = await fetchMe();
      assert.equal(user, null);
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
