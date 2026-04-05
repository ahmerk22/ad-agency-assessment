const pool = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

async function login(req, res, next) {
    try {
        const { email, password } = req.validated.body;

        const result = await pool.query(
            `
      SELECT id, email, password_hash, full_name, role
      FROM users
      WHERE email = $1
        AND deleted_at IS NULL
        AND is_active = TRUE
      LIMIT 1
      `,
            [email]
        );

        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const passwordMatches = await bcrypt.compare(password, user.password_hash);

        if (!passwordMatches) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign(
            {
                sub: user.id,
                email: user.email,
                role: user.role,
                full_name: user.full_name,
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                role: user.role,
            },
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    login,
};