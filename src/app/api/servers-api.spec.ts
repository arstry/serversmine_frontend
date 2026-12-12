import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { errorMessage, ServersApi } from './servers-api';

describe('ServersApi', () => {
  let api: ServersApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ServersApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts lifecycle actions to the server', () => {
    api.lifecycle('paper', 'restart').subscribe();
    const request = http.expectOne('/api/servers/paper/restart');
    expect(request.request.method).toBe('POST');
    request.flush({ name: 'paper', state: 'running', status: 'Up' });
  });

  it('sends only the changed config keys', () => {
    api.updateConfig('fabric', { env: { HOST_PORT: '25570' } }).subscribe();
    const request = http.expectOne('/api/servers/fabric/config');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ env: { HOST_PORT: '25570' } });
    request.flush({ build: {}, env: { HOST_PORT: '25570' } });
  });

  it('reads the reason from problem details', () => {
    const error = new HttpErrorResponse({ status: 400, error: { detail: 'Unknown key X in env' } });
    expect(errorMessage(error)).toBe('Unknown key X in env');
  });
});
