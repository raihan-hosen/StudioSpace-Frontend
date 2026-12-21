import assert from "node:assert/strict";
import { test } from "node:test";

import { apiUrl, imageUrl, resolveApiBaseUrl } from "./api";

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
