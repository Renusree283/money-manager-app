'use client';

import { useEffect, useState } from 'react';
import { Transaction } from '@/frontend/lib/types';
import { Card } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';
import DashboardStats from './dashboard-stats';
import TransactionModal from './transaction-modal';
import TransactionHistory from './transaction-history';
import FilterBar from './filter-bar';
import CategorySummary from './category-summary';

type ViewType = 'monthly' | 'weekly' | 'yearly' | 'summary';

export default function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [view, setView] = useState<ViewType>('monthly');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    division: '',
    category: '',
    startDate: '',
    endDate: '',
  });

  const fetchTransactions = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.division) params.append('division', filters.division);
      if (filters.category) params.append('category', filters.category);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await fetch(`/api/transactions?${params.toString()}`);
      if (!response.ok) {
        console.error('Fetch failed:', response.status);
        setTransactions([]);
        return;
      }
      const data = await response.json();
      setTransactions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setTransactions([]);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [filters]);

  const handleAddTransaction = async (transaction: Omit<Transaction, '_id'>) => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(transaction),
      });
      if (response.ok) {
        setIsModalOpen(false);
        await fetchTransactions();
      } else {
        console.error('Failed to add transaction:', response.status);
      }
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold text-slate-900">Money Manager</h1>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            + Add Transaction
          </Button>
        </div>

        {/* View Selector */}
        <div className="flex gap-2">
          {(['monthly', 'weekly', 'yearly', 'summary'] as ViewType[]).map(
            (v) => (
              <Button
                key={v}
                variant={view === v ? 'default' : 'outline'}
                onClick={() => setView(v)}
                className="capitalize"
              >
                {v}
              </Button>
            )
          )}
        </div>

        {/* Dashboard Stats */}
        <DashboardStats transactions={transactions} view={view} />

        {/* Filters */}
        <FilterBar filters={filters} setFilters={setFilters} />

        {/* Content */}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2">
            {view === 'summary' ? (
              <CategorySummary transactions={transactions} />
            ) : (
              <TransactionHistory transactions={transactions} onRefresh={fetchTransactions} />
            )}
          </div>
          <div>
            <Card className="p-4">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                Quick Stats
              </h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-slate-600">Total Income</p>
                  <p className="text-2xl font-bold text-green-600">
                    $
                    {transactions
                      .filter((t) => t.type === 'income')
                      .reduce((sum, t) => sum + t.amount, 0)
                      .toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Total Expense</p>
                  <p className="text-2xl font-bold text-red-600">
                    $
                    {transactions
                      .filter((t) => t.type === 'expense')
                      .reduce((sum, t) => sum + t.amount, 0)
                      .toFixed(2)}
                  </p>
                </div>
                <div className="border-t pt-3">
                  <p className="text-sm text-slate-600">Net Balance</p>
                  <p className="text-2xl font-bold text-blue-600">
                    $
                    {(
                      transactions
                        .filter((t) => t.type === 'income')
                        .reduce((sum, t) => sum + t.amount, 0) -
                      transactions
                        .filter((t) => t.type === 'expense')
                        .reduce((sum, t) => sum + t.amount, 0)
                    ).toFixed(2)}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddTransaction}
      />
    </main>
  );
}
