// In-memory transaction store for development
// Replace with actual MongoDB integration when MONGODB_URI is set
interface Transaction {
  _id?: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  category: string;
  division: 'Office' | 'Personal';
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

let transactions: Transaction[] = [];

export function getDatabase() {
  return {
    collection: (name: string) => ({
      find: (query: any = {}) => ({
        sort: (sort: any) => ({
          toArray: async () => {
            return transactions.filter((t) => matchesQuery(t, query));
          },
        }),
      }),
      insertOne: async (doc: Omit<Transaction, '_id'>) => {
        const id = Math.random().toString(36).substring(2, 11);
        const transaction: Transaction = { ...doc, _id: id };
        transactions.push(transaction);
        return { insertedId: id };
      },
      updateOne: async (filter: any, update: any) => {
        const index = transactions.findIndex((t) => matchesQuery(t, filter));
        if (index !== -1) {
          transactions[index] = {
            ...transactions[index],
            ...update.$set,
            updatedAt: new Date(),
          };
          return { modifiedCount: 1 };
        }
        return { modifiedCount: 0 };
      },
      deleteOne: async (filter: any) => {
        const index = transactions.findIndex((t) => matchesQuery(t, filter));
        if (index !== -1) {
          transactions.splice(index, 1);
          return { deletedCount: 1 };
        }
        return { deletedCount: 0 };
      },
    }),
  };
}

function matchesQuery(transaction: Transaction, query: any): boolean {
  if (query.division && transaction.division !== query.division) return false;
  if (query.category && transaction.category !== query.category) return false;
  if (query.type && transaction.type !== query.type) return false;
  
  if (query.date) {
    const txDate = new Date(transaction.date);
    if (query.date.$gte && txDate < new Date(query.date.$gte)) return false;
    if (query.date.$lte && txDate > new Date(query.date.$lte)) return false;
  }
  
  return true;
}

export async function connectToDatabase() {
  return { db: getDatabase() };
}

