import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Session } from '../state/session';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let session: Session;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(Session);
    session.start('token-1');
  });

  afterEach(() => backend.verify());

  it('sends the token to the API', () => {
    http.get('/api/servers').subscribe();
    const request = backend.expectOne('/api/servers');
    expect(request.request.headers.get('Authorization')).toBe('Bearer token-1');
    request.flush([]);
  });

  it('keeps the token away from the login itself', () => {
    http.post('/api/auth/login', {}).subscribe();
    const request = backend.expectOne('/api/auth/login');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({ token: 't' });
  });

  it('ends the visit when the token is refused', () => {
    const expire = vi.spyOn(session, 'expire').mockImplementation(() => undefined);
    http.get('/api/servers').subscribe({ error: () => undefined });
    backend.expectOne('/api/servers').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(expire).toHaveBeenCalled();
  });

  it('leaves a wrong login to the form', () => {
    const expire = vi.spyOn(session, 'expire').mockImplementation(() => undefined);
    http.post('/api/auth/login', {}).subscribe({ error: () => undefined });
    backend.expectOne('/api/auth/login').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(expire).not.toHaveBeenCalled();
  });
});
