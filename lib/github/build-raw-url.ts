function encodePathSegments(value: string): string {
  return value
    .split("/")
    .filter((segment) => segment.length > 0)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export interface RawUrlParts {
  owner: string;
  repo: string;
  ref: string;
  path: string;
}

export function buildRawGitHubUrl({ owner, repo, ref, path }: RawUrlParts): string {
  return `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodePathSegments(ref)}/${encodePathSegments(path)}`;
}

export function buildJsDelivrUrl({ owner, repo, ref, path }: RawUrlParts): string {
  return `https://cdn.jsdelivr.net/gh/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}@${encodeURIComponent(ref)}/${encodePathSegments(path)}`;
}

export function buildCanonicalGitHubBlobUrl({ owner, repo, ref, path }: RawUrlParts): string {
  return `https://github.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/blob/${encodePathSegments(ref)}/${encodePathSegments(path)}`;
}
