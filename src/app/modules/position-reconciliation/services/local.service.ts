import { Injectable } from "@angular/core";
import { RestService } from "app/modules/shared/services/rest.service";
import { hmsResponseHandler } from "app/helpers/hmsHandler";
import { map } from "rxjs/operators";
import { NewTaskTypes } from "app/models/task-types.model";
import { Observable } from "rxjs";
import { UrlModels } from "app/models/urls.model";
import { TaskStatus } from "app/models/task-status";

@Injectable()
export class PositionReconcliationService {

  get userId() {
    return this._rest.auth.id
  }

  constructor(
    private _rest: RestService,
  ) { }

  /**
   * Получить GUID Активной задачи
   */
  getGuidTask(): Observable<string> {
    return this._rest.get(
      UrlModels.apiGetTaskUser,
      {userid: this.userId, type: 'reconciliationExtractedPositions'}
    ).pipe(
      map(hmsResponseHandler),
      map(ans => {
        const obj = ans[NewTaskTypes.reconciliationextractedpositions]
        return obj && obj["tasks"][0]["guid"]
      })
    )
  }

  /**
   * Получить или создать задачу задачи
   * @param guid ID Задачи
   */
  getOrCreateTask(guid: string = null): Observable<Object> {
    let request: Observable<any>
    if (guid) {
      request = this._rest.get(UrlModels.apiGetTaskUserData.replace("{guid}", guid))
    } else {
      request = this._rest.post(
        UrlModels.apiGetTaskUser,
        {userid: this.userId, type: 'reconciliationExtractedPositions'})
    }
    return request.pipe(
      map(hmsResponseHandler)
    )
  }

  /**
   * Изменяет статус задачи
   * @param taskId: идентификатор задачи
   * @param status: Новый статус
   */
  taskChangeStatus(taskId: string, status: TaskStatus): Observable<Object> {
    return this._rest
    .put(
      UrlModels.apiSetTaskStatus.replace("{guid}", taskId),
      { status, userid: this.userId }
    )
    .pipe(map(hmsResponseHandler))
  }

  /**
   * Получить список отобранных коробокэ
   * @param taskId ID задания
   */
  getBoxes(taskId: string) {
    return this._rest
    .get(
      UrlModels.apiGetProductsByTask.replace("{taskId}", taskId),
    )
    .pipe(map(hmsResponseHandler))
  }

  /**
   * Добавить коробку в задание
   * @param taskId ID задания
   * @param barcode ШК коробки
   */
  addOrRemoveBox(taskId: string, barcode: string, palletBarcode: string = null, layer: number = null) {
    return this._rest
    .post(
      UrlModels.apiSendAlcoInBox.replace("{guid}", taskId),
      { userId: this.userId, boxBarcode: barcode, palletBarcode, layer }
    ).pipe(
      map(hmsResponseHandler),
      map((ans) => ans["boxes"])
    )
  }

  /**
   * Создание паллеты
   * @param barcode шк паллеты
   */
  createPallet(barcode: string): Observable<string> {
    return this._rest
    .post(UrlModels.apiCreatePalletByCode, {
      userid: this.userId,
      barcode,
    })
    .pipe(
      map(hmsResponseHandler),
      map(ans => ans && ans["pallet"]["barcode"])
    )
  }
}
