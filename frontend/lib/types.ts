export interface Transaction {
  _id?: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  division: 'Office' | 'Personal';
  date: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface CategorySummary {
  category: string;
  division: 'Office' | 'Personal';
  income: number;
  expense: number;
  total: number;
}

export const CATEGORIES = {
  Office: ['Fuel', 'Utilities', 'Office Supplies', 'Travel', 'Equipment'],
  Personal: ['Food', 'Entertainment', 'Medical', 'Loan', 'Insurance', 'Other'],
};

