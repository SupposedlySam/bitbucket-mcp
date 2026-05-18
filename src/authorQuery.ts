// Helpers for building BBQL `q` clauses for Bitbucket PR filtering.
//
// The Bitbucket REST API exposes a query language (BBQL) on the
// `/pullrequests` endpoint via the `q` parameter. This lets us push filters
// like author to the server instead of fetching every PR and filtering
// client-side (which is both slow and token-heavy).
//
// Account UUIDs may be passed bare (`xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`)
// or wrapped in curly braces (`{xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx}`). The
// BBQL `q` parameter requires the brace-wrapped form, so we normalize before
// emitting.
//
// IMPORTANT: when the `q` parameter is present, Bitbucket Cloud's top-level
// `state` query parameter is ignored. Callers that pass both `state` and
// `author` MUST fold `state` into the BBQL clause itself, otherwise the
// state filter is silently dropped server-side. `buildPullRequestQuery`
// handles this combine.

const UUID_BARE_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Valid Bitbucket pull request state values. BBQL requires uppercase. */
export type PullRequestState = "OPEN" | "MERGED" | "DECLINED" | "SUPERSEDED";

/**
 * Build a BBQL `q` clause for filtering pull requests by author.
 *
 * Auto-detects the input shape:
 * - If the input parses as a UUID (with or without surrounding braces) it is
 *   emitted as `author.uuid="{...}"`.
 * - Otherwise the input is treated as a nickname/username slug and emitted
 *   as `author.nickname="..."`.
 *
 * Embedded double quotes are backslash-escaped so the resulting clause is a
 * syntactically valid BBQL string literal.
 */
export function buildAuthorQuery(author: string): string {
  const trimmed = author.trim();
  const unwrapped = trimmed.replace(/^\{|\}$/g, "");
  const isUuid = UUID_BARE_REGEX.test(unwrapped);
  if (isUuid) {
    const escaped = unwrapped.replace(/"/g, '\\"');
    return `author.uuid="{${escaped}}"`;
  }
  const escapedNickname = trimmed.replace(/"/g, '\\"');
  return `author.nickname="${escapedNickname}"`;
}

/**
 * Build a combined BBQL `q` clause for filtering pull requests by author
 * and (optionally) state.
 *
 * - When `state` is provided, the resulting clause is
 *   `state="<STATE>" AND <author-clause>`.
 * - When `state` is omitted, the resulting clause is just the author clause
 *   (identical to `buildAuthorQuery(author)`).
 *
 * State values are emitted uppercase, matching what Bitbucket expects
 * (`OPEN`, `MERGED`, `DECLINED`, `SUPERSEDED`).
 */
export function buildPullRequestQuery(
  author: string,
  state?: PullRequestState
): string {
  const authorClause = buildAuthorQuery(author);
  if (!state) {
    return authorClause;
  }
  const upperState = state.toUpperCase();
  return `state="${upperState}" AND ${authorClause}`;
}
