import {Injectable} from '@angular/core';
import {UrlModels} from 'app/models/urls.model';
import {Observable} from 'rxjs/Rx';
import {RestService} from "../../shared/services/rest.service";
import {
  HttpReasonsDiscrepancies,
  HttpReceiptWaresDiscrepancies,
  ICheckDateRequest,
  IConfirmationOrder,
  IDeleteWareRes,
  IDocsOfConfirmationOrder,
  IHttpAddWare,
  IHttpCheckDateResponse,
  IHttpConfirmationOrderList,
  IHttpGetPallets,
  IHttpGetUserTask,
  IHttpGetWaresOfTask,
  IHttpGetWaresUnitList,
  IHttpResponse,
  IHttpRouteAnomalieskResponse,
  IHttpStartUserTaskResponse,
  IPrintPalletTask,
  IRouteAnomaly,
  ReasonDiscrepancieRequest
} from '../models/receipt';
import {IJobStatusResponse, JobStatus, JobType} from "../../../models/jobs";
import {hmsResponseHandler} from "../../../helpers/hmsHandler";
import {map} from "rxjs/operators";

@Injectable({
  providedIn: 'root'
})
export class ApiReceiptService {

  constructor(private rest: RestService) {
  }

  // Tasks
  getConfirmationOrder(userid: string, barcode: string, type: string): Observable<IHttpConfirmationOrderList> {
    return this.rest.get(UrlModels.receiptOrderСonfirmationlist, {userid: userid, barcode: barcode, type: type});
  }

  getUserTasks(userid: string): Observable<IHttpGetUserTask> {
    return this.rest.get(UrlModels.receiptUserTasks, {userid: userid});
  }

  startTask(userid: string, guid: string, docs: IDocsOfConfirmationOrder[], combinedDocument: boolean, barcodes?: string[], crossdocking: boolean = false):
    Observable<IHttpStartUserTaskResponse> {
    return this.rest.post(UrlModels.receiptUserStartTasks(guid),
      {userid: userid, docs: docs, type: "receiptWares", barcode: barcodes, combinedDocument: combinedDocument, crossdocking: crossdocking});
  }

  getConfirmationOrderOfTask(userid: string, guid: string) {
    return this.rest.get(UrlModels.receiptUserDocsTasks(guid), {userid: userid})
  }

  getRouteAnomalies(userid: string): Observable<IHttpRouteAnomalieskResponse> {
    return this.rest.get(UrlModels.receiptWaresRouteAnomalies(), {userid: userid})
  }

  routeSheetAnomaliesAdd(userid: string, guid: string, rows: IRouteAnomaly[]): Observable<IHttpResponse> {
    return this.rest.post(UrlModels.receiptWaresRouteAnomalies(), {userid: userid, task: guid, anomalies: rows});
  }

  attachDocsToTask(userid: string, guid: string, docs: IDocsOfConfirmationOrder[], barcodes?: string[], crossdocking?: boolean) {
    return this.rest.post(UrlModels.receiptUserDocsTasks(guid), {userid: userid, docs: docs, type: "receiptWares", barcode: barcodes, crossdocking: crossdocking})
  }

  changeTaskStatus(userid: string, guid: string, status: string, printerGuid?: string) {
    return this.rest.put(UrlModels.receiptUserStartTasks(guid), {
      userid: userid,
      status: status,
      skipCheck: false,
      printerGuid: printerGuid
    });
  }

  checkTaskStatus(userid: string, operation: JobType, clearStatus: JobStatus): Observable<IJobStatusResponse> {
    return this.rest.get(UrlModels.jobsStatus(userid), {operation: operation, clear: clearStatus});
  }

  // Pallets
  getPallets(userid: string, guid: string): Observable<IHttpGetPallets> {
    return this.rest.get(UrlModels.service1c + '/docs/receiptWares/palletsAdd', {userid: userid, task: guid})
  }

  createPallet(userid: string, guid: string) {
    return this.rest.post(UrlModels.service1c + '/docs/receiptWares/palletsAdd', {userid: userid, task: guid});
  }

  addPalletTrust(userid: string, guid: string, barcode: string) {
    return this.rest.put(UrlModels.service1c + '/docs/receiptWares/palletsAdd', {userid: userid, task: guid, barcode: barcode});
  }

  addPalletTrustAnomalies(userid: string, guid: string, anomalies: { barcode: string, anomaly: string }[]): Observable<IHttpGetPallets> {
    return this.rest.post(UrlModels.receiptWaresRouteAnomalies() + '/pallets', {userid: userid, task: guid, anomalies: anomalies});
  }

  // taskWares
  checkWare(userid: string, guid: string) {
    return this.rest.post(UrlModels.receiptUserTasksWaresCheck(guid), {userid: userid})
  }

  deleteWare(guid: string, deleteWareRes: IDeleteWareRes) {
    return this.rest.delete(UrlModels.receiptUserTasksWares(guid), deleteWareRes)
  }

  getWaresOfTask(userid: string, guid: string): Observable<IHttpGetWaresOfTask> {
    return this.rest.get(UrlModels.receiptUserTasksWares(guid), {userid: userid})
  }

  addWareOfTask(guid: string, addWare: IHttpAddWare): Observable<IHttpGetWaresOfTask> {
    return this.rest.post(UrlModels.receiptUserTasksWares(guid), addWare)
  }

  getWareUnitList(warecode: string): Observable<IHttpGetWaresUnitList> {
    return this.rest.get(UrlModels.receiptWareUnitList(warecode))
  }

  // date
  checkDate(guid: string, checkDate: ICheckDateRequest): Observable<IHttpCheckDateResponse> {
    return this.rest.post(UrlModels.receiptUserTasksWaresCheck(guid), checkDate)
  }

  // discrepancies
  getReasonsDiscrepancies(): Observable<HttpReasonsDiscrepancies> {
    return this.rest.get(UrlModels.reasonsDiscrepancies)
  }

  getWaresDiscrepancies(userid: string, task: string): Observable<HttpReceiptWaresDiscrepancies> {
    return this.rest.get(UrlModels.receiptWaresDiscrepancies(userid, task))
  }

  setWareDiscrepancie(body: ReasonDiscrepancieRequest): Observable<HttpReasonsDiscrepancies> {
    return this.rest.post(UrlModels.setReceiptWaresDiscrepancies, body)
  }

  // print
  printPallet(body: IPrintPalletTask): Observable<IHttpResponse> {
    return this.rest.post(UrlModels.receiptWaresPrintPallet(), body)
  }

  public deleteConformationOrderOfTask(userId: string, guid: string, doc: IDocsOfConfirmationOrder): Observable<IConfirmationOrder[]> {
    return this.rest.delete(UrlModels.receiptUserDocsTasks(guid), {userId: userId, docs: [doc], type: "receiptWares", barcode: []})
      .pipe(
        map(hmsResponseHandler),
        map(res => res as IHttpConfirmationOrderList),
        map(res => res.data),
      )
  }
}
