import { Component } from '@angular/core';
import { UiService } from './core/services/ui.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent {
  constructor(public ui: UiService) {
    localStorage.clear()
  }
}