import { Injectable } from '@angular/core';

import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';

import { Observable } from 'rxjs/Observable';

@Injectable()
export class CashboxService {
  public errorMsg: string;
  public res: any;

  constructor(private _restService: RestService) {
  }

  getAmount(): Observable<any> {
    return this._restService.get(UrlModels.apiCashboxes, {});
  }

  getCashboxList(): Observable<any> {
    return this._restService.get(UrlModels.apiCashboxes, {});
  }

  public create(): any {
    const params: any = {
      userId: this._restService.auth.id
    };

    return this._restService
      .post(UrlModels.apiCashboxCheck.replace(':controller', 'create'), {}, params);
  }

  public update(taskid: number, taskstatus: number, cashBox: any): any {
    const params: any = {
      userId: this._restService.auth.id,
      taskid: taskid,
      taskstatus: taskstatus,
      cashBox: cashBox
    };

    return this._restService
      .post(UrlModels.apiCashboxCheck.replace(':controller', 'update'), params);
  }
}
