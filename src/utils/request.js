export const isApiRequest = (req) => {
  // Standard browser form navigation expecting an HTML page response
  if (req.headers.accept?.includes("text/html") && !req.xhr && !req.is("json")) {
    return false;
  }

  const url = req.originalUrl || req.url || "";
  return (
    url.startsWith("/api") ||
    Boolean(req.xhr) ||
    Boolean(req.headers.accept?.includes("application/json")) ||
    Boolean(req.headers["content-type"]?.includes("application/json")) ||
    Boolean(req.headers.authorization?.startsWith("Bearer "))
  );
};
