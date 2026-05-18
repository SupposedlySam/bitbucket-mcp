import { buildAuthorQuery } from "../src/authorQuery.js";

// All examples use generic placeholders only. Do not introduce real user
// identities (names, nicknames, emails, real UUIDs) into this file.

const HEX_UUID = "abcdef01-2345-6789-abcd-ef0123456789";

describe("buildAuthorQuery", () => {
  it("emits an author.uuid clause for a bare hex UUID", () => {
    expect(buildAuthorQuery(HEX_UUID)).toBe(`author.uuid="{${HEX_UUID}}"`);
  });

  it("unwraps a brace-wrapped UUID and re-wraps in the BBQL form", () => {
    expect(buildAuthorQuery(`{${HEX_UUID}}`)).toBe(
      `author.uuid="{${HEX_UUID}}"`
    );
  });

  it("treats non-UUID input as a nickname", () => {
    expect(buildAuthorQuery("some-user")).toBe('author.nickname="some-user"');
  });

  it("trims surrounding whitespace before classifying the input", () => {
    expect(buildAuthorQuery("  some-user  ")).toBe(
      'author.nickname="some-user"'
    );
    expect(buildAuthorQuery(`  ${HEX_UUID}  `)).toBe(
      `author.uuid="{${HEX_UUID}}"`
    );
  });

  it("escapes embedded double quotes in nicknames", () => {
    expect(buildAuthorQuery('weird"name')).toBe(
      'author.nickname="weird\\"name"'
    );
  });

  it("treats a non-hex placeholder string as a nickname (not a UUID)", () => {
    // `xxxx...` looks UUID-shaped but is not hex, so we should fall through
    // to the nickname branch rather than emit a malformed author.uuid clause.
    expect(buildAuthorQuery("xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx")).toBe(
      'author.nickname="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"'
    );
  });
});
