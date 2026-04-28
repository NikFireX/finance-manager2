import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Transaction } from '../../shared/models/transaction.model';
import { tap } from 'rxjs/operators';
import { CategoriesService } from './categories.service';
import { AuthService } from '../auth/auth.service';
import { forkJoin, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TransactionsService {
  private get api(): string {
    return `http://127.0.0.1:3000/transactions`;
  }

  private _transactions = signal<Transaction[]>([]);
  private _search = signal('');
  private _typeFilter = signal<'all' | 'income' | 'expense'>('all');
  private _categoryFilter = signal<number | null>(null);
  private _sortField = signal<'date' | 'amount'>('date');
  private _sortDir = signal<'asc' | 'desc'>('desc');
  private _page = signal(0);
  private _pageSize = signal(5);

  transactions = computed(() => {
    let data = [...this._transactions()];

    if (this._search()) {
      data = data.filter((t) => t.title.toLowerCase().includes(this._search()));
    }
    if (this._typeFilter() !== 'all') {
      data = data.filter((t) => t.type === this._typeFilter());
    }
    if (this._categoryFilter()) {
      data = data.filter((t) => t.categoryId === this._categoryFilter());
    }

    data.sort((a, b) => {
      let result = 0;
      if (this._sortField() === 'amount') result = a.amount - b.amount;
      if (this._sortField() === 'date')
        result = new Date(a.date).getTime() - new Date(b.date).getTime();
      return this._sortDir() === 'asc' ? result : -result;
    });

    return data;
  });

  paginatedTransactions = computed(() => {
    const start = this._page() * this._pageSize();
    return this.transactions().slice(start, start + this._pageSize());
  });

  income = computed(() =>
    this._transactions()
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + t.amount, 0),
  );

  expense = computed(() =>
    this._transactions()
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + t.amount, 0),
  );

  balance = computed(() => this.income() - this.expense());

  categorySummary = computed(() => {
    const map = new Map<number, number>();
    this._transactions().forEach((tx) => {
      map.set(tx.categoryId, (map.get(tx.categoryId) || 0) + tx.amount);
    });

    const labels: string[] = [];
    const data: number[] = [];

    map.forEach((value, categoryId) => {
      const category = this.categoriesService.getById(categoryId);
      labels.push(category?.name || 'Unknown');
      data.push(value);
    });

    return { labels, data };
  });

  constructor(
    private http: HttpClient,
    private categoriesService: CategoriesService,
    private auth: AuthService,
  ) {}

  private get userApi(): string {
    const user = this.auth.user();
    return `http://127.0.0.1:3000/users/${user?.id}`;
  }

  load() {
    const user = this.auth.user();
    if (!user) {
      this._transactions.set([]);
      return of([]);
    }

    return this.http
      .get<any>(this.userApi)
      .pipe(
        tap((userData) => this._transactions.set(userData.transactions || [])),
      );
  }

  add(transaction: Omit<Transaction, 'id'>) {
    const current = this._transactions();
    const newId = current.length
      ? Math.max(...current.map((t) => t.id)) + 1
      : 1;
    const newTx = { ...transaction, id: newId };
    const updated = [...current, newTx];

    return this.http
      .patch<any>(this.userApi, { transactions: updated })
      .pipe(tap(() => this._transactions.update((t) => [...t, newTx])));
  }

  update(id: number, transaction: Omit<Transaction, 'id'>) {
    const updated = this._transactions().map((t) =>
      t.id === id ? { ...transaction, id } : t,
    );

    return this.http
      .patch<any>(this.userApi, { transactions: updated })
      .pipe(tap(() => this._transactions.set(updated)));
  }

  delete(id: number) {
    const updated = this._transactions().filter((t) => t.id !== id);

    return this.http
      .patch<any>(this.userApi, { transactions: updated })
      .pipe(tap(() => this._transactions.set(updated)));
  }

  clearOldTransactions() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const updated = this._transactions().filter(
      (t) => new Date(t.date) >= thirtyDaysAgo,
    );

    if (updated.length === this._transactions().length) return of([]);

    return this.http
      .patch<any>(this.userApi, { transactions: updated })
      .pipe(tap(() => this._transactions.set(updated)));
  }

  setSearch(value: string) {
    this._search.set(value.toLowerCase());
  }
  setTypeFilter(value: 'all' | 'income' | 'expense') {
    this._typeFilter.set(value);
  }
  setCategoryFilter(value: number | null) {
    this._categoryFilter.set(value);
  }
  setPage(page: number) {
    this._page.set(page);
  }
  setPageSize(size: number) {
    this._pageSize.set(size);
  }

  setSort(field: 'date' | 'amount') {
    if (this._sortField() === field) {
      this._sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this._sortField.set(field);
      this._sortDir.set('desc');
    }
  }
}
