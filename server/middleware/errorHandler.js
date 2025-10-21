const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error
  console.error(err);

  // Prisma error handling
  if (err.code === 'P2002') {
    // Unique constraint failed
    const message = 'Resource already exists';
    error = { message, statusCode: 400 };
  }

  if (err.code === 'P2025') {
    // Record not found
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  if (err.code === 'P2003') {
    // Foreign key constraint failed
    const message = 'Invalid reference';
    error = { message, statusCode: 400 };
  }

  // JWT error handling
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    error = { message, statusCode: 401 };
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    error = { message, statusCode: 401 };
  }

  // Validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error'
  });
};

module.exports = { errorHandler };