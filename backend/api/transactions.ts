import { connectToDatabase } from '@/backend/db/db';
import { NextRequest, NextResponse } from 'next/server';

export async function getTransactions(request: NextRequest) {
  try {
    const { db } = await connectToDatabase();
    const searchParams = request.nextUrl.searchParams;
    const division = searchParams.get('division');
    const category = searchParams.get('category');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const type = searchParams.get('type');

    let query: any = {};

    if (division) query.division = division;
    if (category) query.category = category;
    if (type) query.type = type;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    const transactions = await db
      .collection('transactions')
      .find(query)
      .sort({ date: -1 })
      .toArray();

    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('GET /api/transactions error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions', details: error.message },
      { status: 500 }
    );
  }
}

export async function createTransaction(request: NextRequest) {
  try {
    const { db } = await connectToDatabase();
    const body = await request.json();

    if (!body.type || !body.amount || !body.description || !body.category || !body.division) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const transaction = {
      type: body.type,
      amount: parseFloat(body.amount),
      description: body.description,
      category: body.category,
      division: body.division,
      date: new Date(body.date),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('transactions').insertOne(transaction);

    return NextResponse.json(
      { ...transaction, _id: result.insertedId },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST /api/transactions error:', error);
    return NextResponse.json(
      { error: 'Failed to create transaction', details: error.message },
      { status: 500 }
    );
  }
}

export async function updateTransaction(
  request: NextRequest,
  id: string
) {
  try {
    const { db } = await connectToDatabase();
    const body = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      );
    }

    // Get all transactions and find the one
    const allTransactions = await db
      .collection('transactions')
      .find({})
      .sort({ date: -1 })
      .toArray();
    
    const transaction = allTransactions.find((t: any) => t._id === id);

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    const now = new Date();
    const createdAt = new Date(transaction.createdAt);
    const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);

    if (hoursDiff > 12) {
      return NextResponse.json(
        { error: 'Transaction can only be edited within 12 hours' },
        { status: 403 }
      );
    }

    const updateData = {
      amount: parseFloat(body.amount) || transaction.amount,
      description: body.description || transaction.description,
      category: body.category || transaction.category,
      division: body.division || transaction.division,
      date: body.date ? new Date(body.date) : transaction.date,
      updatedAt: new Date(),
    };

    const result = await db
      .collection('transactions')
      .updateOne({ _id: id }, { $set: updateData });

    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { error: 'Failed to update transaction' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ...transaction, ...updateData });
  } catch (error: any) {
    console.error('PUT /api/transactions/[id] error:', error);
    return NextResponse.json(
      { error: 'Failed to update transaction', details: error.message },
      { status: 500 }
    );
  }
}

export async function deleteTransaction(id: string) {
  try {
    const { db } = await connectToDatabase();

    if (!id) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      );
    }

    const result = await db
      .collection('transactions')
      .deleteOne({ _id: id });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE /api/transactions/[id] error:', error);
    return NextResponse.json(
      { error: 'Failed to delete transaction', details: error.message },
      { status: 500 }
    );
  }
}

