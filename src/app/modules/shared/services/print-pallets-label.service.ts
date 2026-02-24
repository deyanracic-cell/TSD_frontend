import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { RestService } from './rest.service';
import { UrlModels } from '../../../models/urls.model';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';
import { PrintFormat, PrintLabel } from '../helpers/print-label.enum';
import { Presets } from 'app/common/presets';

@Injectable()
export class PrintPalletsLabelService {

  constructor(private _restService: RestService) { }


  public print(params): Observable<any> {
    return this._restService.post(UrlModels.apiPrintPalletsLabel, params)
  }

  public printLabels(params: {
    type: PrintLabel|string,
    format: PrintFormat|string,
    count: number
  }): Observable<{
    error: boolean,
    mes?: string,
    barcodes?: Array<string>
  }|Object> {
    return this._restService
      .post(
        UrlModels.apiPrintLabels,
        {...params, userId: this._restService.auth.id},
        Presets.defaultSettings,
        {},
        0,
        true
      )
      .pipe(map(hmsResponseHandler));
  }
}
