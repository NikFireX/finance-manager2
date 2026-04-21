import { Pipe, PipeTransform } from '@angular/core';
import { Transaction } from '../models/transaction.model';

@Pipe({
  name: 'amountColor'
})
export class AmountColorPipe implements PipeTransform {

  transform(tx: Transaction): string {
    return tx.type === 'income' ? 'green' : 'red';
  }
}