import express from 'express';

import {
  getCategories,
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction
} from '../controllers/transactionController.js';

import {
  getSummary,
  setBudget
} from '../controllers/budgetController.js';

const router = express.Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'NiveshPilot Lite API is running'
  });
});

router.get('/categories', getCategories);

router.get('/transactions', getTransactions);
router.post('/transactions', createTransaction);
router.put('/transactions/:id', updateTransaction);
router.delete('/transactions/:id', deleteTransaction);

router.get('/summary', getSummary);
router.put('/budgets/:month', setBudget);

export default router;