export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

// One place that turns every error into a safe JSON answer.
// We never send stack traces or secrets to the browser.
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message;

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid id";
  } else if (err.code === 11000) {
    status = 409;
    message = "That value already exists";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Request body is not valid JSON";
  } else if (err.type === "entity.too.large") {
    status = 413;
    message = "Request is too large";
  }

  if (status >= 500 && !err.status) {
    console.error("Server error:", err.message);
    message = "Something went wrong on the server";
  }
  res.status(status).json({ message });
}
