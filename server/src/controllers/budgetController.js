import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import { monthRange } from '../utils/month.js';

export async function getSummary(req, res) {
  const month = req.query.month;

  const { start, end } = monthRange(month);

  const [allTime, monthly, budget] = await Promise.all([
    Transaction.aggregate([
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]),
    Transaction.aggregate([
      {
        $match: { date: { $gte: start, $lt: end } }
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]),
    Budget.findOne({ month })
  ]);

  const getTotal = (data, type) =>
    data.find((item) => item._id === type)?.total || 0;

  const totalIncome = getTotal(allTime, 'income');
  const totalExpense = getTotal(allTime, 'expense');
  const monthlyIncome = getTotal(monthly, 'income');
  const monthlyExpense = getTotal(monthly, 'expense');

  res.json({
    success: true,
    summary: {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      monthlyIncome,
      monthlyExpense,
      monthlyBalance: monthlyIncome - monthlyExpense,
      budget: budget?.limit || 0,
      budgetRemaining: (budget?.limit || 0) - monthlyExpense
    }
  });
}

export async function setBudget(req, res) {
  const { month } = req.params;
  const { limit } = req.body;

  const budget = await Budget.findOneAndUpdate(
    { month },
    { limit },
    { new: true, upsert: true, runValidators: true }
  );

  res.json({ success: true, budget });
}