import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { SystemMessageService } from '../../shared/services/system-message.service';
import { Presets } from '../../../common/presets';

@Injectable()
export class FamilyService {
    private _fammily: any = [];

    constructor(
        private _restService: RestService,
        private _systemMesService: SystemMessageService
    ) {
    }

    // /family/detail/{КодМагазина}/{КодСемьи}
    public fillFamilyInfo(shop: any, family: any ): Observable<any> {
      return this._restService.get(UrlModels.apiFamilyInfo.replace('{shop}', shop).replace('{family}', family),
        {},
        Presets.settingsWithServiceStorageForQuotHor);
    }

    get familyInfo(): any {
      return this._fammily;
    }

}
