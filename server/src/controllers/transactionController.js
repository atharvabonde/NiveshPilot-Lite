import Transaction, { CATEGORIES } from '../models/Transaction.js';
import { monthRange } from '../utils/month.js';

export function getCategories(req, res) {
  res.json({
    success: true,
    categories: CATEGORIES
  });
}

export async function getTransactions(req, res) {
  const { search, type, category, month } = req.query;
  const filter = {};

  if (type) filter.type = type;
  if (category) filter.category = category;

  if (month) {
    const { start, end } = monthRange(month);
    filter.date = { $gte: start, $lt: end };
  }

  if (search) {
    filter.title = {
      $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      $options: 'i'
    };
  }

  const transactions = await Transaction.find(filter)
    .sort({ date: -1, createdAt: -1 });

  res.json({ success: true, transactions });
}

export async function createTransaction(req, res) {
  const transaction = await Transaction.create(req.body);

  res.status(201).json({
    success: true,
    transaction
  });
}

export async function updateTransaction(req, res) {
  const transaction = await Transaction.findById(req.params.id);

  if (!transaction) {
    return res.status(404).json({
      success: false,
      message: 'Transaction not found'
    });
  }

  const allowedFields = ['title', 'amount', 'type', 'category', 'date'];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      transaction[field] = req.body[field];
    }
  }

  await transaction.save();

  res.json({ success: true, transaction });
}

export async function deleteTransaction(req, res) {
  const transaction = await Transaction.findByIdAndDelete(req.params.id);

  if (!transaction) {
    return res.status(404).json({
      success: false,
      message: 'Transaction not found'
    });
  }

  res.json({
    success: true,
    message: 'Transaction deleted'
  });
}