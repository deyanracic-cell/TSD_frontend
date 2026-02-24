import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import {Observable} from "rxjs";
import {UrlModels} from "../../../models/urls.model";
import {map} from "rxjs/operators";
import {hmsResponseHandler} from "../../../helpers/hmsHandler";
import { BoxManagementWare } from "../helpers/box-management-models";

@Injectable({
  providedIn: 'root'
})
export class BoxManagementService {

  constructor(
    private restService: RestService
  ) { }

  get userId() {
    return this.restService.auth.id;
  }

  /**
   * Получить инф о коробке
   * @param barcode ШК коробки
   */
  getBox(barcode: string): Observable<Object> {
    return this.restService.get(
      UrlModels.apiBoxBarcode(barcode)).pipe(map(hmsResponseHandler)
    );
  }

  /**
   * Расформировать коробку
   * @param barcode ШК коробки
   */
  deleteBox(barcode: string): Observable<Object> {
    return this.restService.delete(
      UrlModels.apiBoxBarcode(barcode)).pipe(map(hmsResponseHandler)
    );
  }

  /**
   * Положить товар в коробку
   * @param barcode ШК коробки
   * @param ware товар
   */
  postBoxWares(barcode: string, ware: BoxManagementWare): Observable<Object> {
    return this.restService
      .post(UrlModels.apiBoxBarcodeWares(barcode), {
        waresCode: ware.code,
        dateOfManufacture: ware.dateOfManufacture,
        alcoMarks: ware.getAlcomarks(),
        count: ware.code,
        userId: this.userId
      })
      .pipe(map(hmsResponseHandler));
  }

  /**
   * Удалить товар из коробки
   * @param barcode ШК коробки
   * @param ware товар
   */
  deleteBoxWares(barcode: string, ware: BoxManagementWare): Observable<Object> {
    return this.restService
      .delete(
        UrlModels.apiBoxBarcodeWares(barcode), 
        {
          waresCode: ware.code,
          alcoMarks: ware.getAlcomarks(),
          count: ware.code,
          userId: this.userId
        }
      )
      .pipe(map(hmsResponseHandler));
  }
}
