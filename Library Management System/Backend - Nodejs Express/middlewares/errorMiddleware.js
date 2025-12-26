// Development error response
const sendErrorDev = (err, res) => {
    const message = err.message || "Internal Server Error";
    const statusCode = err.statusCode || 500;
    const status = err.status || "error";
    const { stack } = err;

    res.status(statusCode).json({
        success: false,
        message,
        status,
        err,
        stack
    });
};

// Production error response
const sendErrorProd = (err, res) => {
    const message = err.message || "Internal Server Error";
    const statusCode = err.statusCode || 500;
    const status = err.status || "error";

    if (err.isOperational) {
        res.status(statusCode).json({
            success: false,
            message: "category not found",
            status
        });
    } else {
        // Unknown or programming error
        console.error("ERROR 💥", err);
        res.status(statusCode).json({
            success: false,
            status: "error",
            message: "Something went very wrong!"
        });
    }
};

// Global Error Handling Middleware
const globalErrorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || "error";

    if (process.env.NODE_ENV === "development") {
        sendErrorDev(err, res);
    } else {
        sendErrorProd(err, res);
    }
};

module.exports = globalErrorHandler;
