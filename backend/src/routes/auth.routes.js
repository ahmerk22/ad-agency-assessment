const express = require('express');
const router = express.Router();

const { login } = require('../controllers/auth.controller');
const validate = require('../middlewares/validate');
const { loginSchema } = require('../schemas/auth.schema');

router.post('/login', validate(loginSchema), login);

module.exports = router;