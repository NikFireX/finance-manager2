import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryColorPipe } from './pipes/category-color.pipe';
import { AmountColorPipe } from './pipes/amount-color.pipe';
import { LoaderComponent } from './ui/loader/loader.component';
import { SkeletonComponent } from './ui/skeleton/skeleton.component';


@NgModule({
  declarations: [
    CategoryColorPipe,
    AmountColorPipe,
    LoaderComponent,
    SkeletonComponent
  ],
  imports: [CommonModule],
  exports: [
    CategoryColorPipe,
    AmountColorPipe,
    LoaderComponent 
  ]
})
export class SharedModule {}