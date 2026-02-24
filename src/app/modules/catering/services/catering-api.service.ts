import { Injectable } from '@angular/core';
import { RestService } from 'app/modules/shared/services/rest.service';
import { UrlModels } from 'app/models/urls.model';
import { Observable } from 'rxjs';
import { BarcodeInfoWare, HttpCateringRows, HttpDocumentCatering } from '../models/catering';

@Injectable({
  providedIn: 'root'
})
export class CateringApiService {

  private userid = ''

  constructor(private rest: RestService) {
    this.userid = this.rest.auth.id
  }

  /**
   * Запрашивает активное задание кейтеринга на сервере или создает новое, в случае его отсутствия.
   * @param userid идентификатор пользователя.
   * @returns {Observable}
   */
  getTask(): Observable<HttpDocumentCatering> {
    return this.rest.post(UrlModels.catering, { userid: this.userid })
  }

  /**
   * Запрашивает товары кейтеринга с сервера.
   * @param guid идентификатор документа кейтеринга.
   * @returns {Observable}
   */
  getRows(guid: string): Observable<HttpCateringRows> {
    return this.rest.get(UrlModels.cateringRows(guid))
  }

  /**
   * Добавляет товар в документ кейтеринга.
   * @param guid идентификатор документа кейтеринга.
   * @param ware данные добавляемого товара.
   * @param quantity количество добавляемого товара.
   * @returns {Observable}
   */
  addWare(guid: string, ware: BarcodeInfoWare, quantity: number, flowMode: boolean): Observable<HttpCateringRows> {
    const requesData = {
      type: 'CATERING',
      guid: guid,
      userId: this.userid,
      waresBarcode: ware.code,
      quantity: quantity,
      flowMode: flowMode
    }
    return this.rest.post(UrlModels.cateringRows(guid), requesData)
  }

  /**
   * Удаляет товар из задания кейтеринга.
   * @param guid идентификатор документа, в котором удаляется товар.
   * @param wareCode код удаляемого товара.
   * @returns {Observable}
   */
  delWare(guid: string, wareCode: string): Observable<HttpCateringRows> {
    return this.rest.delete(
      UrlModels.cateringRows(guid),
      {
        type: 'CATERING',
        guid: guid,
        userId: this.userid,
        waresBarcode: wareCode
      })
  }

  /**
   * Завершает задание кейтеринга.
   * @param guid идентификатор задания кейтеринга.
   * @returns {Observable}
   */
  closeTask(guid: string): Observable<HttpCateringRows> {
    return this.rest.put(
      `${UrlModels.catering}/${guid}/status`,
      {
        guid: guid,
        status: 'DONE'
      }
    )
  }

}
