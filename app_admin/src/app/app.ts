import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './app.css',
})
export class App {
  private readonly authService = inject(AuthService);

  protected get isLoggedIn() {
    return this.authService.isLoggedIn();
  }

  protected get currentUserName() {
    return this.authService.currentUser()?.name ?? 'Admin';
  }

  protected logout() {
    this.authService.logout();
  }
}
