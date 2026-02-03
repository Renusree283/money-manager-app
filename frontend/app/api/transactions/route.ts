import { NextRequest } from 'next/server';
import { getTransactions, createTransaction } from '@/backend/api/transactions';

export async function GET(request: NextRequest) {
  return getTransactions(request);
}

export async function POST(request: NextRequest) {
  return createTransaction(request);
}

