import { Pipe, PipeTransform } from '@angular/core';
import { CategoriesService } from '../../core/services/categories.service';

@Pipe({
  name: 'categoryColor',
  pure: false
})
export class CategoryColorPipe implements PipeTransform {

  constructor(private categoriesService: CategoriesService) {}

  transform(categoryId: number): string {
    const category = this.categoriesService.getById(categoryId);
    return category?.color || '#ccc';
  }
}