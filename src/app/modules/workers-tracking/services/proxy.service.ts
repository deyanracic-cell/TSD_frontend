import { Injectable } from '@angular/core';
// <<<<<<< HEAD:src/app/services/proxy.service.ts

import { RestService } from '../../../modules/shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';

// =======
// import { RestService } from '../../shared/services/rest.service';
// import { UrlModels } from '../../../models/urls.model';
// >>>>>>> wt-module:src/app/modules/workers-tracking/services/proxy.service.ts
import { Observable } from 'rxjs/Rx';

@Injectable()
export class ProxyService {
    constructor(
        private _restService: RestService
    ) {}

    public addProxy(userid: any, proxy: string): Observable<any> {
        const params: any = {
            controller: 'add',
            code: userid,
            proxy: proxy
        };

        return this._restService
            .post(
                UrlModels.apiProxy,
                params );
    }
}
