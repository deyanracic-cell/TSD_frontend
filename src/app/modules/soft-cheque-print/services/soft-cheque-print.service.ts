import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { SoftChequePrintWareModel } from '../models/soft-cheque-print.models';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from '../../../helpers/hmsHandler';

@Injectable()
export class SoftChequePrintService {

  constructor(private rest: RestService) { }

  createAndPrintCheque(wares: SoftChequePrintWareModel[], printer: string): Observable<any> {
    return this.rest.post(UrlModels.apiSoftChequePrintCreate, {wares, printer})
      .pipe(map(hmsResponseHandler));
  }

  checkPrinter(printer: string): Observable<any> {
    return this.rest.post(UrlModels.apiSoftChequePrintCheck, {printer})
      .pipe(map(hmsResponseHandler));
  }
}
