export function articleLoadError(cause: unknown) {
  return createError({
    statusCode: 500,
    statusMessage: "Unable to load this page",
    data: { readingPage: true },
    fatal: true,
    cause,
  });
}
