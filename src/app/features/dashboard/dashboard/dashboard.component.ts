import { Component, computed } from '@angular/core';
import { TransactionsService } from '../../../core/services/transactions.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';
import { ChartType } from 'chart.js';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  doughnutChartType: ChartType = 'doughnut';

  constructor(
    public service: TransactionsService,
    private auth: AuthService,
    private router: Router
  ) {}

  logout() {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }

  chartData = computed(() => {
    const summary = this.service.categorySummary();
    const colors = summary.labels.map((_, i) => {
      const category = this.service['categoriesService'].categories()[i];
      return category?.color || '#ccc';
    });

    return {
      labels: summary.labels,
      datasets: [{
        data: summary.data,
        backgroundColor: colors,
      }]
    };
  });
}