import { Injectable } from '@angular/core';
import { RestService } from './rest.service';
import { UrlModels } from '../../../models/urls.model';
import { Observable } from 'rxjs';

@Injectable()
export class BuyerInfoService {

    public options: any;
    public errorMsg: string;
    private _auth: any;
    public res: any;

    constructor (
        private _restService: RestService
    ) {
        this.options = null;
        this._auth = _restService.auth;
    }

    getBuyerInfo(barcode: string): Observable<any> {
        return this._restService.get(UrlModels.apiBuyerInfo.replace('{barcode}', barcode));
    }
}
