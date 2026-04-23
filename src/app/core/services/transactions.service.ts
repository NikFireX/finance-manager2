import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Transaction } from '../../shared/models/transaction.model';
import { tap } from 'rxjs/operators';
import { CategoriesService } from './categories.service';
import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { of, forkJoin  } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class TransactionsService {
  private api = `${environment.apiUrl}/transactions`;
  // STATE
  private _transactions = signal<Transaction[]>([]);
  private _search = signal('');
  private _typeFilter = signal<'all' | 'income' | 'expense'>('all');
  private _categoryFilter = signal<number | null>(null);
  private _sortField = signal<'date' | 'amount'>('date');
  private _sortDir = signal<'asc' | 'desc'>('desc');
  private _page = signal(0);
  private _pageSize = signal(5);

  // SELECTORS
  transactions = computed(() => {
    let data = [...this._transactions()];

    // SEARCH
    if (this._search()) {
      data = data.filter((t) => t.title.toLowerCase().includes(this._search()));
    }

    // TYPE
    if (this._typeFilter() !== 'all') {
      data = data.filter((t) => t.type === this._typeFilter());
    }

    // CATEGORY
    if (this._categoryFilter()) {
      data = data.filter((t) => t.categoryId === this._categoryFilter());
    }

    // SORT
    data.sort((a, b) => {
      const field = this._sortField();

      let result = 0;

      if (field === 'amount') {
        result = a.amount - b.amount;
      }

      if (field === 'date') {
        result = new Date(a.date).getTime() - new Date(b.date).getTime();
      }

      return this._sortDir() === 'asc' ? result : -result;
    });

    return data;
  });

  income = computed(() =>
    this._transactions()
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0),
  );

  expense = computed(() =>
    this._transactions()
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0),
  );

  balance = computed(() => this.income() - this.expense());

  categorySummary = computed(() => {
    const map = new Map<number, number>();

    this._transactions().forEach((tx) => {
      const current = map.get(tx.categoryId) || 0;
      map.set(tx.categoryId, current + tx.amount);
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

  // ACTIONS

  load() {
    const user = this.auth.user();

    if (!user) {
      console.log('NO USER → skip load');
      this._transactions.set([]);
      return of([]);
    }

    console.log('LOAD FOR USER:', user.id);

    return this.http
      .get<Transaction[]>(`${this.api}?userId=${user.id}`)
      .pipe(tap((data) => this._transactions.set(data)));
  }

  add(transaction: Omit<Transaction, 'id'>) {
    const user = this.auth.user();

    return this.http
      .post<Transaction>(this.api, {
        ...transaction,
        userId: user?.id,
      })
      .pipe(
        tap((newTx) => {
          this._transactions.update((t) => [...t, newTx]);
        }),
      );
  }

  delete(id: number) {
    return this.http.delete(`${this.api}/${id}`).pipe(
      tap(() => {
        this._transactions.update((t) => t.filter((tx) => tx.id !== id));
      }),
    );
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

  setSort(field: 'date' | 'amount') {
    if (this._sortField() === field) {
      this._sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this._sortField.set(field);
      this._sortDir.set('desc');
    }
  }

  setPage(page: number) {
    this._page.set(page);
  }

  setPageSize(size: number) {
    this._pageSize.set(size);
  }

  update(id: number, transaction: Omit<Transaction, 'id'>) {
    return this.http.put<Transaction>(`${this.api}/${id}`, transaction).pipe(
      tap((updated) => {
        this._transactions.update((list) =>
          list.map((t) => (t.id === id ? updated : t)),
        );
      }),
    );
  }

  paginatedTransactions = computed(() => {
    const start = this._page() * this._pageSize();
    const end = start + this._pageSize();

    return this.transactions().slice(start, end);
  });

  clearOldTransactions() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const old = this._transactions().filter(t =>
    new Date(t.date) < thirtyDaysAgo
  );

  // delete all old ones sequentially via forkJoin
  if (old.length === 0) {
    return of([]);
  }

  const deletes = old.map(t =>
    this.http.delete(`${this.api}/${t.id}`)
  );

  return forkJoin(deletes).pipe(
    tap(() => {
      this._transactions.update(list =>
        list.filter(t => new Date(t.date) >= thirtyDaysAgo)
      );
    })
  );
}
}
