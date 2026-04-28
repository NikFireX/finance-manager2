import { Component, computed, signal } from '@angular/core';
import { TransactionsService } from '../../../core/services/transactions.service';
import { CategoriesService } from '../../../core/services/categories.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';
import { ChartType } from 'chart.js';

type Period = 'day' | 'week' | 'month' | 'custom';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  doughnutChartType: ChartType = 'doughnut';

  period = signal<Period>('month');
  customFrom = signal<string>('');
  customTo = signal<string>('');
  disabledCategories = signal<Set<number>>(new Set());

  constructor(
    public service: TransactionsService,
    public categoriesService: CategoriesService,
    public auth: AuthService,
    private router: Router
  ) {}

  chartOptions = {
  plugins: {
    legend: {
      labels: {
        color: '#8b92a8',
        font: { family: 'DM Sans', size: 12 },
        padding: 16,
        boxWidth: 10,
        boxHeight: 10
      }
    }
  },
  cutout: '65%'
};

  logout() {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }

  setPeriod(p: Period) {
    this.period.set(p);
  }

  setCustomFrom(value: string) {
    this.customFrom.set(value);
  }

  setCustomTo(value: string) {
    this.customTo.set(value);
  }

  toggleCategory(id: number) {
    this.disabledCategories.update(set => {
      const next = new Set(set);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  isCategoryEnabled(id: number) {
    return !this.disabledCategories().has(id);
  }

  private filteredTransactions = computed(() => {
    const now = new Date();
    const all = this.service['_transactions']();

    return all.filter(t => {
      const date = new Date(t.date);

      // period filter
      if (this.period() === 'day') {
        const diff = now.getTime() - date.getTime();
        if (diff / (1000 * 60 * 60 * 24) > 1) return false;
      } else if (this.period() === 'week') {
        const diff = now.getTime() - date.getTime();
        if (diff / (1000 * 60 * 60 * 24) > 7) return false;
      } else if (this.period() === 'month') {
        const diff = now.getTime() - date.getTime();
        if (diff / (1000 * 60 * 60 * 24) > 30) return false;
      } else if (this.period() === 'custom') {
        const from = this.customFrom();
        const to = this.customTo();
        if (from && date < new Date(from)) return false;
        if (to && date > new Date(to)) return false;
      }

      // category filter
      if (this.disabledCategories().has(t.categoryId)) return false;

      return true;
    });
  });

  filteredIncome = computed(() =>
    this.filteredTransactions()
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0)
  );

  filteredExpense = computed(() =>
    this.filteredTransactions()
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0)
  );

  filteredBalance = computed(() => this.filteredIncome() - this.filteredExpense());

  // per-category breakdown for the chart
  categoryChartData = computed(() => {
    const transactions = this.filteredTransactions().filter(t => t.type === 'expense');
    const categories = this.categoriesService.categories();

    const map = new Map<number, number>();
    transactions.forEach(t => {
      map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount);
    });

    const labels: string[] = [];
    const data: number[] = [];
    const colors: string[] = [];

    categories.forEach(c => {
      if (map.has(c.id)) {
        labels.push(c.name);
        data.push(map.get(c.id)!);
        colors.push(c.color);
      }
    });

    // add remaining balance as a segment
    const balance = this.filteredBalance();
    if (balance > 0) {
      labels.push('Remaining');
      data.push(balance);
      colors.push('#4caf50');
    }

    return {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        hoverOffset: 6
      }]
    };
  });

  periodLabel = computed(() => {
    if (this.period() === 'day') return 'Today';
    if (this.period() === 'week') return 'This Week';
    if (this.period() === 'month') return 'This Month';
    const from = this.customFrom() || '...';
    const to = this.customTo() || '...';
    return `${from} → ${to}`;
  });

  allCategories = computed(() => this.categoriesService.categories());

  hasData = computed(() =>
    this.filteredIncome() > 0 || this.filteredExpense() > 0
  );
}