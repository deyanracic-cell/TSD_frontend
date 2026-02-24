import { Injectable } from '@angular/core';
import { RestService } from 'app/modules/shared/services/rest.service';
import { Observable, forkJoin } from 'rxjs';
import { TaskShipmentControl, Docs, IDocs, Parther, IParther, ITaskShipmentControl, Ware, IWare, IDocsForComplete, AlcoMark } from '../helpers/shipmentcontrol.models';
import { UrlModels } from 'app/models/urls.model';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from "app/helpers/hmsHandler";
import { NewTaskTypes } from 'app/models/task-types.model';
import { TaskStatus } from 'app/models/task-status';
import { Presets } from 'app/common/presets';

@Injectable()
export class ShipmentcontrolService {

  get userId() {
    return this._rest.auth.id
  }

  constructor(
    private _rest: RestService
  ) { }

  /**
   * Получить все активные задачи
   */
  getActiveTasks(): Observable<TaskShipmentControl[]> {
    return this._rest.get(
      UrlModels.apiGetTaskUser, {userid: this.userId}
    )
    .pipe(
      map(hmsResponseHandler),
      map(res => {
        let _data = res[NewTaskTypes.shipmentControl];
        return _data && _data['tasks'].map(task => new TaskShipmentControl(task))
      })
    )
  }

  /**
   * Возвращает список контрагентов, 
   * по которым есть необработанные документы для приемки.
   */
  getPartners(): Observable<Parther> {
    return this._rest.get(UrlModels.apiGetPartnersList)
    .pipe(
      map(hmsResponseHandler),
      map(
        res => res['partners'] && res['partners'].map(
          (partner: IParther) => new Parther(partner)
        )
      )
    )
  }

  /**
   * Возвращает список документов контрагента, 
   * по которым можно провести приемку товара (контроль отгрузки). 
   */
  getDocs(): Observable<Docs[]> {
    return this._rest.get(
      UrlModels.apiGetAcceptanceDocuments
    ).pipe(
      map(hmsResponseHandler),
      map(
        res => res['docs'] && res['docs']
        .filter((doc: IDocs) => doc.type === "shipment")
        .map(
          (doc: IDocs) => new Docs(doc)
        )
      )
    )
  }

  /**
   * Получить все товары в задании
   * @param taskGuid Идентификатор задания
   */
  getWares(taskGuid): Observable<Ware[]> {
    return this._rest
    .get(UrlModels.apiGetProductsByTask.replace("{taskId}", taskGuid))
    .pipe(
      map(hmsResponseHandler),
      map((ans: Object) => ans["wares"] && ans["wares"].map((ware: IWare) => new Ware(ware)))
    )
  }

  /**
   * Возвращает список частично принятого товара, по которому есть марки без указания серийных номеров
   * @param taskGuid Идентификатор задания
   */
  getWaresAccepted(taskGuid): Observable<Object[]> {
    return this._rest
    .get(UrlModels.apiGetPartlyAccepted.replace("{guid}", taskGuid))
    .pipe(
      map(hmsResponseHandler),
    )
  }

  /**
   * Удалить товар из задания
   * @param task Активная зача
   */
  deletWareFromTask(taskId, ware: Ware, pallet: string, count:number = 1): Observable<Object> {
    return this._rest
    .delete(
      UrlModels.apiDeleteGood.replace("{taskId}", taskId),
      {
        userId: this.userId,
        palletBarcode: pallet,
        waresCode: ware.waresCode,
        waresCount: count,
        alcoMarks: ware.getAlcomarks(),
        recheck: ware.recheck
        
      }
    )
    .pipe(map(hmsResponseHandler));
  }

  /**
   * Удалить весь принятый товар в позиции
   * @param taskId Индентификатор задания
   * @param waresCode Код товара
   */
  deleteWarePosition(taskId, waresCode): Observable<Object> {
    return this._rest
    .delete(
      UrlModels.apiDeleteGood.replace("{taskId}", taskId),
      {
        userId: this.userId,
        waresCode,
      }
    )
  }

  /**
   * Создание задачи
   * @param docs: выбраные документы для создания задачи 
   */
  createTask(docs: Docs[]): Observable<TaskShipmentControl> {
    return this._rest.post(
      UrlModels.apiMakeNewTaskShip,
      {
        userId: this.userId,
        type: "shipmentControl",
        docs: docs.map(({ guid, type }) => ({guid, type}))
      }
    ).pipe(
      map(hmsResponseHandler),
      map((ans: Object) => new TaskShipmentControl(<ITaskShipmentControl>ans))
    )
  }

  /**
   * Изменяет статус задачи
   * @param guid: идентификатор задачи
   * @param status: Новый статус
   */
  taskChangeStatus(guid:string, status:TaskStatus): Observable<Object> {
    return this._rest
    .put(
      UrlModels.apiSetTaskStatus.replace("{guid}", guid),
      { status, userId: this.userId }
    )
    .pipe(map(hmsResponseHandler))
  }

  /**
   * Создание паллеты
   * @param barcode шк паллеты
   */
  createPallet(barcode: string): Observable<void> {
    return this._rest
    .post(UrlModels.apiCreatePalletByCode, {
      userid: this.userId,
      barcode,
    })
    .pipe(map(hmsResponseHandler))
  }

  /**
   * Завершить задачу
   * @param guid Идентификатор задания
   */
  closeTask(guid): Observable<Object> {
    return this.taskChangeStatus(guid, TaskStatus.done);
  }

  /**
   * Отправить товар в 1с
   * @param ware товар
   * @param pallet паллета
   * @param box коробка
   */
  sendWare(taskId, ware: Ware, pallet: string, count:number = 1): Observable<Object> {
    return this._rest
    .post(
      UrlModels.apiAddProdToTask.replace("{taskId}", taskId),
      {
        userId: this.userId,
        palletBarcode: pallet,
        waresBarcode: ware.waresCode,
        dateOfManufacture: ware.getDateManufacture(),
        waresCount: count,
        alcoMarks: ware.getAlcomarks()
      }
    )
    .pipe(
      map(hmsResponseHandler)
    )
  }

  /**
   * Получить дату производства
   * @param task:TaskShipmentControl -> Активная задача
   */
  getDateManufacture(task: TaskShipmentControl):Observable<Date> {
    return this._rest.get(
      UrlModels.apiGetDateOfManufcture
      .replace("{taskId}", task.guid)
      .replace("{wareCode}", task.activeWare.waresCode)
    )
    .pipe(
      map(hmsResponseHandler),
      map(res => res["datesOfManufacture"][0])
    );
  }

  /**
   * Получить документы для завершения
   * @param taskId ИД задачи
   */
  getDocForComplete(taskId): Observable<IDocsForComplete[]> {
    return this._rest
    .get(UrlModels.apiGetDocumentsToClose.replace("{taskId}", taskId))
    .pipe(
      map(hmsResponseHandler),
      map(
        (res: Object) => res["docs"] && res["docs"].map(({ name, guid }) => ({ name, guid }))
      )
    )
  }

  /**
   * Завершает документы которые находятся в работе
   * @param docsGuid[] idx документов
   */
  completeDocs(docsGuid: string[]): Observable<{} | any[]> {
    return forkJoin(
      docsGuid.map(
        guid => this._rest.put(
          UrlModels.apiChangeStatusDocShipmentControl.replace('{shipmentGuid}', guid),
          {status: "DONE"}
        )
      )
    ).pipe(map(hmsResponseHandler))
  }

  /**
   * Получение Алкомарки по серийному номеру
   * @param taskGuid ID Задачи
   * @param serialNumber Серийный номер
   */
  getAlcomarkMarkOnSerialNumber(taskGuid, serialNumber): Observable<Object> {
    return this._rest.get(
      UrlModels.apiGetProductManufacturingDatesByMatrix
      .replace("{guid}", taskGuid).replace("{data_matrix}", serialNumber)
    ).pipe(
      map(hmsResponseHandler),
      map(ans => ans["data"])
    )
  }

  /**
   * Добавить алкашку из коробки
   * @param taskGuid ID задачи 
   * @param palletBarcode: ШК паллеты
   * @param boxBarcode: ШК коробки
   */
  addAlcoWareFromBox(
    taskGuid: string, 
    palletBarcode:string, 
    boxBarcode:string
  ): Observable<Object> {
    return this._rest.post(
      UrlModels.apiSendAlcoInBox.replace("{guid}", taskGuid),
      {
        userId: this.userId,
        palletBarcode,
        boxBarcode 
      }
    )
    .pipe(
      map(hmsResponseHandler),
    )
  }

  /**
   * Распечатать расхождения
   * @param guid
   */
  printDifference(guid): Observable<Object> {
    return this._rest
    .get(
      UrlModels.apiPrintDifferences.replace("{guid}", guid),
      {}, Presets.defaultSettings, {}, 0, true
     )
    .pipe(map(hmsResponseHandler))
  }
}
