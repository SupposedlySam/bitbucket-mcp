# Changelog

## Unreleased

- Added an `author` filter to `getPullRequests` that pushes the filter to Bitbucket via BBQL (`q=author.uuid="{...}"` or `q=author.nickname="..."`). The shape is auto-detected from the input so callers can pass either a UUID (e.g. `{xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx}`) or a nickname/username slug (e.g. `some-user`) interchangeably. This avoids fetching every PR page just to filter client-side.
- Added a shared Bitbucket Cloud pagination helper and applied it across all list-style MCP tools so `pagelen`, `page`, and `all` arguments respect Bitbucket limits and `next` links (#37).
- Updated tool schemas, README documentation, and logging to describe the new pagination controls and to highlight the 1,000-item safety cap for `all=true`.
- Added Jest tests covering the pagination helper, including explicit `pagelen` requests, maximum page sizing, and automatic traversal of `next` links.
