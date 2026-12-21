
import { useEffect, useState } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Pencil,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import api from './lib/api';
import './App.css';

function App() {
  const [month, setMonth] = useState(() =>
    new Date().toISOString().slice(0, 7)
  );
  const [summary, setSummary] = useState({});
  const [budgetLimit, setBudgetLimit] = useState('');
  const [budgetMessage, setBudgetMessage] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState({
    income: [],
    expense: [],
  });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: new Date().toISOString().slice(0, 10),
  });

  const fetchData = async () => {
    try {
      setError('');
      const [summaryRes, transactionRes, categoryRes] = await Promise.all([
        api.get('/summary', { params: { month } }),
        api.get('/transactions', { params: { month } }),
        api.get('/categories'),
      ]);

      setSummary(summaryRes.data.summary);
      setBudgetLimit(String(summaryRes.data.summary.budget || ''));
      setTransactions(transactionRes.data.transactions);
      setCategories(categoryRes.data.categories);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not connect to the server. Please check the backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [month]);

  useEffect(() => {
    const available = categories[form.type] || [];
    if (available.length && !available.includes(form.category)) {
      setForm((previous) => ({
        ...previous,
        category: available[0],
      }));
    }
  }, [form.type, categories]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Validate title: reject empty or whitespace-only
    if (!form.title || !form.title.trim()) {
      setError('Transaction title is required');
      return;
    }

    // Validate amount: reject empty, zero, negative, or invalid values
    const amountValue = Number(form.amount);
    if (
      !form.amount ||
      isNaN(amountValue) ||
      !Number.isFinite(amountValue) ||
      amountValue < 0.01
    ) {
      setError('Amount must be a positive number (minimum ₹0.01)');
      return;
    }

    // Validate category: must exist in the selected transaction type
    const availableCategories = categories[form.type] || [];
    if (!availableCategories.includes(form.category)) {
      setError('Invalid category for selected transaction type');
      return;
    }

    // Validate date: must be a valid calendar date
    const parsedDate = new Date(`${form.date}T12:00:00`);
    if (
      !form.date ||
      isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== form.date
    ) {
      setError('Please select a valid date');
      return;
    }

    // Prevent duplicate submissions
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      setError('');
      const payload = {
  ...form,
  amount: Number(form.amount),
  date: new Date(`${form.date}T12:00:00`).toISOString(),
};

if (editingId) {
  await api.put(`/transactions/${editingId}`, payload);
} else {
  await api.post('/transactions', payload);
}

setEditingId(null);

      setForm((previous) => ({
        ...previous,
        title: '',
        amount: '',
      }));

      await fetchData();
    } catch (err) {
      setError(
        err.message || 'Could not save transaction.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    setIsSubmitting(true);
    try {
      await api.delete(`/transactions/${id}`);
      await fetchData();
    } catch (err) {
      setError(
        err.message || 'Could not delete transaction.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleBudgetSave = async (event) => {
  event.preventDefault();

  const limit = Number(budgetLimit);

  if (!limit || limit <= 0) {
    setBudgetMessage('Please enter a valid budget amount.');
    return;
  }

  try {
    setError('');
    await api.put(`/budgets/${month}`, { limit });

    setBudgetMessage('Monthly budget saved successfully!');
    await fetchData();
  } catch (err) {
    setBudgetMessage(
      err.message || 'Could not save budget.'
    );
  }
};
  const handleEdit = (transaction) => {
  setEditingId(transaction._id);

  setForm({
    title: transaction.title,
    amount: String(transaction.amount),
    type: transaction.type,
    category: transaction.category,
    date: new Date(transaction.date).toISOString().slice(0, 10),
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
};
  const money = (value = 0) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);

  if (loading) {
    return <div className="loading">Loading NiveshPilot Lite...</div>;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Wallet size={24} /></div>
          <div>
            <h2>NiveshPilot</h2>
            <span>LITE</span>
          </div>
        </div>

        <nav>
          <div className="nav-item active">
            <Wallet size={19} /> Dashboard
          </div>
        </nav>

        <div className="sidebar-bottom">
          <span>PERSONAL FINANCE</span>
          <p>Take control of your money.</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">YOUR FINANCES</p>
            <h1>Dashboard</h1>
            <p className="subtitle">Track your income and expenses.</p>
          </div>

          <input
            className="month-picker"
            type="month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          />
        </header>

        {error && <div className="error-message">{error}</div>}

        <section className="summary-grid">
          <div className="summary-card balance-card">
            <div className="card-top">
              <span>Total Balance</span>
              <Wallet size={20} />
            </div>
            <h2>{money(summary.balance)}</h2>
            <p>All-time balance</p>
          </div>

          <div className="summary-card">
            <div className="card-top">
              <span>Total Income</span>
              <TrendingUp size={20} />
            </div>
            <h2>{money(summary.monthlyIncome)}</h2>
            <p>Income this month</p>
          </div>

          <div className="summary-card">
            <div className="card-top">
              <span>Total Expenses</span>
              <TrendingDown size={20} />
            </div>
            <h2>{money(summary.monthlyExpense)}</h2>
            <p>Expenses this month</p>
          </div>

          <div className="summary-card">
            <div className="card-top">
              <span>Monthly Savings</span>
              <Wallet size={20} />
            </div>
            <h2>{money(summary.monthlyBalance)}</h2>
            <p>Income minus expenses</p>
          </div>
        </section>
        <section className="panel budget-panel">
  <div className="panel-heading">
    <div>
      <h3>Monthly Budget</h3>
      <p>Set your spending limit for this month.</p>
    </div>
    <Wallet size={21} />
  </div>

  <form onSubmit={handleBudgetSave} className="transaction-form">
    <label>
      Monthly spending limit (₹)
      <input
        type="number"
        min="1"
        step="0.01"
        placeholder="Enter monthly budget"
        value={budgetLimit}
        onChange={(event) => setBudgetLimit(event.target.value)}
        required
      />
    </label>

    <button className="submit-button" type="submit">
      Save Monthly Budget
    </button>
  </form>

  {budgetMessage && (
    <p className="budget-message">{budgetMessage}</p>
  )}

  <div className="budget-details">
    <div>
      <span>Budget remaining</span>
      <strong>{money(summary.budgetRemaining)}</strong>
    </div>
    <div>
      <span>Monthly spending</span>
      <strong>{money(summary.monthlyExpense)}</strong>
    </div>
  </div>
        </section>  
        <section className="content-grid">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>Add Transaction</h3>
                <p>Record your income or expenses.</p>
              </div>
              <Plus size={21} />
            </div>

            <form onSubmit={handleSubmit} className="transaction-form">
              <label>
                Transaction title
                <input
                  type="text"
                  placeholder="e.g. Monthly salary"
                  value={form.title}
                  maxLength={80}
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                  required
                />
              </label>

              <label>
                Amount (₹)
                <input
                  type="number"
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(event) =>
                    setForm({ ...form, amount: event.target.value })
                  }
                  required
                />
              </label>

              <div className="form-row">
                <label>
                  Type
                  <select
                    value={form.type}
                    onChange={(event) =>
                      setForm({ ...form, type: event.target.value })
                    }
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </label>

                <label>
                  Category
                  <select
                    value={form.category}
                    onChange={(event) =>
                      setForm({ ...form, category: event.target.value })
                    }
                    required
                  >
                    {(categories[form.type] || []).map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label>
                Date
                <input
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    setForm({ ...form, date: event.target.value })
                  }
                  required
                />
              </label>

              <button className="submit-button" type="submit" disabled={isSubmitting}>
                <Plus size={18} /> {editingId ? 'Update Transaction' : 'Add Transaction'}
              </button>
            </form>
          </div>

          <div className="panel transactions-panel">
            <div className="panel-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Your activity for the selected month.</p>
              </div>
              <span className="count-badge">{transactions.length}</span>
            </div>

            {transactions.length === 0 ? (
              <div className="empty-state">
                <Wallet size={32} />
                <h4>No transactions yet</h4>
                <p>Add your first transaction to get started.</p>
              </div>
            ) : (
              <div className="transaction-list">
                {transactions.map((transaction) => (
                  <div className="transaction-item" key={transaction._id}>
                    <div className={`transaction-icon ${transaction.type}`}>
                      {transaction.type === 'income' ? (
                        <ArrowDownRight size={20} />
                      ) : (
                        <ArrowUpRight size={20} />
                      )}
                    </div>

                    <div className="transaction-info">
                      <strong>{transaction.title}</strong>
                      <span>
                        {transaction.category} ·{' '}
                        {new Date(transaction.date).toLocaleDateString('en-IN')}
                      </span>
                    </div>

                    <strong className={`amount ${transaction.type}`}>
                      {transaction.type === 'income' ? '+' : '-'}
                      {money(transaction.amount)}
                    </strong>
                    <button
                       className="edit-button"
                       onClick={() => handleEdit(transaction)}
                       title="Edit transaction"
                    >
                        <Pencil size={17} />
                    </button>
                    <button
                      className="delete-button"
                      onClick={() => handleDelete(transaction._id)}
                      title="Delete transaction"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
