import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  // Clone request to add a header without mutating the original
  const cloned = req.clone({
    setHeaders: { 'X-Requested-With': 'AngularExamApp' },
  });

  // Forward request and handle HTTP errors centrally if needed
  return next(cloned).pipe(
    catchError((err) => {
      console.error('HTTP error:', err.status);
      return throwError(() => err);
    })
  );
};
