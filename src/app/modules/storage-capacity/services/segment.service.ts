import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { SystemMessageService } from '../../shared/services/system-message.service';
import { Presets } from '../../../common/presets';

@Injectable()
export class SegmentService {
    private _segment: any = [];

    constructor(
        private _restService: RestService,
        private _systemMesService: SystemMessageService
    ) {
    }

    // segment/detail/{КодМагазина}/{КодСегмента}
    public fillSegmentInfo(shop: any, family: any ): Observable<any> {
        return this._restService.get(UrlModels.apiSegmentInfo.replace('{shop}', shop).replace('{segment}', family),
          {},
          Presets.settingsWithServiceStorageForQuotHor);
    }

    get familyInfo(): any {
      return this._segment;
    }

    public getCategories(segment, shopId): Observable<any> {
      return this._restService.get(UrlModels.apiCuaGetCategoryBySegment.replace('{segments}', segment).replace('{shopId}', shopId),
        {}, Presets.settingsWithLocalStorage)
    }
    public getFamilies(categories, shopId): Observable<any> {
      return this._restService.get(UrlModels.apiCuaGetFamilyByCategory.replace('{categories}', categories)
          .replace('{shopId}', shopId),
        {}, Presets.settingsWithLocalStorage)
    }

}
