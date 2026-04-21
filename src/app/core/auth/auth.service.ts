import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../../shared/models/user.model';
import { tap } from 'rxjs/operators';
import { switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private api = `http://127.0.0.1:3000/users`;

  private _user = signal<User | null>(null);

  user = computed(() => this._user());
  isAuthenticated = computed(() => !!this._user());

  constructor(private http: HttpClient) {
    this.restoreSession();
  }

  login(email: string, password: string) {
  return this.http
    .get<User[]>(`${this.api}?email=${email}&password=${password}`)
    .pipe(
      tap(users => {
        console.log('LOGIN RESPONSE:', users);
        if (users.length) {
          this._user.set(users[0]);
          localStorage.setItem('user', JSON.stringify(users[0]));
        } else {
          throw new Error('Invalid credentials');
        }
      })
    );
}

  logout() {
    this._user.set(null);
    localStorage.removeItem('user');
  }

  private restoreSession() {
    const user = localStorage.getItem('user');
    if (user) {
      this._user.set(JSON.parse(user));
    }
  }

  register(email: string, password: string) {
  return this.http.get<User[]>(`${this.api}?email=${email}`).pipe(
    switchMap(users => {
      if (users.length) {
        throw new Error('User already exists');
      }

      return this.http.post<User>(this.api, { email, password });
    })
  );
}
}
