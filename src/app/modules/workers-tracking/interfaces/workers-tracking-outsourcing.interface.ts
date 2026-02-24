import {HourBankOutsourcing} from "./workers-bank.interface";

export interface IWorkersTrackingOutsourcingEmployee {
  name: string;
  nameGuid: string;
  bank: HourBankOutsourcing[]
  data: IWorkersTrackingOutsourcingEmployeeItem[]
  noRestrict: boolean
}
export interface IWorkersTrackingOutsourcingEmployeeItem {
  guidStringTask: string;
  directionName: string;
  directionCode: string;
  externalMarket: boolean;
  timeStart: Date;
  timeEnd: Date;
  confirmation: boolean;
  nightTime: boolean;
  typeWork: string;
  codeTypeWork: string
  counterParty: string;
  guidCounterParty: string;
  verifWork: number;
  presence?: number;
  presenceNight?: number;
  planDay?: number;
  planNight?: number;
  paid: boolean;
  rating: number;
}

export interface IWorkersTrackingOutsourcingEmployeeData {
  nameGuid: string;
  presence_view: string;
  directionCode: string;
  timeStart: string;
  codeTypeWork: string;
  presence: number;
  presenceNight: number;
  rating: number;
  guidCounterParty: string;
  guidStringTask: string;
}

export interface BankOfHours {
  rest: number;
  all: number;
}

export interface HttpResponse {
  error: boolean;
  mes: string;
  errorCode: number;
}
export interface HttpOutsourcingBankOfHours extends HttpResponse {
  data: BankOfHours;
}



