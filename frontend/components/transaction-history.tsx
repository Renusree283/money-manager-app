'use client';

import { useState } from 'react';
import { Transaction, CATEGORIES } from '@/frontend/lib/types';
import { Card } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/frontend/components/ui/dialog';

interface TransactionHistoryProps {
  transactions: Transaction[];
  onRefresh: () => void;
}

export default function TransactionHistory({
  transactions,
  onRefresh,
}: TransactionHistoryProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<Transaction | null>(null);

  const canEdit = (transaction: Transaction) => {
    const now = new Date();
    const createdAt = new Date(transaction.createdAt!);
    const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
    return hoursDiff <= 12;
  };

  const handleEdit = (transaction: Transaction) => {
    if (!canEdit(transaction)) {
      alert('This transaction can only be edited within 12 hours of creation');
      return;
    }
    setEditingId(transaction._id!);
    setEditData({ ...transaction });
  };

  const handleSave = async () => {
    if (!editData || !editingId) return;

    try {
      const response = await fetch(`/api/transactions/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: editData.amount,
          description: editData.description,
          category: editData.category,
          division: editData.division,
          date: editData.date,
        }),
      });

      if (response.ok) {
        setEditingId(null);
        setEditData(null);
        onRefresh();
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update transaction');
      }
    } catch (error) {
      alert('Failed to update transaction');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return;
    }

    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        onRefresh();
      } else {
        alert('Failed to delete transaction');
      }
    } catch (error) {
      alert('Failed to delete transaction');
    }
  };

  const availableCategories = editData
    ? CATEGORIES[editData.division as keyof typeof CATEGORIES] || []
    : [];

  if (transactions.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-slate-600">No transactions found. Start by adding one!</p>
      </Card>
    );
  }

  return (
    <>
      <Card className="overflow-hidden border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-700">
                  Date
                </th>
                <th className="px-6 py-3 text-left font-semibold text-slate-700">
                  Description
                </th>
                <th className="px-6 py-3 text-left font-semibold text-slate-700">
                  Category
                </th>
                <th className="px-6 py-3 text-left font-semibold text-slate-700">
                  Division
                </th>
                <th className="px-6 py-3 text-right font-semibold text-slate-700">
                  Amount
                </th>
                <th className="px-6 py-3 text-center font-semibold text-slate-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr
                  key={transaction._id}
                  className="border-b border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-6 py-3 text-slate-700">
                    {new Date(transaction.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="px-6 py-3 text-slate-700">
                    {transaction.description}
                  </td>
                  <td className="px-6 py-3 text-slate-700">
                    <span className="inline-block px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-medium">
                      {transaction.category}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-slate-700">
                    {transaction.division}
                  </td>
                  <td
                    className={`px-6 py-3 text-right font-semibold ${
                      transaction.type === 'income'
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-3 text-center space-x-2">
                    {canEdit(transaction) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(transaction)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        Edit
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(transaction._id!)}
                      className="text-red-600 hover:text-red-700"
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit Modal */}
      <Dialog open={!!editingId} onOpenChange={() => setEditingId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Transaction</DialogTitle>
            <DialogDescription>
              Make changes to your transaction
            </DialogDescription>
          </DialogHeader>

          {editData && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Amount ($)
                </label>
                <input
                  type="number"
                  value={editData.amount}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      amount: parseFloat(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={editData.description}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Division
                </label>
                <select
                  value={editData.division}
                  onChange={(e) => {
                    setEditData({
                      ...editData,
                      division: e.target.value as 'Office' | 'Personal',
                      category: '',
                    });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Personal">Personal</option>
                  <option value="Office">Office</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={editData.category}
                  onChange={(e) =>
                    setEditData({
                      ...editData,
                      category: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a category</option>
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={new Date(editData.date).toISOString().split('T')[0]}
                  onChange={(e) => {
                    const date = new Date(editData.date);
                    const newDate = new Date(e.target.value);
                    newDate.setHours(date.getHours(), date.getMinutes());
                    setEditData({
                      ...editData,
                      date: newDate,
                    });
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <Button
                onClick={handleSave}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                Save Changes
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
