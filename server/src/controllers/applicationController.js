const mongoose = require('mongoose');
const Application = require('../models/Application');

const notFound = (res) => res.status(404).json({ message: 'Application not found' });

exports.list = async (req, res, next) => {
  try {
    const { status, q, sort = '-appliedDate' } = req.query;
    const filter = { user: req.userId };
    if (status) filter.status = status;
    if (q) {
      const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ company: rx }, { role: rx }];
    }
    const allowedSort = ['appliedDate', '-appliedDate', 'company', '-company'];
    const items = await Application.find(filter).sort(allowedSort.includes(sort) ? sort : '-appliedDate');
    res.json({ count: items.length, items });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const item = await Application.create({ ...req.body, user: req.userId });
    res.status(201).json(item);
  } catch (err) { next(err); }
};

exports.getOne = async (req, res, next) => {
  try {
    const item = await Application.findOne({ _id: req.params.id, user: req.userId });
    if (!item) return notFound(res);
    res.json(item);
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const item = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!item) return notFound(res);
    res.json(item);
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!item) return notFound(res);
    res.json({ message: 'Application deleted' });
  } catch (err) { next(err); }
};

// Count of applications per status for the dashboard
exports.stats = async (req, res, next) => {
  try {
    const rows = await Application.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.userId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byStatus = Object.fromEntries(Application.STATUSES.map((s) => [s, 0]));
    rows.forEach((r) => { byStatus[r._id] = r.count; });
    res.json({ total: rows.reduce((n, r) => n + r.count, 0), byStatus });
  } catch (err) { next(err); }
};
