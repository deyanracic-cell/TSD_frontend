import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { SystemMessageService } from '../../shared/services/system-message.service';


@Injectable()
export class TimeTypeService {
    private _timeTypes: any = [];

    constructor(
        private _restService: RestService,
        private _systemMesService: SystemMessageService
    ) {
      this.fillTimeTypes();
    }

    private fillTimeTypes() {
        return this._restService.get(UrlModels.apiTimeTypes)
          .subscribe(
            (res: any) => {
              if (res.error === false) {
                this._timeTypes = res.data;
              } else {
                this._systemMesService.systemErrorMessage = res;
              }
            },
            (err: any) => {
              this._systemMesService.systemErrorMessage = err;
            }
          );
    }

    get timeTypes(): any{
      return this._timeTypes;
    }
    get timeTypesReplaceable() {
      return this._timeTypes ? this._timeTypes.filter(t => t['Replaceable']) : [];
    }

    get timeTypesPart_Time() {
      return this._timeTypes ? this._timeTypes.filter(t => t['LetterKey'] === "Я" || t['LetterKey'] === "НН") : []
    }

  public getName(letterKey: string) {
      let a = '';
        this._timeTypes.forEach (function (item: any) {
            if (item.LetterKey === letterKey) {
                a = item.Name;
            }
        });
      return (a);
    };
}
