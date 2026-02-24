import { Injectable } from '@angular/core';
import { RestService } from './rest.service';
import { Observable } from 'rxjs/Observable';
import { UrlModels } from '../../../models/urls.model';

@Injectable()
export class GetTwoFAService {

  constructor(private _restService: RestService) { }

  public get(params): Observable<any> {
    return this._restService.post(UrlModels.apiGetTwoFA, {data: params})
  }
}
