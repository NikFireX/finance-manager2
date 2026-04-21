import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { TransactionsService } from '../services/transactions.service';

@Injectable({
  providedIn: 'root'
})
export class TransactionsResolver implements Resolve<any> {

  constructor(private service: TransactionsService) {}

  resolve() {
    return this.service.load();
  }
}