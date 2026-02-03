'use client';

import { Transaction } from '@/frontend/lib/types';
import { Card } from '@/frontend/components/ui/card';

interface DashboardStatsProps {
  transactions: Transaction[];
  view: 'monthly' | 'weekly' | 'yearly' | 'summary';
}

export default function DashboardStats({
  transactions,
  view,
}: DashboardStatsProps) {
  const getRelevantTransactions = () => {
    const now = new Date();

    if (view === 'weekly') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      return transactions.filter(
        (t) => new Date(t.date) >= weekAgo && new Date(t.date) <= now
      );
    } else if (view === 'yearly') {
      return transactions.filter(
        (t) =>
          new Date(t.date).getFullYear() === now.getFullYear()
      );
    } else {
      // monthly
      return transactions.filter((t) => {
        const date = new Date(t.date);
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      });
    }
  };

  const relevant = getRelevantTransactions();
  const income = relevant
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = relevant
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const stats = [
    {
      label: `${view.charAt(0).toUpperCase() + view.slice(1)} Income`,
      value: `$${income.toFixed(2)}`,
      color: 'bg-green-100 text-green-700',
    },
    {
      label: `${view.charAt(0).toUpperCase() + view.slice(1)} Expense`,
      value: `$${expense.toFixed(2)}`,
      color: 'bg-red-100 text-red-700',
    },
    {
      label: 'Balance',
      value: `$${(income - expense).toFixed(2)}`,
      color: 'bg-blue-100 text-blue-700',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.label} className={`p-6 ${stat.color}`}>
          <p className="text-sm font-medium opacity-80">{stat.label}</p>
          <p className="text-3xl font-bold mt-2">{stat.value}</p>
        </Card>
      ))}
    </div>
  );
}
