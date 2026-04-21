import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { CategoriesService } from '../services/categories.service';

@Injectable({
  providedIn: 'root'
})
export class CategoriesResolver implements Resolve<any> {

  constructor(private service: CategoriesService) {}

  resolve() {
    return this.service.load();
  }
}