import { NextRequest } from 'next/server';
import { updateTransaction, deleteTransaction } from '@/backend/api/transactions';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return updateTransaction(request, id);
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return deleteTransaction(id);
}

