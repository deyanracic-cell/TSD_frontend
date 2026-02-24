import { Injectable } from '@angular/core';
// <<<<<<< HEAD:src/app/services/deviations.service.ts
import { Observable } from 'rxjs/Rx';
import { RestService } from '../../../modules/shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
// =======
// import { Observable } from 'rxjs/Rx';
// import { UrlModels } from '../../../models/urls.model';
// import { RestService } from '../../shared/services/rest.service';
// >>>>>>> wt-module:src/app/modules/workers-tracking/services/deviations.service.ts

@Injectable()
export class DeviationsService {
    constructor(
        private _restService: RestService
    ) {}

    public getDeviations(): Observable<any> {
        return this._restService
            .get(UrlModels.apiDeviations);
    }
}
