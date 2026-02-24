import { IResponse } from './response';

export interface IHttpRevaluationWares extends IResponse {
  actions: IRevaluationSegment[] | IRevaluationRack[] | IRevaluationWare[];
  totalQuantity?: number;
}

export interface IRevaluationSegment {
  code: string;
  name: string;
  data: IRevaluationWare[];
  totalQuantity: number;
}

export interface IRevaluationRack {
  rackName: string;
  sites: IRevaluationSite[];
}

export interface IRevaluationSite {
  siteBarcode?: string;
  siteName: string;
  data: IRevaluationWare[];
  totalQuantity: number;
}

export interface IRevaluationWare {
  totalQuantity: number;
  task: string;
  printed: number;
  setted: number;
  site: string;
  wares: { code: string, name: string };
  price: { new: number, old: number, percentchange: number };
  template?: {
    default: boolean;
    printed: boolean;
    quantity: number;
    template: string;
    name: string
  }[]
  quantity: number;
  unit: string;
}
