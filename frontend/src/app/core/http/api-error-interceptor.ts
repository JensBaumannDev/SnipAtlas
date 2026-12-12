import {
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, switchMap, tap, throwError } from 'rxjs';
import { hasCode, isUnreachable } from './api-error';
import { ServerStatus } from './server-status';
import { Session } from '../auth/session';

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('/api/')) {
    return next(request);
  }
  const session = inject(Session);
  const status = inject(ServerStatus);
  return withCsrfRetry(request, next, session).pipe(
    tap({
      next: (event) => markReachable(event, status),
      error: (error: unknown) => handleError(error, session, status),
    }),
  );
};

function withCsrfRetry(
  request: HttpRequest<unknown>,
  next: HttpHandlerFn,
  session: Session,
): Observable<HttpEvent<unknown>> {
  const retry = () => session.refreshCsrf().pipe(switchMap(() => next(request)));
  return next(request).pipe(
    catchError((error: unknown) =>
      hasCode(error, 'csrf_failed') ? retry() : throwError(() => error),
    ),
  );
}

function markReachable(event: HttpEvent<unknown>, status: ServerStatus): void {
  if (event instanceof HttpResponse) {
    status.unreachable.set(false);
  }
}

function handleError(error: unknown, session: Session, status: ServerStatus): void {
  status.unreachable.set(isUnreachable(error));
  if (hasCode(error, 'not_authenticated')) {
    session.clear();
  }
}
