// Small helper to create an error with an HTTP status code
export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}
