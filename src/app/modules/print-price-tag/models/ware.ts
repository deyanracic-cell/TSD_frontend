import { ITemplate } from './template';
import { IResponse } from './response';

export interface IHttpWare extends IResponse {
  wares: IWare[]
}

export interface IWare {
  name: string;
  code: string;
  price: number;
  rest: number;
  templates: ITemplate[]
}

/**
 * Описание шаблона ценников номенклатуры для последующей печати.
 */
export interface PriceTagTemplate {
  /* Код или штрихкод номенклатуры. */
  barcode: string;
  /* Идентификатор (guid) шаблона ценника. */
  template?: string;
  /* Количество ценников с заданным шаблоном */
  quantity: number
}
