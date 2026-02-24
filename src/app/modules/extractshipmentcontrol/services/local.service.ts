import { Injectable } from "@angular/core";
import { RestService } from "app/modules/shared/services/rest.service";
import { UrlModels } from "app/models/urls.model";
import { map } from "rxjs/operators";
import { hmsResponseHandler } from "../../../helpers/hmsHandler";
import { Observable } from "rxjs";
import { NewTaskTypes } from "app/models/task-types.model";
import { TaskStatus } from "app/models/task-status";


@Injectable()
export class ExtractShpmentControlService {

  get userId() {
    return this._rest.auth.id
  }

  constructor(
    private _rest: RestService,
  ) { }

  /**
   * Получить доступные задачи
   */
  getTasks(): Observable<Object> {
    return this._rest.get(
      UrlModels.apiGetTaskUser,
      {userid: this.userId, type: 'extractShipmentControl'
    }).pipe(
      map(hmsResponseHandler),
      map((ans => {
        const obj = ans[NewTaskTypes.extractshipmetncontrol]
        return obj && obj['tasks']
      }))
    )
  }

  /**
   * Изменяет статус задачи
   * @param guid: идентификатор задачи
   * @param status: Новый статус
   */
  taskChangeStatus(guid: string, status: TaskStatus): Observable<Object> {
    return this._rest
    .put(
      UrlModels.apiSetTaskStatus.replace("{guid}", guid),
      { status, userId: this.userId }
    )
    .pipe(map(hmsResponseHandler))
  }

  /**
   * Получить товары в задании
   * @param guid guid таски
   */
  getTaskWares(guid: string): Observable<Object> {
    return this._rest.get(
      UrlModels.apiGetProductsByTask.replace("{taskId}", guid)
    ).pipe(
      map(hmsResponseHandler),
      map(ans => ans["wares"])
    )
  }

  /**
   * Снять коробку с паллеты
   * @param taskGuid guid таски
   * @param boxBarcode баркод коробки
   */
  removeBox(taskGuid: string, boxBarcode: string): Observable<Object> {
    return this._rest.post(
      UrlModels.apiSendAlcoInBox.replace('{guid}', taskGuid),
      {userid: this.userId, boxBarcode}
    ).pipe(
      map(hmsResponseHandler)
    )
  }

  /**
   * Снять товары с паллеты с указанием кол-ва
   * @param taskGuid guid таски
   * @param waresBarcode баркод товара
   * @param waresCount кол-во
   */
  removeWare(taskGuid: string, waresBarcode: string, waresCount: number): Observable<Object> {
    return this._rest.post(
      UrlModels.apiGetProductsByTask.replace("{taskId}", taskGuid),
      {userid: this.userId, waresBarcode, waresCount}
    ).pipe(
      map(hmsResponseHandler)
    )
  }

}
