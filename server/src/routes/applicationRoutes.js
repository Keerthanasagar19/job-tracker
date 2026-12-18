const router = require('express').Router();
const auth = require('../middleware/auth');
const { validate, createApplicationSchema, updateApplicationSchema } = require('../middleware/validate');
const c = require('../controllers/applicationController');

router.use(auth);
router.get('/stats', c.stats); // must be before '/:id'
router.route('/').get(c.list).post(validate(createApplicationSchema), c.create);
router.route('/:id').get(c.getOne).put(validate(updateApplicationSchema), c.update).delete(c.remove);

module.exports = router;
