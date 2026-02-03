'use client';

import { Transaction, CATEGORIES } from '@/frontend/lib/types';
import { Card } from '@/frontend/components/ui/card';

interface CategorySummaryProps {
  transactions: Transaction[];
}

export default function CategorySummary({
  transactions,
}: CategorySummaryProps) {
  const calculateSummary = () => {
    const summary: { [key: string]: any } = {};

    // Initialize all categories
    Object.entries(CATEGORIES).forEach(([division, categories]) => {
      categories.forEach((category) => {
        const key = `${division}-${category}`;
        summary[key] = {
          category,
          division,
          income: 0,
          expense: 0,
          total: 0,
        };
      });
    });

    // Aggregate transactions
    transactions.forEach((transaction) => {
      const key = `${transaction.division}-${transaction.category}`;
      if (summary[key]) {
        if (transaction.type === 'income') {
          summary[key].income += transaction.amount;
        } else {
          summary[key].expense += transaction.amount;
        }
        summary[key].total = summary[key].income - summary[key].expense;
      }
    });

    return Object.values(summary).filter(
      (item) => item.income > 0 || item.expense > 0
    );
  };

  const summaries = calculateSummary();
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-4">
      {/* Overall Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-6 bg-green-50 border-green-200">
          <h3 className="text-sm font-medium text-green-700 mb-1">
            Total Income
          </h3>
          <p className="text-3xl font-bold text-green-700">
            ${totalIncome.toFixed(2)}
          </p>
        </Card>
        <Card className="p-6 bg-red-50 border-red-200">
          <h3 className="text-sm font-medium text-red-700 mb-1">
            Total Expense
          </h3>
          <p className="text-3xl font-bold text-red-700">
            ${totalExpense.toFixed(2)}
          </p>
        </Card>
        <Card className="p-6 bg-blue-50 border-blue-200">
          <h3 className="text-sm font-medium text-blue-700 mb-1">Net Total</h3>
          <p className="text-3xl font-bold text-blue-700">
            ${(totalIncome - totalExpense).toFixed(2)}
          </p>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card className="overflow-hidden border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-700">
                  Division
                </th>
                <th className="px-6 py-3 text-left font-semibold text-slate-700">
                  Category
                </th>
                <th className="px-6 py-3 text-right font-semibold text-slate-700">
                  Income
                </th>
                <th className="px-6 py-3 text-right font-semibold text-slate-700">
                  Expense
                </th>
                <th className="px-6 py-3 text-right font-semibold text-slate-700">
                  Net Total
                </th>
              </tr>
            </thead>
            <tbody>
              {summaries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    No category data available
                  </td>
                </tr>
              ) : (
                summaries.map((summary) => (
                  <tr
                    key={`${summary.division}-${summary.category}`}
                    className="border-b border-slate-200 hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-3 text-slate-700">
                      <span className="inline-block px-2 py-1 rounded bg-purple-100 text-purple-700 text-xs font-medium">
                        {summary.division}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-slate-700">
                      {summary.category}
                    </td>
                    <td className="px-6 py-3 text-right text-green-600 font-semibold">
                      ${summary.income.toFixed(2)}
                    </td>
                    <td className="px-6 py-3 text-right text-red-600 font-semibold">
                      ${summary.expense.toFixed(2)}
                    </td>
                    <td
                      className={`px-6 py-3 text-right font-semibold ${
                        summary.total >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      ${summary.total.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
