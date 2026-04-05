const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const generateRoutes = require("./routes/generate.routes");

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
    res.json({
        status: "ok",
        model: process.env.MODEL_NAME || "unknown",
    });
});

app.use("/generate", generateRoutes);

module.exports = app;