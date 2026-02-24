import { Injectable } from "@angular/core";
import { RestService } from "app/modules/shared/services/rest.service";
import { Observable, of } from "rxjs";
import { OutsourcingApplicationApi } from "../interfaces/outsourcing-application-api.interface";
import {
  ApplicationAddData,
  HttpApplicationOutsourcing,
  HttpDirection,
  HttpOutsourcingBankOfHours,
  HttpOutsourcingSchedule,
  HttpOutsourcingTypeWork,
  HttpResponse,
} from "../models/outsourcing-application.models";
import { UrlModels } from "app/models/urls.model";

@Injectable()
export class OutsourcingApplicationApiMockService
  implements OutsourcingApplicationApi {
  private userid = "";

  constructor(private rest: RestService) {
    console.log("Using mock: OutsourcingApplicationApiMockService");

    this.userid = this.rest.auth.id;
  }

  /**
   * Поиск списка доступных пользователю направлений
   * @returns {Observable<HttpDirection>}
   */
  findDirections(): Observable<HttpDirection> {
    const mockData: HttpDirection = {
      error: false,
      mes: "",
      errorCode: 0,
      data: [
        {
          streamCode: "М",
          streamName: "Направление овощи и фрукты",
          streamEdit: true,
        },
      ],
    };
    return of(mockData);
  }

  /**
   * Поиск списка доступных пользователю направлений
   * @returns {Observable<HttpApplicationOutsourcing>}
   */
  getApplication(
    directionCode: string,
    month: number
  ): Observable<HttpApplicationOutsourcing> {
    const mockData: HttpApplicationOutsourcing = {
      error: false,
      mes: "",
      errorCode: 0,
      data: [
        {
          gender: "М",
          typeWork: "Выкладка товара",
          guidTypeWork: "Выкладка товара",
          dateStart: "2023-05-01",
          dateEnd: "2023-05-11",
          schedule: "произвольный",
          guidSchedule: "произвольный",
          guidStringTask: 'test'
        },
        {
          gender: "М",
          typeWork: "Выкладка товара",
          guidTypeWork: "Выкладка товара",
          dateStart: "2023-05-01",
          dateEnd: "2023-05-11",
          schedule: "произвольный",
          guidSchedule: "произвольный",
          guidStringTask: 'test'
        },
        {
          gender: "М",
          typeWork: "Выкладка товара",
          guidTypeWork: "Выкладка товара",
          dateStart: "2023-05-01",
          dateEnd: "2023-05-11",
          schedule: "произвольный",
          guidSchedule: "произвольный",
          guidStringTask: 'test'
        },
      ],
    };
    return of(mockData);
  }

  /**
   * Поиск списка видов услуг
   * @returns {Observable<HttpOutsourcingTypeWork>}
   */
  getTypeWork(directionCode: string): Observable<HttpOutsourcingTypeWork> {
    const mockData: HttpOutsourcingTypeWork = {
      error: false,
      mes: "",
      errorCode: 0,
      data: [
        {
          code: "М",
          guid: "М",
          name: "Выкладка товара",
        },
        {
          code: "2",
          guid: "2",
          name: "Повар",
        },
      ],
    };
    return of(mockData);
  }

  /**
   * Поиск шаблонов графика
   * @returns {Observable<HttpOutsourcingSchedule>}
   */
  getSchedule(directionCode: string): Observable<HttpOutsourcingSchedule> {
    const mockData: HttpOutsourcingSchedule = {
      error: false,
      mes: "",
      errorCode: 0,
      data: [
        {
          guid: "М",
          name: "2 / 2",
        },
        {
          guid: "2",
          name: "5 / 2",
        },
      ],
    };
    return of(mockData);
  }

  /**
   * Изменяет текущую или создает новую заявку для аутсорсеров
   * @returns {Observable<HttpResponse>}
   */

  saveApplication(
    row: ApplicationAddData[],
    directionCode: string,
    month: number
  ): Observable<HttpResponse> {
    const data = row.map((r) => ({
      count: r.count,
      gender: r.gender,
      guidTypeWork: r.typeWorkGuid,
      dateStart: r.dateStart.toISOString(),
      dateEnd: r.dateEnd.toISOString(),
      guidSchedule: r.scheduleGuid,
      comment: r.comment,
    }));
    const mockData: HttpResponse = {
      error: false,
      mes: "",
      errorCode: 0,
    };
    return of(mockData);
  }

  /**
   * Поиск информации по банку часов
   * @returns {Observable<HttpOutsourcingBankOfHours>}
   */
  getBankOfHours(
    directionCode: string,
    month: number
  ): Observable<HttpOutsourcingBankOfHours> {
    const mockData: HttpOutsourcingBankOfHours = {
      error: false,
      mes: "",
      errorCode: 0,
      data: {
        rest: 50,
        all: 200,
      },
    };
    return of(mockData);
  }
}
