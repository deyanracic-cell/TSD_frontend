import { Injectable } from '@angular/core';
import { RestService } from "../../shared/services/rest.service";
import { IUser } from "../../print-price-tag/models/user";
import {Observable} from "rxjs";
import {UrlModels} from "../../../models/urls.model";
import {map} from "rxjs/operators";
import {hmsResponseHandler} from "../../../helpers/hmsHandler";
import {DelRecycliWare, IHttpDocument} from "../models/ware";

@Injectable({
  providedIn: 'root'
})
export class ApiRecyclingbaseService {

  private readonly user: IUser = this.rest.auth;

  constructor(private rest: RestService) { }
  // Метод создания документа -------------------------------
  CreateDocument(data: {userid: string}): Observable<any> {
    return this.rest.post(UrlModels.recyclingCreate, data)
      .pipe(
        map(hmsResponseHandler)
      )
  }
  // Метод нахождения активного документа по id пользователя ------------------------
  GetActiveRecyclingDoc(userId: string): Observable<IHttpDocument> {
    return this.rest.get(UrlModels.recyclingCheek(userId), {userid: userId})
  }
  // Метод нахождения активного документа по guid документа ------------------------
  GetActiveRecyclingDocGuid(guid: string): Observable<IHttpDocument> {
    return this.rest.get(UrlModels.recyclingCheek(guid), {guid: guid})
  }

  getUser(): IUser {
    return this.user;
  }

  // Функция нахождения id пользователя --------------------------------
  getUserId(): string {
    return this.getUser().id.toString();
  }
  // Метод удаление документа -----------------------------------------
  DelActiveWares(deleteWare: DelRecycliWare): Observable<IHttpDocument> {
    return this.rest.delete(UrlModels.recyclingAdd, {...deleteWare})
  }
  // Метод завершения документа -----------------------------------------
  CompleteTaskRecycling(guid: string, status: 'DONE' | 'CLOSE'): Observable<any> {
    return this.rest.put(UrlModels.recyclingComplet(guid), {status})
  }
  // Метод добавление товара в документа -----------------------------------------
  AddWaresRecycling(ware: {
    userid: string,
    type: string,
    guid: string,
    waresBarcode: string,
    quantity: string,
    unit: string
  }): Observable<IHttpDocument> {
    return this.rest.post(UrlModels.recyclingAdd, ware)
  }
}
