import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { Observable, forkJoin } from 'rxjs';
import { Task, Docs, IDocs, Parther, IParther, ITask, Ware, IWare, IDocsForComplete } from '../helpers/alcohol-acceptance.models';
import { UrlModels } from '../../../models/urls.model';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from "app/helpers/hmsHandler";
import { NewTaskTypes } from '../../../models/task-types.model';
import { TaskStatus } from 'app/models/task-status';


@Injectable()
export class AlcoholAcceptanceService {

  get userId() {
    return this._rest.auth.id
  }

  constructor(
    private _rest: RestService
  ) { }

  /**
   * Получить все активные задачи
   */
  getActiveTasks(): Observable<Task[]> {
    return this._rest.get(
      UrlModels.apiGetTaskUser, {userid: this.userId}
    )
    .pipe(
      map(hmsResponseHandler),
      map(res => {
        let _data = res[NewTaskTypes.receipt];
        return _data && _data['tasks'].map(task => new Task(task))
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
        .filter((doc: IDocs) => doc.type === "order")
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
        waresBarcode: ware.waresCode,
        waresCount: count,
        alcoMarks: ware.getAlcomarks().map(({ mark, serialNumber }) => ({ mark, serialNumber })),
        recheck: ware.recheck,
        dateOfManufacture: ware.dateOfManufacture,
      }
    )
    .pipe(map(hmsResponseHandler));
  }

  /**
   * Создание задачи
   * @param docs: выбраные документы для создания задачи 
   */
  createTask(docs: Docs[]): Observable<Task> {
    return this._rest.post(
      UrlModels.apiMakeNewTaskShip,
      {
        userId: this.userId,
        type: "receipt",
        docs: docs.map(({ guid, type }) => ({guid, type}))
      }
    ).pipe(
      map(hmsResponseHandler),
      map((ans: Object) => new Task(<ITask>ans))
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
  sendWare(taskId, ware: Ware, pallet: string, count:number = 1, box:string = null): Observable<Object> {
    return this._rest
    .post(
      UrlModels.apiAddProdToTask.replace("{taskId}", taskId),
      {
        userId: this.userId,
        palletBarcode: pallet,
        waresBarcode: ware.waresCode,
        dateOfManufacture: ware.dateOfManufacture ||  "0001-01-01T00:00:00",
        waresCount: count,
        alcoMarks: ware.getAlcomarks().map(({ mark, serialNumber }) => ({ mark, serialNumber })),
        box,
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
  getDateManufacture(task: Task):Observable<Date> {
    return this._rest.get(
      UrlModels.apiGetDateOfManufcture
      .replace("{taskId}", task.guid)
      .replace("{wareCode}", task.activeWare.waresCode)
    )
    .pipe(
      map(hmsResponseHandler),
      map(res => res["datesOfManufacture"][0] && new Date(res["datesOfManufacture"][0]))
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
          UrlModels.apiDocsReceiptForClose.replace('{guid}', guid),
          {status: "DONE"}
        )
      )
    ).pipe(map(hmsResponseHandler))
  }

  /**
   * Получить инф от товаре по серийному номеру
   * @param task: Task Активная задача
   */
  getInfoFromSerialNumber(taskId, serialNumber): Observable<Object> {
    return this._rest.get(
      UrlModels.apiGetInfoFromSerial
      .replace("{taskId}", taskId)
      .replace("{serialNumber}", serialNumber)
    ).pipe(map(hmsResponseHandler))
  }
}
