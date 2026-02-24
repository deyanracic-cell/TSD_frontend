import { IResponse } from './response';
import { ITemplate } from './template';

export interface IHttpTask extends IResponse {
  actions: IAction[];
}

export interface IAction {
  name: string;
  quantity: number;
  printed: number;
  setted: number;
  date: string;
  parent?: {
    type: string, guid: string
  }[];
  tasks: string[];
  templates?: ITemplate[];
}

