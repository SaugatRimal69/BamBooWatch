export const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, _next) => {
  let status = err.status || 500;
  let message = err.message || "Server error";

  if (err.name === "CastError") {
    status = 400;
    message = "Invalid ID";
  }
  if (err.code === 11000) {
    status = 409;
    message = "Duplicate value: " + Object.keys(err.keyValue || {}).join(", ");
  }
  if (err.name === "ValidationError") {
    status = 400;
  }
  if (err.name === "MulterError") {
    status = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "Image must be 3 MB or smaller" : "Upload failed";
  }

  if (status === 500) console.error(err);
  res.status(status).json({
    message,
    ...(process.env.NODE_ENV === "development" && status === 500 ? { stack: err.stack } : {}),
  });
};
