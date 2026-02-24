import { Injectable } from "@angular/core";
import { ShipmentcontrolService } from "../services/shipmentcontrol.service";
import { computed, observable, action, runInAction } from "mobx";
import { TaskShipmentControl, Docs, Parther, Ware, AlcoMark } from "./shipmentcontrol.models";
import { Observable, forkJoin } from "rxjs";
import { map, finalize, catchError } from "rxjs/operators";
import { TaskStatus } from "app/models/task-status";

@Injectable()
export class ShipmentControlStore {

  @observable loading: boolean = false;
  @observable tasks: TaskShipmentControl[] = [];
  @observable docs: Docs[] = [];
  @observable parthers: Parther[] = [];
  @observable message: {text: string, type: MessageType};
  @observable activeTask: TaskShipmentControl;
  @observable activePallet: string;

  private _loadingMap = new Map();

  constructor(
    private localService: ShipmentcontrolService,
  ){ }

  @action setActiveTask(task: TaskShipmentControl) {
    this.activeTask = task;
  }

  @action setActivePallet(barcode: string) {
    console.log("setActivePallet", barcode);
    this.activePallet = barcode;
  }

  @action loadingOn(name: string = Math.random().toString()): () => void {
    this._loadingMap.set(name, true);
    const loadingOff = () => {
      this._loadingMap.delete(name);
      runInAction(() => this.loading = !!this._loadingMap.size);
    }
    setTimeout(() => loadingOff(), 15000);
    this.loading = !!this._loadingMap.size;
    return loadingOff;
  }

  @action clearLoading() {
    this._loadingMap = new Map();
    this.loading = false;
  }

  @computed get tasksLen() {
    return this.tasks && this.tasks.length;
  }

  @action rmActiveTask() {
    this.tasks = (
      this.tasks && this.tasks.filter(
        ({ guid }) => guid !== this.activeTask.guid
      )
    ) || [];
    this.activeTask = null;
    this.activePallet = null;
  }

  @action updateWares(wares: Object[]) {
    this.activeTask.wares = this.activeTask.wares.map(ware => {
      for(let i = 0; i < wares.length; i++) {
        if (wares[i]["waresCode"] === ware.waresCode) {
          ware.setUnitCount({count: wares[i]["unitCount"]})
          wares.splice(i, 1);
          return ware;
        }
      }
      return ware;
    });
  }

  clean() {
    console.log('clean')
    this.rmActiveTask();
    this.setActivePallet(null);
    this.message = null;
  }

  /**
   * Получить все задачи контроля отгрузки пользователя
   */
  getTasks() {
    this.request(
      () => this.localService.getActiveTasks(),
      (tasks: TaskShipmentControl[]) => runInAction(() => this.tasks = tasks)
    );
  }

  /**
   * Получить документы для отгрузки
   */
  getDocs() {
    this.request(
      () => this.localService.getDocs(),
      (docs: Docs[]) => runInAction(() => this.docs = docs)
    )
  }

  /**
   * Получить контрагентов (Пока не используется)
   */
  getParthers() {
    this.request(
      () => this.localService.getPartners(),
      (parthers: Parther[]) => runInAction(() => this.parthers = parthers)
    )
  }

  /**
   * Создать задачу
   */
  createTask(): Observable<any> {
    const loadingOff = this.loadingOn();
    let docs = this.docs.filter(({selected}) => selected);
    return this.localService.createTask(docs)
    .pipe(
      map(task => this.setActiveTask(task)),
      catchError(e => {
        this.handleMessage(e);
        throw e;
      }),
      finalize(loadingOff)
    )
  }

  /**
   * Переключатель статуса задачи на (Приотановлен | Выполнется)
   */
  taskToggleStatus() {
    let status = this.activeTask.status === TaskStatus.performed
    ? TaskStatus.suspended
    : TaskStatus.performed;
    this.request(
      () => this.localService.taskChangeStatus(this.activeTask.guid , status),
      () => this.activeTask.setStatus(status)
    );
  }

  /**
   * Завршить задачу
   */
  taskDone(): Observable<Object> {
    const loadingOff = this.loadingOn();
    return this.localService
    .taskChangeStatus(this.activeTask.guid, TaskStatus.done)
    .pipe(
      catchError(e => {
        this.handleMessage(e);
        throw e;
      }),
      finalize(loadingOff)
    )
  }

  /**
   * Создаст паллету
   * @param barcode ШК паллеты
   */
  createPallet(barcode: string) {
    this.request(
      () => this.localService.createPallet(barcode),
      () => this.setActivePallet(barcode)
    )
  }

  /**
   * Получает дату производства для активного товара
   */
  getDateOfManufactueWare() {
    this.request(
      () => this.localService.getDateManufacture(this.activeTask),
      (date: string) => this.activeTask.activeWare.setDateOfManufacture(date)
    );
  }

  /**
   * Отправляет товар в задание
   * @param count указываем кол-во если не алкогольный товар
   */
  sendWare(count:number = 1) {
    console.log('send wares')
    this.request(
      () => this.localService.sendWare(
        this.activeTask.guid,
        this.activeTask.activeWare,
        this.activePallet,
        count
      ),
      (data: Object) => {
        this.activeTask.activeWare.setUnitCount({increment: count});
        let { waresName, unitName } = this.activeTask.activeWare;
        this.handleMessage(
          `Товар ${waresName} (${count} ${unitName}), добавлен.`,
          'success'
        );
        this.updateWares(data["wares"]);
        const { difference } = this.activeTask.wares.find(
          ({ waresCode }) => waresCode === this.activeTask.activeWare.waresCode
        );
        if (!difference) {
          this.activeTask.rmActiveWare();
        }
        else {
          this.activeTask.activeWare.clearWare();
        }
      },
      e => this.activeTask.activeWare.clearWare()
    );
  }

  /**
   * Удаляет товар из задания
   * @param count указываем кол-во если не алкогольный товар
   */
  deleteWare(count:number = 1) {
    this.request(
      () => this.localService.deletWareFromTask(
        this.activeTask.guid, 
        this.activeTask.activeWare,
        this.activePallet,
        count
      ),
      (data: Object) => {
        this.activeTask.activeWare.setUnitCount({decrement: count});
        let { waresName, unitName } = this.activeTask.activeWare;
        this.handleMessage(
          `Товар ${waresName} (${count} ${unitName}), удален.`,
          'success'
        );
        this.updateWares(data["wares"]);
        if (this.activeTask.activeWare.unitCount === 0) {
          this.activeTask.rmActiveWare();
        }
        else {
          this.activeTask.activeWare.clearWare();
        }
      },
      e => this.activeTask.activeWare.clearWare()
    )
  }

  /**
   * Удалить весь принятый товар
   * @param ware Товар
   */
  deleteWarePosition(ware: Ware) {
    this.request(
      () => this.localService.deleteWarePosition(this.activeTask.guid, ware.waresCode),
      (data: Object) => {
        ware.setUnitCount({count: 0});
        this.updateWares(data["wares"]);
        this.activeTask.activeWare.clearWare();
        this.handleMessage(
          `[${ware.waresCode}] ${ware.waresName} успешно удален!`,
          'success'
        );
      }
    )
  }

  /**
   * Получить марку по серийному номеру
   * @param barcodeInfo информация из баркодиннфо по серийнику
   */
  getAlcomarkMarkOnSerialNumber(data): Observable<void> {
    let _info = {};
    const loadingOff = this.loadingOn();
    return this.localService
    .getAlcomarkMarkOnSerialNumber(this.activeTask.guid, data['serialNumber'])
    .pipe(
      map(info => (_info = info) && this.activeTask.activeWare.addOrUpdateAlcomark(new AlcoMark({
        mark: info["mark"],
        serialNumber: info["serialNumber"],
        waresCode: info["waresCode"],
        dateOfManufacture: info["dateOfManufacture"]
      }))),
      catchError(e => {
        console.log('info',_info);
        if (e instanceof ReferenceError) {
          let message = `
            Ошибка добавления серийного номера!
            Товар [${_info['waresCode']}] ${_info['waresName']},
            не соответсвует активному товару:
            [${this.activeTask.activeWare.waresCode}] ${this.activeTask.activeWare.waresName}
          `
          throw Error(message);
        }
        throw e;
      }),
      finalize(loadingOff)
    )
  }

  /**
   * добавить товары которые находятся в коробке
   */
  addAlcoWareFromBox(boxBarcode) {
    this.request(
      () => this.localService.addAlcoWareFromBox(
        this.activeTask.guid,
        this.activePallet,
        boxBarcode,
      ),
      (data: Object) => {
        let updatedWares = [];
        this.activeTask.wares.forEach(ware => {
          for(let { waresCode, unitCount } of data["wares"]) {
            if (waresCode === ware.waresCode) {
              let difference = unitCount - ware.unitCount;
              updatedWares.push({
                name: ware.waresName,
                added: unitCount - difference,
                unitName: ware.unitName
              });
              ware.setUnitCount({count: unitCount});
              break;
            }
          }
        });
        this.handleMessage(
          `
          Были добавленны:
          ${updatedWares.reduce(
            (str, { name, added, unitName }) => {
              return str + ', ' + name + ' (' + added + ' ' + unitName + ')'
            }, ''
          )}
          `,
          'success'
        )
      }
    )
  }

  /**
   * Распечатать расхождения
   * @param guids[] ID Документа
   */
  prindDifference(guids:string[]) {
    forkJoin(
      guids.map(guid => this.localService.printDifference(guid))
    ).subscribe();
  }

  request<T>(fn: () => Observable<T>, clbAction, clbErr = null) {
    const loadingOff = this.loadingOn();
    const clbActionWrapper = (x: Object) => {
      try {
        clbAction(x);
      }
      catch(e) {
        this.handleMessage(e);
        clbErr && clbErr(e);
      }
    }

    fn().subscribe(
      clbActionWrapper,
      e => {
        clbErr && clbErr(e);
        this.handleMessage(e);
        loadingOff();
      },
      () => loadingOff()
    )
  }

  @action handleMessage(error: string|Error, type: MessageType = 'warn') {
    this.message = {
      text: error instanceof Error ? error.message : error,
      type: type
    };
    if(type === 'warn') {
      console.error(error);
    }
    else {
      console.info(this.message.text);
    }
  }

}