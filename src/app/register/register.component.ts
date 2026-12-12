import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../service/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  phone = '';

  constructor(private authService: AuthService, private router: Router, private route: ActivatedRoute) {}

  register() {
    if (!this.name || !this.email || !this.password) {
      alert('Please fill in name, email, and password.');
      return;
    }

    this.authService
      .register({
        name: this.name,
        email: this.email,
        password: this.password,
        phone: this.phone
      })
      .subscribe({
        next: (res) => {
          const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
          if (res?.requiresEmailConfirmation) {
            alert('Registration successful! Please check your email to confirm your account, then sign in.');
            this.router.navigate(['/login'], { queryParams: { returnUrl } });
          } else {
            alert('Registration successful!');
            this.router.navigateByUrl(returnUrl);
          }
        },
        error: (err) => {
          alert(err?.error?.error || err?.message || 'Registration failed.');
        }
      });
  }
}
