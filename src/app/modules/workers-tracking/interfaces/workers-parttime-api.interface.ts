import {Direction} from "./workers-api.interface";
import {IWorkersTrackingOutsourcingEmployee} from "./workers-tracking-outsourcing.interface";
import {HourBankMain} from "./workers-bank.interface";

export interface IReflectParttime {
  guid: string;
  date: string;
  workhours: number
}

export interface CombinedResponseInterface {
  mainEmployess: Direction
  employessOutsourcing: IWorkersTrackingOutsourcingEmployee[]
  employessPartTime: ISelectionParttime
}

export interface ISelectionParttime extends IResponceHeader {
  noRestrict: boolean;
  sidejobs: IParttime[];
  bank: HourBankMain;
}

export interface IParttime {
  Shift: string;
  Name: string;
  Position: string;
  Division: string;
  DivisionID: string;
  TimeStart: string;
  TimeEnd: string;
  WorkHours: number;
  Evaluation: number;
  TimesheetCreated: boolean;
  isTabulating?: boolean;
}

export interface IResponceHeader {
  error: boolean;
  mes: string;
  errorCode: number;
}
