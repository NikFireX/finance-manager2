import { Component, OnInit } from '@angular/core';
import { TransactionsService } from '../../../../core/services/transactions.service';
import { CategoriesService } from '../../../../core/services/categories.service';
import { AuthService } from '../../../../core/auth/auth.service';
import { LimitService } from '../../../../core/services/limit.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-transactions-list',
  templateUrl: './transactions-list.component.html',
})
export class TransactionsListComponent implements OnInit {
  displayedColumns = ['title', 'amount', 'category', 'date', 'actions'];
  showConfirmModal = false;
  showLimitModal = false;
  limitInput: number | null = null;

  constructor(
    public service: TransactionsService,
    public categoriesService: CategoriesService,
    public auth: AuthService,
    public limitService: LimitService,
    private router: Router
  ) {}

  ngOnInit() {
    this.service.load().subscribe();
    this.categoriesService.load().subscribe();
    this.limitService.load().subscribe();   // ← load limit from db
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/auth/login']);
  }

  delete(id: number) {
    this.service.delete(id).subscribe();
  }

  get sortField() { return this.service['_sortField'](); }
  get sortDir() { return this.service['_sortDir'](); }

  onPage(event: any) {
    this.service.setPage(event.pageIndex);
    this.service.setPageSize(event.pageSize);
  }

  editing: any = null;
  edit(tx: any) { this.editing = tx; }
  onSaved() { this.editing = null; }

  openConfirmModal() { this.showConfirmModal = true; }
  cancelClear() { this.showConfirmModal = false; }
  confirmClear() {
    this.showConfirmModal = false;
    this.service.clearOldTransactions().subscribe();
  }

  openLimitModal() {
    this.limitInput = this.limitService.limit();
    this.showLimitModal = true;
  }

  cancelLimit() { this.showLimitModal = false; }

  saveLimit() {
    this.limitService.setLimit(this.limitInput).subscribe();
    this.showLimitModal = false;
  }

  removeLimit() {
    this.limitService.setLimit(null).subscribe();
    this.showLimitModal = false;
  }

  get isUnderLimit(): boolean {
    const limit = this.limitService.limit();
    if (limit === null) return false;
    return this.service.balance() <= limit;
  }
}