const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth.routes');
const campaignRoutes = require('./routes/campaign.routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use(
    rateLimit({
        windowMs: 60 * 1000,
        max: 100,
        message: {
            error: 'Too many requests from this IP. Please try again in one minute.',
        },
    })
);

app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});

app.use('/auth', authRoutes);
app.use('/campaigns', campaignRoutes);

app.use(errorHandler);

module.exports = app;