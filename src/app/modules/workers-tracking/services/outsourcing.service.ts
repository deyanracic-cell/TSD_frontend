import { Injectable } from "@angular/core";
import { RestService } from "../../shared/services/rest.service";
import { EMPTY, Observable, of, throwError } from "rxjs";
import * as moment from "moment";
import { catchError, map } from "rxjs/operators";
import { hmsResponseHandler } from "../../../helpers/hmsHandler";
import {
  HttpOutsourcingBankOfHours,
  IWorkersTrackingOutsourcingEmployee,
  IWorkersTrackingOutsourcingEmployeeData,
} from "../interfaces/workers-tracking-outsourcing.interface";
import { UrlModels } from "../../../models/urls.model";
import { SystemMessageService } from "../../shared/services/system-message.service";
import { getNightPlan } from "../workers-tracking.helpers";
import { DirectionsService } from "./directions.service";
import { OutsourcingTypeWork } from "app/modules/outsourcing-application/models/outsourcing-application.models";
import {Router} from "@angular/router";
import {HourBankOutsourcing} from "../interfaces/workers-bank.interface";

@Injectable()
export class OutsourcingService {
  get userId() {
    return this.rest.auth.id;
  }

  constructor(
    private rest: RestService,
    private messenger: SystemMessageService,
    private directionsService: DirectionsService,
    private router: Router
  ) {}

  getOutsourcingList(
    date: Date,
    directionCode: string
  ): Observable <{
    data: IWorkersTrackingOutsourcingEmployee[],
    bank: HourBankOutsourcing[],
    noRestrict: boolean
  }> {
    const m = moment(date);
    return this.rest
      .get(
        `${UrlModels.service1c}/outsourcing/active/${this.userId}/${m.format(
          "YYYYMMDD"
        )}/${directionCode}`
      )
      .pipe(
        map(hmsResponseHandler),
        map(({ data, bank, noRestrict}) => {
          const tableContent = data.reduce(
          (acc, element) => {
            const index = acc.findIndex((i) => i.nameGuid === element.nameGuid)
            element.timeStart = moment(
              element.timeStart,
              "YYYY-MM-DDThh:mm:ss"
            ).toDate();
            element.timeEnd = moment(
              element.timeEnd,
              "YYYY-MM-DDThh:mm:ss"
            ).toDate();
            const { day, night } = getNightPlan(
              +element.timeStart,
              +element.timeEnd,
              this.directionsService.nightTimeStart,
              this.directionsService.nightTimeEnd,
              [],
              date
            );
            // element.planDay = Math.floor((day ? day.time : 0) / 3600000);
            element.planNight = Math.floor((night ? night.time : 0) / 3600000);
            const data = {
              guidStringTask: element.guidStringTask,
              directionName: element.directionName,
              directionCode: element.directionCode,
              externalMarket: element.externalMarket,
              timeStart: element.timeStart,
              timeEnd: element.timeEnd,
              confirmation: element.confirmation,
              nightTime: element.nightTime,
              typeWork: element.typeWork,
              codeTypeWork: element.codeTypeWork,
              counterParty: element.counterParty,
              guidCounterParty: element.guidCounterParty,
              verifWork: element.verifWork,
              presence: element.presence,
              presenceNight: element.presenceNight,
              planDay: element.planDay,
              planNight: element.planNight,
              rating: element.rating,
              paid: element.paid,
            }
            // === Проверяем пересечение времени ===
            const hasOverlap = (existingShifts: any[], newShift: any): boolean => {
              return existingShifts.some(s => {

                const overlapMs =
                  Math.min(newShift.timeEnd, s.timeEnd) -
                  Math.max(newShift.timeStart, s.timeStart);

                // Если overlap больше 1 часа, то считаем что пересекается и запрещаем
                return overlapMs > 3600000;
              });
            };

            if (index !== -1) {
              // Если уже есть смены у этого сотрудника
              const existingData = acc[index].data;
              if (!hasOverlap(existingData, data)) {
                existingData.push(data);
              }
            } else {
              // Новое физлицо — создаём запись
              acc.push({
                name: element.name,
                nameGuid: element.nameGuid,
                data: [data],
              });
            }
              return acc // возвращаем собранное
          }, []
      )

          // data.forEach((employee) => {
          //   employee.timeStart = moment(
          //     employee.timeStart,
          //     "YYYY-MM-DDThh:mm:ss"
          //   ).toDate();
          //   employee.timeEnd = moment(
          //     employee.timeEnd,
          //     "YYYY-MM-DDThh:mm:ss"
          //   ).toDate();
          //   const { day, night } = getNightPlan(
          //     +employee.timeStart,
          //     +employee.timeEnd,
          //     this.directionsService.nightTimeStart,
          //     this.directionsService.nightTimeEnd,
          //     [],
          //     date
          //   );
          //   employee.planDay = Math.floor((day ? day.time : 0) / 3600000);
          //   employee.planNight = Math.floor((night ? night.time : 0) / 3600000);
          // });
          return {data: tableContent, bank: bank, noRestrict: noRestrict};
        }),
        catchError((err) => {
          if (this.router.url !== '/employees/plan') {
            this.messenger.systemErrorMessage = err.message;
          }
          return of({ data: [] ,  bank: [], noRestrict: false });
        })
      );
  }

  postOutsourcingWorkTime(
    employeeData: IWorkersTrackingOutsourcingEmployeeData[]
  ): Observable<boolean> {
    return this.rest
      .post(
        `${UrlModels.service1c}/outsourcing/worktime/${
          this.userId
        }/${moment().format("YYYYMMDD")}`,
        { data: employeeData }
      )
      .pipe(
        map(hmsResponseHandler),
        map(() => true),
        catchError((err) => {
          this.messenger.systemErrorMessage = err.message;
          return EMPTY;
        })
      );
  }

  putOutsourcingWorkTime(
    employeeData: IWorkersTrackingOutsourcingEmployeeData[]
  ): Observable<boolean> {
    return this.rest
      .put(
        `${UrlModels.service1c}/outsourcing/worktime/${
          this.userId
        }/${moment().format("YYYYMMDD")}`,
        { data: employeeData }
      )
      .pipe(
        map(hmsResponseHandler),
        map(() => true),
        catchError((err) => {
          this.messenger.systemErrorMessage = err.message;
          return EMPTY;
        })
      );
  }

  getTypeWork(
    directionCode: string
  ): Observable<{ data: OutsourcingTypeWork[] }> {
    return this.rest.get(
      UrlModels.service1c +
        `/outsourcing/typeWork/${this.userId}/${directionCode}`
    );
  }

  /**
   * Поиск информации по банку часов
   * @returns {Observable<HttpOutsourcingBankOfHours>}
   */
  getBankOfHours(
    directionCode: string,
    date: Date
  ): Observable<HttpOutsourcingBankOfHours> {
    return this.rest.get(
      UrlModels.apiTimeBank
        .replace("{direction_code}", directionCode)
        .replace("{date}", moment(date).format("YYYYMMDD"))
    );
  }
}
