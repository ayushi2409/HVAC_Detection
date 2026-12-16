export function isJobReportRoute(pathname: string) {
  return /^\/jobs\/[^/]+\/report(\/|$)/.test(pathname);
}

export function isJobsTasksListRoute(pathname: string) {
  return (
    (pathname.startsWith("/jobs") ||
      pathname.startsWith("/tasks") ||
      pathname.startsWith("/jobs-history")) &&
    !isJobReportRoute(pathname)
  );
}
