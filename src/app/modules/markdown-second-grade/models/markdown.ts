export interface IHttpStartUserTaskResponse {
  error: boolean,
  mes: string,
  errorCode: number,
  task: string,
  revaluationSecondGradeNumber: string,
  revaluationSecondGrade: string
}

export interface IHttpMarkdownGoodsReplacementList {
  error: boolean,
  mes: string,
  errorCode: number,
  data: IHttpMarkdownGoodsReplacementListItem[]
}


export interface IHttpMarkdownGoodsReplacementListItem {
  guid: string,
  name: string,
}


export interface IHttpMarkdownDocWares {
  error: boolean,
  mes: string,
  errorCode: number,
  task: string,
  guid: string,
  number: string,
  data: IHttpMarkdownDocWaresItem[]
}

export interface IHttpMarkdownDocWaresItem {
  guidline: string,
  guidgood: string,
  name: string,
  codegood: string,
  coderepl: string,
  guidgoodrepl: string,
  namerepl: string,
  units: string,
  quantity: number
}

export interface IHttpAddWare {
  guid: string,
  data: IHttpAddWareItem
}

export interface IHttpAddWareItem {
  guidgood: string,
  guidgoodrepl: string,
  units: string,
  quantity: number,
}

export interface IHttpAddWareResponse {
  error: boolean,
  mes: string,
  errorCode: number,
  guid: string,
  data: IHttpMarkdownDocWaresItem[]
}

export interface IHttpAddWareResponseItem {
  guidline: string,
  guidgood: string,
  name: string,
  guidgoodrepl: string,
  namerepl: string,
  units: string,
  quantity: number
}

export interface IHttpGetUserTask {
  error: boolean,
  mes: string,
  errorCode: number,
  REVALUATIONSECONDGRADE: {
    nam: string,
    quantity: number,
    tasks: IUserTask[]
  }
}

export interface IUserTask {
  guid: string,
  status: string,
  name: string,
  num: string,
  date: string,
}

export interface IHttpUserTaskDetailsResponse {
  error: boolean;
  mes: string;
  errorCode: number;
  num: string;
  date: string;
  status: string;
  guid: string;
  type: string;
  object: {
    position: string;
    positionBarcode: string;
    palletBarcode: string;
  };
  docs: Array<{
    guid: string;
    type: string;
    name: string;
    partnerName: string;
  }>;
  wares: any[];
  segments: any[];
}

