import { Injectable } from '@angular/core';
import { HttpInterceptor } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { UiService } from '../services/ui.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(private ui: UiService) {}

  intercept(req: any, next: any) {
    return next.handle(req).pipe(
      catchError(err => {
        this.ui.setError(err.message || 'Server error');
        return throwError(() => err);
      })
    );
  }
}