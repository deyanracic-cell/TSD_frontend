import { Injectable } from '@angular/core';
import { RestService } from '../../../shared/services/rest.service';
import { UrlModels } from '../../../../models/urls.model';

@Injectable()
export class WorkersTrackingResource {
    constructor(
        private _restService: RestService
    ) {}

    public getWorkersInfo() {
        return this._restService.get(UrlModels.apiWorkersInfo1c, {userId: this._restService.auth['id']});
    }
}
