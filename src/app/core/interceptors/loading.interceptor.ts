import { Injectable } from '@angular/core';
import { HttpInterceptor } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
import { UiService } from '../services/ui.service';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  constructor(private ui: UiService) {}

  intercept(req: any, next: any) {
    if (req.url.includes('users') || req.url.includes('limits')) {
      return next.handle(req);
    }

    this.ui.showLoader();

    return next.handle(req).pipe(finalize(() => this.ui.hideLoader()));
  }
}
