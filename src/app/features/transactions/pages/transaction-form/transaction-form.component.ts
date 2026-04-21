import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { TransactionsService } from '../../../../core/services/transactions.service';
import { CategoriesService } from '../../../../core/services/categories.service';
import { Input, Output, EventEmitter, OnChanges, OnInit } from '@angular/core';

@Component({
  selector: 'app-transaction-form',
  templateUrl: './transaction-form.component.html',
})
export class TransactionFormComponent implements OnChanges, OnInit{
  form = this.fb.group({
    title: ['', Validators.required],
    amount: [0, Validators.required],
    type: ['expense'],
    categoryId: [null, Validators.required],
    date: [''],
  });
  @Input() editData: any;
  @Output() saved = new EventEmitter<void>();

  ngOnChanges() {
    if (this.editData) {
      this.form.patchValue(this.editData);
    }
  }

  constructor(
    private fb: FormBuilder,
    private service: TransactionsService,
    public categoriesService: CategoriesService,
  ) {}

  ngOnInit() {
    this.categoriesService.load().subscribe();
  }

  submit() {
    if (this.form.invalid) return;

    if (this.editData) {
      this.service
        .update(this.editData.id, this.form.value as any)
        .subscribe(() => {
          this.saved.emit();
          this.form.reset();
        });
    } else {
      this.service
        .add(this.form.value as any)
        .subscribe(() => this.form.reset());
    }
  } 
}
