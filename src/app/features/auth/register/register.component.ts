import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html'
})
export class RegisterComponent {

  form = this.fb.group({
    email: ['', Validators.required],
    password: ['', Validators.required]
  });

  error = '';

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {}

  submit() {
    if (this.form.invalid) return;

    const { email, password } = this.form.value;

    this.auth.register(email!, password!).subscribe({
      next: () => {
        this.auth.login(email!, password!).subscribe(() => {
          this.router.navigate(['/']);
        });
      }
    });
  }
}