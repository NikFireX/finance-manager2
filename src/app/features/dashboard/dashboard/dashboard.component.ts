import { Component, OnInit, computed } from '@angular/core';
import { TransactionsService } from '../../../core/services/transactions.service';
import { ChartType } from 'chart.js';


@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  doughnutChartType: ChartType = 'doughnut';

  constructor(public service: TransactionsService) {}

  ngOnInit() {
  }

  chartData = computed(() => {
    const summary = this.service.categorySummary();

    const colors = summary.labels.map((_, i) => {
      const category = this.service['categoriesService'].categories()[i];
      return category?.color || '#ccc';
    });

    return {
      labels: summary.labels,
      datasets: [
        {
          data: summary.data,
          backgroundColor: colors,
        },
      ],
    };
  });
}
