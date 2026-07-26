
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './login.css',
})
export class Login implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private redirectUrl = '/trips';

  protected readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected signingIn = false;
  protected errorMessage = '';

  ngOnInit(): void {
    const redirect = this.route.snapshot.queryParamMap.get('redirect');

    if (redirect) {
      this.redirectUrl = redirect;
    }

    if (this.authService.isLoggedIn()) {
      this.router.navigateByUrl(this.redirectUrl);
    }
  }

  protected onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password } = this.form.getRawValue();
    this.signingIn = true;
    this.errorMessage = '';

    this.authService.login(email, password).subscribe({
      next: () => {
        if (this.redirectUrl === '/trips') {
          this.router.navigate(['/trips'], {
            queryParams: {
              status: 'loggedin',
            },
          });
          return;
        }

        this.router.navigateByUrl(this.redirectUrl);
      },
      error: (error) => {
        this.errorMessage = error?.error?.message ?? 'Sign in is not available right now.';
        this.signingIn = false;
      },
    });
  }
}
