import { Injectable } from '@angular/core';
import { UrlModels } from 'app/models/urls.model';
import { Observable } from 'rxjs';
import { ApiWareRest } from '../models/api.model';
import { RestService } from './rest.service';

/**
 * Сервис для работы с API общего назначения.
 */
@Injectable({
  providedIn: 'root'
})
export class CommonApiService {

  constructor(
    private rest: RestService,
  ) { }

  /**
   * Запрашивает данные об остатках товара в 1С.
   * @param barcode штрихкод или код товара для которого требуется получить данные об остатке товара.
   * @returns стрим с ответом api.
   */
  public getWaresRest(barcode: string): Observable<ApiWareRest> {
    return this.rest.get(UrlModels.service1c + `/wares/${barcode}/rest`);
  }

}
