import { IResponse } from './response';

export interface IHttpTemplate extends IResponse {
  capabilityPrinting: boolean;
  templates: ITemplateGroup[]
}

export interface ITemplate {
  guid?: string;
  template?: string;
  name: string;
  quantity: number;
}

export interface ITemplateGroup {
  name: string;
  isGroup: boolean;
  guid?: string;
  rows?: ITemplateGroup[];
  count?: number;
}



export interface ISendTemplateTask {
  userid: string;
  tasks: string[];
}

export interface IHttpTemplateTask extends IResponse{
  tasks: ITemplateTask[];
}

export interface ITemplateTask {
  guid: string;
  templates: {
    default: boolean;
    printed: boolean;
    quantity: number;
    template: string
  }[]
}
