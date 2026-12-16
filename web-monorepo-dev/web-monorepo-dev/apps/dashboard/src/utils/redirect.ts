// A `redirectTo` value round-trips through a user-visible, user-editable
// query string, so it must never be trusted as a redirect target as-is.
// Only a same-origin relative path (single leading "/") is safe — anything
// starting with "//" or an absolute URL could send the user off-site.
export function isSafeRedirectPath(path: string | undefined): path is string {
  if (!path) return false;

  return path.startsWith("/") && !path.startsWith("//");
}
