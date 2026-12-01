import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ContactRequest } from '../models/contact-request';

export interface SentRequest {
  id: number | null;
}

interface FormToken {
  token: string;
}

@Service()
export class RequestApi {
  private readonly http = inject(HttpClient);

  formToken(): Observable<string> {
    return this.http
      .get<FormToken>('/api/requests/form-token/')
      .pipe(map(({ token }) => token));
  }

  send(request: ContactRequest, website: string, formToken: string): Observable<SentRequest> {
    return this.http.post<SentRequest>('/api/requests/', { ...request, website, formToken });
  }
}
