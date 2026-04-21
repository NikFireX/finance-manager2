import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Category } from '../../shared/models/category.model';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CategoriesService {

  private api = `${environment.apiUrl}/categories`;

  private _categories = signal<Category[]>([]);

  categories = computed(() => this._categories());

  constructor(private http: HttpClient) {}

  load() {
    return this.http.get<Category[]>(this.api).pipe(
      tap(data => this._categories.set(data))
    );
  }

  getById(id: number): Category | undefined {
    return this._categories().find(c => c.id === id);
  }
}