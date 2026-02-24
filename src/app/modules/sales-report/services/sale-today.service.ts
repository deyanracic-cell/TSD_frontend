import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Rx';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';

@Injectable()
export class SaleTodayService {
    constructor(
      private _restService: RestService
    ) {}

    public getSaleToday(): Observable<any> {
        return this._restService
            .get(UrlModels.apiSaleToday);
    }
}
