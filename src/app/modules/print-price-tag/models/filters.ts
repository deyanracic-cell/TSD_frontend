import { IResponse } from './response';

export interface IHttpFilter extends IResponse {
  filters: IActionFilter
}

export interface IActionFilter {
  direction: IDirection[];
  segment: ISegment[];
  sites: IRack[];
  date: IDate[];
}

export interface IDate {
  date: string;
  selected: boolean;
}

export class DatePromo implements IDate{
  date: string
  selected: boolean
  
  constructor(date: string, selected: boolean){
    this.date = date
    this.selected = selected
  }
}

export interface IDirection {
  directionCode: string;
  directionName: string
  selected: boolean;
}

export interface ISegment {
  segmentCode: string;
  segmentName: string
  selected: boolean;
}

export interface IRack {
  rackName: string;
  rackBarcode: string;
  sites: ISite[]
  selected: boolean;
}

export interface ISite {
  siteBarcode: string;
  siteName: string;
  selected: boolean;
}

export interface IWaresFilter {
  filterByPrinted?: 'all' | 'printed' | 'notPrinted' | 'setted';
  group: '' | 'segment' | 'site';
  direction: string[];
  segment: string[];
  parent: { type: string, guid: string }[]
  site: string[];
  offset: number;
  limit: number;
  order: '' | 'price desc' | 'price asc'
}

