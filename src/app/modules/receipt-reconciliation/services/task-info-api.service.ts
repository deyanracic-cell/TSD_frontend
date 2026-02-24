import {Injectable} from "@angular/core";
import {RestService} from "../../shared/services/rest.service";
import {Observable} from "rxjs";
import {UrlModels} from "../../../models/urls.model";
import {map} from "rxjs/operators";
import {hmsResponseHandler} from "../../../helpers/hmsHandler";
import {TaskCreate, TaskInfo, TaskType} from "../interfaces/task.interface";
import {TaskStatus} from "../../../models/task-status";

@Injectable({
  providedIn: 'root'
})
export class TaskInfoApiService {

  private _taskList: TaskInfo[] = [];
  private _taskGUID = ''

  constructor(
    private restService: RestService,
  ) { }

  get taskList(): TaskInfo[] { return this._taskList }
  set taskList(value: TaskInfo[]) { this._taskList = value }

  get taskGUID(): string { return this._taskGUID }
  set taskGUID(value: string) { this._taskGUID = value }

  getTasks(): Observable<TaskType> {
    return this.restService.get(UrlModels.apiGetTaskUser, {userid: this.restService.auth['id'], type: "RECEIPTRECALCULATION"})
      .pipe(map(hmsResponseHandler));
  }

  createTask(palletBarcode: string): Observable<TaskCreate> {
    return this.restService.post(UrlModels.apiGetTaskUser, {
      userid: this.restService.auth['id'],
      type: "receiptRecalculation",
      barcode: palletBarcode
    }).pipe(map(hmsResponseHandler));
  }

  setTaskStatus(guid: string, status: TaskStatus): Observable<Object> {
    return this.restService.put(
      UrlModels.apiGetTaskUserData.replace('{guid}', guid),
      {status: status, userid: this.restService.auth['id']}
    ).pipe(map(hmsResponseHandler));
  }
}
