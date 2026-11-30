import { HttpErrorResponse } from '@angular/common/http';

export const mensajeError = (err: unknown): string => {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'No se pudo conectar con el servidor';
    return err.error?.message ?? 'Ocurrió un error inesperado';
  }
  return err instanceof Error ? err.message : 'Ocurrió un error inesperado';
};
