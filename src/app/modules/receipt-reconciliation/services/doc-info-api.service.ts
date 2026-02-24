import {Injectable} from "@angular/core";
import {RestService} from "../../shared/services/rest.service";
import {Observable} from "rxjs";
import {UrlModels} from "../../../models/urls.model";
import {map} from "rxjs/operators";
import {hmsResponseHandler} from "../../../helpers/hmsHandler";
import {
  DocumentReco,
  DocumentList,
} from "../interfaces/document.interface";

@Injectable({
  providedIn: 'root'
})
export class DocInfoApiService {

  private _guidReceiptDoc: string[] = [];
  private _flagCallAPI = false;
  private _guidRecalculationDoc = ''

  constructor(
    private restService: RestService,
  ) { }


  get flagCallAPI(): boolean { return this._flagCallAPI }
  set flagCallAPI(value: boolean) { this._flagCallAPI = value }

  get guidRecalculationDoc(): string { return this._guidRecalculationDoc; }
  set guidRecalculationDoc (value: string) { this._guidRecalculationDoc = value; }

  get guidReceiptDoc(): string[] { return this._guidReceiptDoc; }
  set guidReceiptDoc (value: string[]) { this._guidReceiptDoc = value; }

  getPalletDoc(barcodePallet: string): Observable<DocumentList> {
    return this.restService.get(UrlModels.apiPalletDoc, {barcode: barcodePallet})
      .pipe(map(hmsResponseHandler));
  }

  clearDoc() {
    this._guidRecalculationDoc = ''
    this._guidReceiptDoc = []
  }

  postRowAdd(quantity: number[], barcode: string, code: string, guidCode: string, date: string): Observable<DocumentReco> {
    return this.restService.post(UrlModels.apiRowAdd(guidCode), {
      data: {
        code: code,
        barcode: barcode,
        quantity: quantity[0],
        quantityfact: quantity[1],
        quantitydefect: quantity[2],
        quantityexpired: quantity[3],
        quantitykgs: quantity[4],
        quantitydefecttk: quantity[5],
        productiondate: date
      }}).pipe(map(hmsResponseHandler));
  }

  delRowDel(guidWare: string, guidDoc: string): Observable<DocumentReco> {
    return this.restService.delete(UrlModels.apiRowAdd(guidDoc), {
      guidline: guidWare
    }).pipe(map(hmsResponseHandler));
  }
}
