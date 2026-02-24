import { IResponse } from './response';

export interface IUser extends IResponse {
  UserName: string;
  UserOS: string;
  barcode: string;
  fio: string;
  id: number;
  isMerch: boolean;
  isValid: boolean;
  newSession: boolean;
  proxy: any;
  session_start: Date
}
