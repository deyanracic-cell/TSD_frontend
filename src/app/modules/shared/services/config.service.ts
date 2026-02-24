import { Injectable } from '@angular/core';

import { UrlModels } from '../../../models/urls.model';
import { RestService } from './rest.service';

import { Observable } from 'rxjs/Observable';
import { Subject } from 'rxjs/Subject';

import { SystemMessageService } from './system-message.service';

@Injectable()
export class ConfigService {
  private _config: Array<any>;
  private _dataIsRecieved: boolean;
  private _dataRecieved: Subject<boolean>;

  constructor(private _restService: RestService,
              private _systemMesService: SystemMessageService
  ) {
    this.getData();
    this._dataRecieved = <Subject<boolean>>new Subject();
  }

  private setDataRecieved(resp) {
    this._dataIsRecieved = resp;
    this._dataRecieved.next(resp);
  };

  private getData() {
    this._config = [];
    this._restService.get(UrlModels.apiShopSettings)
        .subscribe(
          (res: any) => {
              if (!this._systemMesService.isError(res)) {
                this._config = res;
                this.setDataRecieved(true);
            }
          },
          (err: any) => this._systemMesService.systemErrorMessage = err
          );
  };

  get config(): Array<any>{
    return this._config;
  }

  get dataIsRecieved(): boolean{
    return this._dataIsRecieved;
  }

  get dataRecieved(): Observable<boolean>{
    return this._dataRecieved.asObservable();
  }
}
