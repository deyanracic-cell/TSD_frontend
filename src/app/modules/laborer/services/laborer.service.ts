import { Injectable } from '@angular/core';

import { Observable } from 'rxjs/Observable';

import { RestService } from '../../shared/services/rest.service';

@Injectable()
export class LaborerService {

  private requestPrefix: string;

  private _typecode: string;
  get typecode(): string { return this._typecode; }
  set typecode(value: string) { this._typecode = value; }

  private _documentNumber: number;
  get documentNumber(): number { return this._documentNumber; }
  set documentNumber(value: number) { this._documentNumber = value; }

  private _waresList: Array<Object>;
  get waresList(): Array<Object> { return this._waresList; }
  set waresList(value: Array<Object>) { this._waresList = value; }

  streamSlideToggle: boolean;

  constructor(
    private restService: RestService
  ) {
    this.init();
  }

  private init(): void {
    this.requestPrefix = 'service1c/';
    this._typecode = '';
    this._documentNumber = 0;
    this._waresList = [];
    this.streamSlideToggle = false;
  }

  /**
   * Method create document in 1S with specified status - 0, 1, R.
   */
  createDocument(status = 'R'): Observable<Object> {
    const params: Object = {
      userid: this.restService.auth.id,
      status: status
    };

    return this.restService.post(this.requestPrefix + this.typecode, params);
  }

  /**
   * Method return document data.
   * @param documentNumber number of document
   */
  getDocument(documentNumber: number = this.documentNumber): Observable<Object> {
    return this.restService.get(this.requestPrefix + this.typecode + '/' + documentNumber);
  }

  /**
   * Method change status of document in 1S.
   * @param status status of document in 1S
   * @param documentNumber number of document in 1S
   */
  changeDocumentStatus(status = 1, documentNumber: number = this.documentNumber): Observable<Object> {
    const params: Object = {
      status: status
    };

    return this.restService.put(this.requestPrefix + this.typecode + '/' + documentNumber, params);
  }

  /**
   * Method remove document from 1S.
   * @param documentNumber number of document in 1S
   */
  removeDocument(documentNumber: number = this.documentNumber): Observable<Object> {
    return this.restService.delete(this.requestPrefix + this.typecode + '/' + documentNumber);
  }

  /**
   * Method returns last unfinished document from 1S.
   */
  getActiveDocument(typecode: string = this.typecode): Observable<Object> {
    return this.restService.get(this.requestPrefix + this.typecode + '/active/' + this.restService.auth.id);
  }

  /**
   * Method change or add wares data in document from 1S.
   * @param barcode wares barcode
   * @param amount wares amount
   * @param documentNumber number of document from 1S
   */
  addOrChangeDocumentLine(barcode: string, amount: number, documentNumber: number = this.documentNumber): Observable<Object> {
    const params: Object = {
      userid: this.restService.auth.id,
      barcode: barcode,
      quantity: amount
    };

    return this.restService.post(this.requestPrefix + this.typecode + '/' + documentNumber + '/wares', params);
  }

  /**
   * Method remove wares line in document from 1S.
   * @param barcode wares barcode
   * @param documentNumber document number from 1S
   */
  removeWaresDocumentLine(barcode: string, documentNumber: number = this.documentNumber): Observable<Object> {
    const params: Object = {
      userid: this.restService.auth.id,
      barcode: barcode
    };

    return this.restService.delete(this.requestPrefix + this.typecode + '/' + documentNumber + '/wares', params);
  }

}
