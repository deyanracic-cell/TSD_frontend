import { Injectable } from '@angular/core';
import {RestService} from './rest.service';
import {Observable} from 'rxjs/Observable';
import {UrlModels} from '../../../models/urls.model';

@Injectable()
export class SendTwofaMessageService {

  constructor( private _restService: RestService) {
  }

  public get(UserOS): Observable<any> {
    return this._restService.post(UrlModels.apiSendTwoFA, {'UserOS': UserOS})
  }
}
