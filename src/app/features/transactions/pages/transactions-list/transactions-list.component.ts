import { Component, OnInit } from '@angular/core';
import { TransactionsService } from '../../../../core/services/transactions.service';
import { CategoriesService } from '../../../../core/services/categories.service';
import { AuthService } from '../../../../core/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-transactions-list',
  templateUrl: './transactions-list.component.html',
})
export class TransactionsListComponent implements OnInit {
  displayedColumns = ['title', 'amount', 'category', 'date', 'actions'];

  constructor(
    public service: TransactionsService,
    public categoriesService: CategoriesService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.service.load().subscribe();
    this.categoriesService.load().subscribe();
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }

  delete(id: number) {
    this.service.delete(id).subscribe();
  }

  get sortField() {
    return this.service['_sortField']();
  }

  get sortDir() {
    return this.service['_sortDir']();
  }

  onPage(event: any) {
    this.service.setPage(event.pageIndex);
    this.service.setPageSize(event.pageSize);
  }

  editing: any = null;

  edit(tx: any) {
    this.editing = tx;
  }

  onSaved() {
    this.editing = null;
  }
}
