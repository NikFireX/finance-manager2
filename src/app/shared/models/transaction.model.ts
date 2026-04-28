export interface Transaction {
  id: number;
  userId: number;
  title: string;
  amount: number;
  type: 'income' | 'expense';
  categoryId: number;
  date: string;
}