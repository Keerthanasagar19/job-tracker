const router = require('express').Router();
const auth = require('../middleware/auth');
const { validate, registerSchema, loginSchema } = require('../middleware/validate');
const c = require('../controllers/authController');

router.post('/register', validate(registerSchema), c.register);
router.post('/login', validate(loginSchema), c.login);
router.get('/me', auth, c.me);

module.exports = router;
