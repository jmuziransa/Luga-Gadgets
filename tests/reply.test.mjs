import assert from "node:assert/strict";
import { test } from "node:test";
import { replyLink } from "../src/lib/reply.ts";

test("accepts Ugandan numbers however they are typed", () => {
  for (const n of ["0772123456", "772123456", "+256 772 123456", "256772123456", "+256 0772-123456"])
    assert.equal(replyLink(n, "Hi")?.to, "+256772123456", n);
});

test("rejects numbers that are too short, too long or not numbers", () => {
  for (const n of ["077212345", "07721234567", "call me", "12345", "a@b"]) assert.equal(replyLink(n, "Hi"), null, n);
  assert.equal(replyLink("jane@example.com", "Hi")?.via, "email");
});
