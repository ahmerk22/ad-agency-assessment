module.exports = (err, _req, res, _next) => {
    console.error(err);

    if (res.headersSent) {
        return;
    }

    return res.status(err.status || 500).json({
        error: err.message || 'Internal server error',
    });
};