import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../services/auth';

import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  const authService = {
    isLoggedIn: jasmine.createSpy('isLoggedIn').and.returnValue(false),
    login: jasmine.createSpy('login').and.returnValue(
      of({
        token: 'test-token',
        user: {
          id: '1',
          name: 'Travlr Admin',
          email: 'admin@travlr.com',
          role: 'admin',
        },
      })
    ),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: () => null,
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('requires email and password before signing in', () => {
    expect(component).toBeTruthy();
    component['onSubmit']();
    expect(authService.login).not.toHaveBeenCalled();
  });
});
