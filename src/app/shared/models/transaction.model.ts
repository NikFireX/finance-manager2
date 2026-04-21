export interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: number;
  date: string;
  userId: number;
}