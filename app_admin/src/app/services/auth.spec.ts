import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth';

describe('AuthService', () => {
    let service: AuthService;
    let httpTesting: HttpTestingController;

    beforeEach(() => {
        sessionStorage.clear();

        TestBed.configureTestingModule({
            providers: [AuthService, provideRouter([]), provideHttpClient(withXhr()), provideHttpClientTesting()],
        });

        service = TestBed.inject(AuthService);
        httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTesting.verify();
        sessionStorage.clear();
    });

    it('stores the session after login', () => {
        service.login('administrator@example.test', 'Synthetic-Admin-Password-2026').subscribe();

        const request = httpTesting.expectOne('/api/login');
        expect(request.request.method).toBe('POST');
        request.flush({
            token: 'test-token',
            user: {
                id: '1',
                name: 'Travlr Admin',
                email: 'administrator@example.test',
                role: 'admin',
            },
        });

        expect(service.isLoggedIn()).toBe(true);
        expect(service.token()).toBe('test-token');
        expect(service.currentUser()?.email).toBe('administrator@example.test');
    });
});
