import {
  buildAuthorQuery,
  buildPullRequestQuery,
} from "../src/authorQuery.js";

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

describe("buildPullRequestQuery", () => {
  it("returns the author-only clause when no state is provided", () => {
    expect(buildPullRequestQuery("some-user")).toBe(
      'author.nickname="some-user"'
    );
    expect(buildPullRequestQuery(HEX_UUID)).toBe(
      `author.uuid="{${HEX_UUID}}"`
    );
  });

  it("combines state and a nickname author into a single BBQL clause", () => {
    // Bitbucket ignores the top-level `state` query param when `q` is set,
    // so state has to be folded into the BBQL clause for the filter to apply.
    expect(buildPullRequestQuery("some-user", "OPEN")).toBe(
      'state="OPEN" AND author.nickname="some-user"'
    );
  });

  it("combines state and a UUID author into a single BBQL clause", () => {
    expect(buildPullRequestQuery(HEX_UUID, "MERGED")).toBe(
      `state="MERGED" AND author.uuid="{${HEX_UUID}}"`
    );
  });

  it("emits state values uppercased exactly as Bitbucket expects", () => {
    expect(buildPullRequestQuery("some-user", "DECLINED")).toBe(
      'state="DECLINED" AND author.nickname="some-user"'
    );
    expect(buildPullRequestQuery("some-user", "SUPERSEDED")).toBe(
      'state="SUPERSEDED" AND author.nickname="some-user"'
    );
  });
});
