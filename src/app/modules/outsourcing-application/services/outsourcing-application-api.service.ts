import { Injectable } from "@angular/core";
import { UrlModels } from "app/models/urls.model";
import { RestService } from "app/modules/shared/services/rest.service";
import { Observable } from "rxjs";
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
import * as moment from "moment";

@Injectable()
export class OutsourcingApplicationApiService
  implements OutsourcingApplicationApi {
  private userid = "";

  private getData(month: number): string {
    const currentYear = new Date().getFullYear();
    const date = new Date(currentYear, month, 1);
    return moment(date).format("YYYYMMDD");
  }

  constructor(private rest: RestService) {
    this.userid = this.rest.auth.id;
  }

  /**
   * Поиск списка доступных пользователю направлений
   * @returns {Observable<HttpDirection>}
   */
  findDirections(): Observable<HttpDirection> {
    return this.rest.get(
      UrlModels.apiDirections.replace("{user_id}", this.userid)
    );
  }

  /**
   * Поиск информации по текущей заявке
   * @returns {Observable<HttpApplicationOutsourcing>}
   */
  getApplication(
    directionCode: string,
    month: number
  ): Observable<HttpApplicationOutsourcing> {
    return this.rest.get(
      UrlModels.service1c +
        `/outsourcing/application/${
          this.userid
        }/${directionCode}/${this.getData(month)}`
    );
  }

  /**
   * Поиск списка видов услуг
   * @returns {Observable<HttpOutsourcingTypeWork>}
   */
  getTypeWork(directionCode: string): Observable<HttpOutsourcingTypeWork> {
    return this.rest.get(
      UrlModels.service1c +
        `/outsourcing/typeWork/${this.userid}/${directionCode}`
    );
  }

  /**
   * Поиск шаблонов графика
   * @returns {Observable<HttpOutsourcingSchedule>}
   */
  getSchedule(directionCode: string): Observable<HttpOutsourcingSchedule> {
    return this.rest.get(
      UrlModels.service1c +
        `/outsourcing/schedule/${this.userid}/${directionCode}`
    );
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
      dateStart: moment(r.dateStart).toISOString(true),
      dateEnd: moment(r.dateEnd).toISOString(true),
      guidSchedule: r.scheduleGuid,
      comment: r.comment,
    }));
    return this.rest.post(
      UrlModels.service1c +
        `/outsourcing/application/${
          this.userid
        }/${directionCode}/${this.getData(month)}`,
      {
        data: data,
      }
    );
  }

  /**
   * Поиск информации по банку часов
   * @returns {Observable<HttpOutsourcingBankOfHours>}
   */
  getBankOfHours(
    directionCode: string,
    month: number
  ): Observable<HttpOutsourcingBankOfHours> {
    return this.rest.get(
      UrlModels.apiTimeBank
        .replace("{direction_code}", directionCode)
        .replace("{date}", this.getData(month))
    );
  }
}
