import { Observable } from "rxjs";
import {
  ApplicationAddData,
  HttpApplicationOutsourcing,
  HttpDirection,
  HttpOutsourcingBankOfHours,
  HttpOutsourcingSchedule,
  HttpOutsourcingTypeWork,
  HttpResponse,
} from "../models/outsourcing-application.models";

export interface OutsourcingApplicationApi {
  findDirections(): Observable<HttpDirection>;
  getApplication(
    directionCode: string,
    month: number
  ): Observable<HttpApplicationOutsourcing>;
  getTypeWork(directionCode: string): Observable<HttpOutsourcingTypeWork>;
  getSchedule(directionCode: string): Observable<HttpOutsourcingSchedule>;
  saveApplication(
    row: ApplicationAddData[],
    directionCode: string,
    month: number
  ): Observable<HttpResponse>;
  getBankOfHours(
    directionCode: string,
    month: number
  ): Observable<HttpOutsourcingBankOfHours>;
}
