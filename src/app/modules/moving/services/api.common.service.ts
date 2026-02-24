import { Injectable } from '@angular/core';
import { Observable } from "rxjs";
import { IHttpPrinter } from "../../print-price-tag/models/printer";
import { UrlModels } from "../../../models/urls.model";
import { RestService } from "../../shared/services/rest.service";
import { IUser } from "../../print-price-tag/models/user";

@Injectable({
  providedIn: 'root'
})
export class ApiCommonService {

  private readonly user: IUser = this.rest.auth;

  constructor(private rest: RestService) { }

  getUser(): IUser {
    return this.user;
  }

  getUserId(): string {
    return this.getUser().id.toString();
  }

  GetPrinters(): Observable<IHttpPrinter> {
    return this.rest.get(UrlModels.printers)
  }
}
