import mongoose from 'mongoose';

export const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Other'],
  expense: [
    'Food',
    'Transport',
    'Rent',
    'Bills',
    'Shopping',
    'Health',
    'Education',
    'Other'
  ]
};

const transactionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01
    },
    type: {
      type: String,
      enum: ['income', 'expense'],
      required: true
    },
    category: {
      type: String,
      required: true,
      validate: {
        validator(value) {
          return CATEGORIES[this.type]?.includes(value);
        },
        message: 'Invalid category for transaction type'
      }
    },
    date: {
      type: Date,
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model('Transaction', transactionSchema);