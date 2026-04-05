const { z } = require('zod');

const loginSchema = z.object({
    body: z.object({
        email: z.string().email('A valid email is required'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
    }),
    params: z.object({}).optional(),
    query: z.object({}).optional(),
});

module.exports = {
    loginSchema,
};