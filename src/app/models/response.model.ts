export interface ResponseInterface {
  error: boolean;
  mes?: string; // from 1C API
  message?: string; // from DJ API
  errorCode?: number;
}
