import { Injectable } from "@angular/core";
import { Observable } from "rxjs/Observable";
import { RestService } from "../../shared/services/rest.service";
import { UrlModels } from "../../../models/urls.model";
import {
  ISelectionParttime,
  IResponceHeader,
  IReflectParttime
} from "../interfaces/workers-parttime-api.interface";

@Injectable()
export class WorkersParttimeApiService {
  private userid = "";

  constructor(private rest: RestService) {
    this.userid = this.rest.auth.id;
  }

  getSidejob(dateRequest: string, direction: string): Observable<ISelectionParttime> {
    return this.rest.get(UrlModels.getSideJod, {'date': dateRequest, "division": direction});
  }

  ReflectParttime(reflect: IReflectParttime): Observable<IResponceHeader> {
    return this.rest.post(UrlModels.postSideJod, reflect)
  }
}
