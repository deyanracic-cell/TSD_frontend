import {
  InterfaceInterface,
  InterfaceWareInterface, SoftChequeInterface,
  UnitInterface,
  UserInterface
} from './soft-cheque-generation.models';

export interface ApiResponse {
  error: boolean;
  code?: number;
  message?: string;
  result: any;
}

export interface InterfaceResponse extends ApiResponse {
  result: InterfaceInterface;
}

export interface InterfacesResponse extends ApiResponse {
  result: InterfaceInterface[];
}

export interface BoolResponse extends ApiResponse {
  result: boolean;
}

export interface UserResponse extends ApiResponse {
  result: UserInterface;
}

export interface InterfaceWareResponse extends ApiResponse {
  result: InterfaceWareInterface;
}

export interface UnitsResponse extends ApiResponse {
  result: UnitInterface[];
}

export interface UnitResponse extends ApiResponse {
  result: UnitInterface;
}

export interface SoftChequeResponse extends ApiResponse {
  result: SoftChequeInterface;
}
