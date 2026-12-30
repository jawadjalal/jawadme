import { test } from "node:test";
import assert from "node:assert/strict";
import { isGmail } from "./contact-email.ts";

test("rejects Gmail addresses including aliases and mixed case", () => {
  for (const email of ["a@gmail.com", "  a.b+work@GmAiL.COM  ", "a@gmail.com."]) {
    assert.equal(isGmail(email), true, email);
  }
});

test("allows other domains even when the address contains gmail", () => {
  for (const email of ["a@example.com", "gmail@company.com", "a@mygmail.com", "a@gmail.com.example.org"]) {
    assert.equal(isGmail(email), false, email);
  }
});
