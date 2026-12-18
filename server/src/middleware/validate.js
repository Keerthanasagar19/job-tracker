const { z } = require('zod');
const { STATUSES } = require('../models/Application');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const applicationSchema = z.object({
  company: z.string().trim().min(1, 'Company is required'),
  role: z.string().trim().min(1, 'Role is required'),
  status: z.enum(STATUSES).optional(),
  location: z.string().trim().optional(),
  jobUrl: z.union([z.string().trim().url('Job URL must be a valid URL'), z.literal('')]).optional(),
  notes: z.string().trim().max(1000, 'Notes max 1000 characters').optional(),
  appliedDate: z.coerce.date().optional(),
});

// Returns middleware that validates req.body against a zod schema
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }
  req.body = result.data;
  next();
};

module.exports = {
  validate,
  registerSchema,
  loginSchema,
  createApplicationSchema: applicationSchema,
  updateApplicationSchema: applicationSchema.partial(),
};
