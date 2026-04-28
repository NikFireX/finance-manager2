import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth/auth.service';
import { tap, catchError } from 'rxjs/operators';
import { of, Observable } from 'rxjs';

interface LimitRecord {
  id?: number;
  userId: number;
  value: number;
}

@Injectable({ providedIn: 'root' })
export class LimitService {
  private api = 'http://127.0.0.1:3000/limits';
  private _limit = signal<number | null>(null);
  private _recordId = signal<number | null>(null);

  limit = computed(() => this._limit());

  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  load(): Observable<any> {
    const user = this.auth.user();
    if (!user) return of(null);

    return this.http.get<LimitRecord[]>(`${this.api}?userId=${user.id}`).pipe(
      tap((records) => {
        if (records.length) {
          this._limit.set(records[0].value);
          this._recordId.set(records[0].id!);
        } else {
          this._limit.set(null);
          this._recordId.set(null);
        }
      }),
      catchError(() => of(null)),
    );
  }

  setLimit(value: number | null): Observable<any> {
    const user = this.auth.user();
    if (!user) return of(null);

    if (value === null) {
      const id = this._recordId();
      if (!id) return of(null);

      return this.http.delete(`${this.api}/${id}`).pipe(
        tap(() => {
          this._limit.set(null);
          this._recordId.set(null);
        }),
      );
    }

    const existingId = this._recordId();

    if (existingId) {
      return this.http
        .put<LimitRecord>(`${this.api}/${existingId}`, {
          userId: user.id,
          value,
        })
        .pipe(
          tap((record) => {
            this._limit.set(record.value);
          }),
        );
    }

    return this.http
      .post<LimitRecord>(this.api, {
        userId: user.id,
        value,
      })
      .pipe(
        tap((record) => {
          this._limit.set(record.value);
          this._recordId.set(record.id!);
        }),
      );
  }
}
