import { Injectable } from "@angular/core";
import {
  ApplicationAddData,
  BankOfHours,
  Direction,
  MonthData,
  OutsourcingSchedule,
  OutsourcingTypeWork,
} from "../models/outsourcing-application.models";

@Injectable()
export class OutsourcingApplicationStoreService {
  direction: Direction;
  month: MonthData;
  typeWork: OutsourcingTypeWork[];
  schedule: OutsourcingSchedule[];
  newData: ApplicationAddData[];
  bankOfHours: BankOfHours;

  constructor() {}

  public clear(): void {
    this.direction = null;
    this.month = null;
    this.bankOfHours = {rest: 0, all: 0};
    this.typeWork = [];
    this.schedule = [];
    this.newData = [];
  }
}
