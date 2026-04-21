import { Component } from '@angular/core';
import { UiService } from '../../../core/services/ui.service';

@Component({
  selector: 'app-loader',
  templateUrl: './loader.component.html'
})
export class LoaderComponent {
  constructor(public ui: UiService) {}
}