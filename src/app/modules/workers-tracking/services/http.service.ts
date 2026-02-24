import { Injectable } from '@angular/core';
import {Observable, throwError} from "rxjs";
import {UrlModels} from "../../../models/urls.model";
import {RestService} from "../../shared/services/rest.service";
import {catchError, finalize, map, tap} from "rxjs/operators";
import {SystemMessageService} from "../../shared/services/system-message.service";
import {Direction} from "../interfaces/workers-api.interface";
import {IWorkersTrackingOutsourcingEmployee} from "../interfaces/workers-tracking-outsourcing.interface";
import {OutsourcingService} from "./outsourcing.service";
import {WorkersParttimeApiService} from "./workshop-parttime-api.service";
import {ISelectionParttime} from "../interfaces/workers-parttime-api.interface";
import {HourBankOutsourcing} from "../interfaces/workers-bank.interface";

@Injectable({
  providedIn: 'root',
})
export class HttpService {
  constructor(
    private _restService: RestService,
    private messenger: SystemMessageService,
    private outsourcingService: OutsourcingService,
    private api: WorkersParttimeApiService,
  ) {}

  getMainEmployess (id: any, day: string, directionsCode: string, params: any): Observable<Direction> {
    return this._restService.get(
      UrlModels.apiTrackingTable1c
        .replace("{user_id}", id)
        .replace("{day}", day)
        .replace("{directions}", directionsCode), params
    ).pipe(
      map((response: Direction) => {
        return response;
      }),
      catchError(() => {
        // Логирование ошибки и переброс дальше
        this.messenger.systemErrorMessage  = "Не удалось загрузить информацию по основным сотрудникам"
        return throwError("Не удалось загрузить информацию по периодам");
      }),
      finalize((): void => {})
      );
  }

  getEmployessOutsourcing(
    streamCode: string,
    date?: Date
  ): Observable<{ data: IWorkersTrackingOutsourcingEmployee[], bank: HourBankOutsourcing[], noRestrict: boolean}> {
    if (!date) date = new Date();
    return this.outsourcingService
      .getOutsourcingList(date, streamCode)
      .pipe(
        map(({ data, bank, noRestrict }) => ({ data, bank, noRestrict })),
        catchError((error) => {
          const message = error ? error.message : "Не удалось загрузить информацию по сотрудникам из внешней биржи"
          return throwError(new Error(message));
        }),
        finalize(() => {})
      );
  }

  getEmployessParttime(date: string, streamCode: string): Observable<ISelectionParttime> {
    return this.api.getSidejob(date, streamCode) // Добавляем return
      .pipe(
        map((response: ISelectionParttime) => {
          return response;
        }),
        catchError(() => {
          return throwError("Не удалось загрузить информацию по сотрудникам из внутренней бирже");
        }),
        finalize((): void => {})
      );
  }
}
