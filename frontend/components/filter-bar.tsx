'use client';

import { CATEGORIES } from '@/frontend/lib/types';
import { Card } from '@/frontend/components/ui/card';
import { Button } from '@/frontend/components/ui/button';

interface FilterBarProps {
  filters: {
    division: string;
    category: string;
    startDate: string;
    endDate: string;
  };
  setFilters: (filters: any) => void;
}

export default function FilterBar({ filters, setFilters }: FilterBarProps) {
  const divisions = Object.keys(CATEGORIES);
  const selectedDivisionCategories =
    (filters.division &&
      CATEGORIES[filters.division as keyof typeof CATEGORIES]) ||
    [];

  const handleReset = () => {
    setFilters({
      division: '',
      category: '',
      startDate: '',
      endDate: '',
    });
  };

  return (
    <Card className="p-6 bg-white border border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900">Filters</h3>
        <Button
          onClick={handleReset}
          variant="outline"
          className="text-sm bg-transparent"
        >
          Reset Filters
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Division
          </label>
          <select
            value={filters.division}
            onChange={(e) => {
              const newDivision = e.target.value;
              setFilters({
                ...filters,
                division: newDivision,
                category: '', // Reset category when division changes
              });
            }}
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Divisions</option>
            {divisions.map((div) => (
              <option key={div} value={div}>
                {div}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) =>
              setFilters({
                ...filters,
                category: e.target.value,
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={!filters.division}
          >
            <option value="">All Categories</option>
            {selectedDivisionCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Start Date
          </label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) =>
              setFilters({
                ...filters,
                startDate: e.target.value,
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            End Date
          </label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) =>
              setFilters({
                ...filters,
                endDate: e.target.value,
              })
            }
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
    </Card>
  );
}
