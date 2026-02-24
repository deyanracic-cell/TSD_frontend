import {HourBankMain} from "./workers-bank.interface";

export interface Direction extends HttpResponse {
  mainstream: string;
  nightTimeStart: number;
  nightTimeEnd: number;
  edit: boolean;
  data: Employee[];
  bank: HourBankMain
  noRestrict: boolean;
}

export interface Employee {
  Code: string;
  Name: string;
  FullName: string;
  Female: boolean;
  Period: string;
  PresenceView: string;
  Presence: number;
  Overwork: number;
  Night: number;
  TimeSkud: number;
  TimeStart: string;
  TimeEnd: string;
  verifDay: boolean;
  verifNight: boolean;
  ExtraWork: boolean;
  Position: string;
  Proxy: string;
  Zones: Zone[];
  lunchTime: number
}

export interface Zone {
  zoneName: string;
  zoneCode: string;
}

export interface HttpResponse {
  error: boolean;
  mes: string;
  errorCode: number;
}
