import { Injectable } from '@angular/core';

export interface IHttpDocument extends IRespons {
  data: Document;
}

export interface IRespons {
  error: boolean;
  mes: string;
  errorCode: number;
}

export interface Document {
  type: string;
  guid: string;
  number: string;
  wares: Wares[]
}

export interface Wares {
  code: string;
  name: string;
  unitName: string;
  unit: {
    name: string;
    main: string;
  }
  quantity: number;
}

export interface DelRecycliWare {
  type: string,
  guid: string,
  waresBarcode: string,
}

@Injectable({
  providedIn: 'root'
})
export class RecyclingWareService {
  scanMode: 'flow' | 'nonFlow' = 'nonFlow';
  document: Document = {
    type: '',
    guid: '',
    number: '',
    wares: []
  };
  wares: Wares = {
    code: '',
    name: '',
    unitName: '',
    unit: {
      name: '',
      main: '',
    },
    quantity: 0
  };
}
