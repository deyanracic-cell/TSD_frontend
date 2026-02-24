import { Injectable } from '@angular/core';
import {documentTask, TaskInfo} from "../interfaces/task.interface"
import {formatDocument, documentWares, headerDoc} from "../interfaces/document.interface"
import {Observable} from "rxjs/Observable";
import {UrlModels} from "../../../models/urls.model";
import {RestService} from "../../shared/services/rest.service";
import {map} from "rxjs/operators";
import {hmsResponseHandler} from "../../../helpers/hmsHandler";

@Injectable()
export class apiService {
  constructor(
    private _restService: RestService,
  ) { }
  public taskInfo: TaskInfo;

  public createTask(tasktype: string, userID: number): Observable<documentTask> {
    return this._restService.post(UrlModels.apiAlcoholAcceptanceCreateTask, {type: tasktype, userid: userID})
      .pipe(map(hmsResponseHandler));
  }

  public closeTask(guid: string, userId: any): Observable<formatDocument> {
    return this._restService.put(UrlModels.sendDocument.replace('{taskid}', guid), {userid: userId, status: "CLOSE"})
      .pipe(map(hmsResponseHandler));
  }

  public getInfoActiveTask(task: string): Observable<headerDoc> {
    return this._restService.get(UrlModels.getActiveTask, {userid: this._restService.auth.id, type: task})
      .pipe(map(hmsResponseHandler));
  }

  public getActiveDocument(guid: string): Observable<documentWares> {
    return this._restService.get(UrlModels.workToDocument.replace('{taskid}', guid))
      .pipe(map(hmsResponseHandler));
  }

  public addInDocument(taskid: string,
                       waresid: string,
                       quantity: number,
                       action: string,
                       mark: string,
                       productionDate?: string): Observable<documentWares> {
    const params = {
      taskid: taskid,
      waresid: waresid,
      quantity: quantity,
      action: action,
      mark: mark,
      productionDate: productionDate
    };
    return this._restService.post(UrlModels.workToDocument.replace('{taskid}', taskid.toString()), params)
      .pipe(map(hmsResponseHandler));
  }

  public delWareInDoc(taskid: string,
                      ware: any): Observable<documentWares> {
    const params = {
      taskid: taskid,
      waresid: ware.waresid,
      mark: ware.mark,
      productionDate: ware.productionDate,
    };
    return this._restService.delete(UrlModels.workToDocument.replace('{taskid}', taskid.toString()), params)
      .pipe(map(hmsResponseHandler));
  }

  public formationDoc(taskid: string, userId: any): Observable<formatDocument> {
    return this._restService.put(UrlModels.sendDocument.replace('{taskid}', taskid.toString()),{userid: userId, status: "PROCESSING"})
      .pipe(map(hmsResponseHandler));
  }

}
