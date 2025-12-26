const express = require("express");
const dotenv = require("dotenv");
const morgan = require("morgan");

const corsMiddleware = require("./config/cors")
const { connectDB } = require("./config/db");
const appError = require("./utils/appError");
const globalErrorHandler = require("./middlewares/errorMiddleware");

// Routes
const memberRoutes = require('./routes/memberRoutes');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const borrowRoutes = require('./routes/borrowRoutes');
const reservedRoutes = require('./routes/reservedRoutes');

// Load environment variables from (.env)
dotenv.config();

// Connect to SQL Server before starting the server
connectDB();

// Express application instance
const app = express();

// Middleware
app.use(express.json());
app.use(corsMiddleware);

// If the app is running in development mode, use morgan for request logging
if (process.env.NODE_ENV === "development"){
    app.use(morgan("dev"))
}
console.log(`mode: ${process.env.NODE_ENV}`)

// Mount Routes
app.use('/api/members', memberRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrowed', borrowRoutes);
app.use('/api/reserved', reservedRoutes);

// Default route
app.get("/", (req, res) => {
    res.send("API is running...");
});

// Catch all undefined routes
app.all(/.*/, (req, res, next) => {
  next(new appError(`Can't find ${req.originalUrl} on this server!`, 404));
});
 
// Global Error Handling Middleware
app.use(globalErrorHandler);

// Start the server and listen on the chosen port
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
    console.log(`Server ready at http://localhost:${PORT}`);
});

// Handling errors outside express
process.on("unhandledRejection", (err) => {

  const { name, message } = err;

  console.error(`Unhandled Rejection Error: ${name} | ${message}`);

  server.close(() => {
    console.error("Shutting down....");
    process.exit(1);
  });
});
