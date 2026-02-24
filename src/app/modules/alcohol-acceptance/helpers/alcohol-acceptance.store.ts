import * as _ from "lodash";
import { Injectable } from "@angular/core";
import { AlcoholAcceptanceService } from "../services/alcohol-acceptance.service";
import { computed, observable, action, runInAction } from "mobx";
import { Task, Docs, Parther, Ware, IAlcoMark, Box } from "./alcohol-acceptance.models";
import { Observable } from "rxjs";
import { map, finalize, catchError } from "rxjs/operators";
import { TaskStatus } from "app/models/task-status";
import { AlcoholAcceptanceError, typesError } from "./alcohol-acceptance.exceptions";
import { BoxManagementService } from "app/modules/box-management/services/box-management.service";

@Injectable()
export class AlcoholAcceptanceStore {

  @observable loading: boolean = false;
  @observable tasks: Task[] = [];
  @observable docs: Docs[] = [];
  @observable parthers: Parther[] = [];
  @observable message: {text: string, type: MessageType};
  @observable activeTask: Task;
  @observable activeBox: Box;
  @observable boxCapacity: { value: number } = { value: null };
  @observable activePallet: string;
  @observable _recheckBoxWares: { value: boolean } = { value: false };
  @observable deleteMode: boolean = false;
  @observable _forceRescanWaresInBox: boolean = false;
  private _loadingMap = new Map();

  constructor(
    private localService: AlcoholAcceptanceService,
    private boxService: BoxManagementService
  ) { }

  @computed get recheckBoxWares(): { value: boolean } {
    return { value: !!(this._recheckBoxWares.value && this.activeBox) };
  }

  @computed get forceRescanWaresInBox() {
    return this._forceRescanWaresInBox && !this.recheckBoxWares.value;
  }

  @action setDeleteMode(value: boolean) {
    if(value) {
      this.activeTask.clearActiveWare();
    }
    this.deleteMode = value;
  }

  @action setForceRescanWares(value: boolean) {
    this._forceRescanWaresInBox = value;
  }

  @action setRecheckBoxWares(value: boolean) {
    this._recheckBoxWares = { value };
    this.setForceRescanWares(false);
    this.activeTask && value && this.activeTask.clearActiveWare();
  }

  @action setBoxCapacity(value: number) {
    if(value !== null) {
      let minVal = this.activeBox && this.activeBox.waresCount ? this.activeBox.waresCount : 0;
      value = value > 100 ? 100 : value;
      value = value < minVal ? minVal : value;
    }
    this.boxCapacity = { value };
  }

  @action setActiveTask(task: Task) {
    this.activeTask = task;
  }

  @action setActivePallet(barcode: string) {
    this.activePallet = barcode;
  }

  @action setActiveBox(barcode: string, wares: Object[]) {

    if(this.activeBox && this.activeBox.barcode !== barcode) {
      this.setRecheckBoxWares(false);
      this.setForceRescanWares(false);
    }

    let _wares = [];
    wares.forEach(bware => {
      let _ware = new Ware({
        expectedCount: 0,
        unitCount: bware["count"],
        waresCode: bware["code"],
        waresName: bware["name"],
        recheck: false,
        unitName: "шт",
        pallets: []
      });

      if (bware["dateOfManufacture"]) {
        _ware.setDataManufacture(bware["dateOfManufacture"])
      }
      let compound = bware["compound"];
      let compoundAlcohol = !!(compound && compound.length)
      if (compoundAlcohol) {
        compound.forEach(
          cware => cware.count = (cware.count || cware.alcoMarks.length) / _ware.unitCount
        )
      }
      _ware.updateInfo({
        compound,
        compoundAlcohol,
        alcohol: true,
      });
      _ware.boxInfo.push({
        barcode,
        count: bware["count"],
      });
      if (!_ware.compoundAlcohol) {
        _ware.setAlcoMarks(bware["alcoMarks"]);
      }
      _wares.push(_ware);
    });
    this.activeBox = new Box(barcode, _wares);
    this.setBoxCapacity(this.boxCapacity.value);
    console.log("activeBox", this.activeBox);
  }

  @action loadingOn(name: string = Math.random().toString()): () => void {
    this._loadingMap.set(name, true);
    const loadingOff = () => {
      this._loadingMap.delete(name);
      runInAction(() => this.loading = !!this._loadingMap.size);
    }
    setTimeout(loadingOff, 15000);
    this.loading = !!this._loadingMap.size;
    return loadingOff;
  }

  @action clearLoading() {
    this._loadingMap = new Map();
    this.loading = false;
  }

  /**
   * Убрать коробку из стора
   */
  @action clearBox() {
    this.activeBox = null;
    this.setRecheckBoxWares(false);
    this.setForceRescanWares(false);
  }

  /**
   * Расформировать коробку
   */
  deleteBox() {
    this.request(
      () => this.boxService.deleteBox(this.activeBox.barcode),
      () => true
    )
  }

  /**
   * Обновить информацию о коробке
   */
  updateBox() {
    if(this.activeBox) {
      let boxWares = this.activeBox.wares;
      this.request(
        () => this.boxService.getBox(this.activeBox.barcode),
        (ans: Object) => {
          this.setActiveBox(this.activeBox.barcode, ans["wares"]);
          this.activeBox.wares.forEach(ware => {
            for (let i = 0; i < boxWares.length; i++) {
              let _ware = boxWares[i];
              if (ware.waresCode === _ware.waresCode) {
                ware.rescan = _ware.rescan;
                boxWares.splice(i, 1);
                break;
              }
            }
          });
          this.activeBox.deployReScanWares();
          if(this.boxCapacity.value && this.activeBox.waresCount === this.boxCapacity.value) {
            setTimeout(() => this.handleMessage("Коробка заполнена!", "success"), 2000);
            this.setRecheckBoxWares(false);
          }
          else {
            this.checkNeedRescanWares();
          }
        }
      )
    }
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
    this.activeBox = null;
    this.activePallet = null;
  }

  @action clearPallet() {
    this.activePallet = null;
  }

  @action updateWares(wares:Object[]) {
    this.activeTask.wares.forEach(ware => {
      for(let i = 0; i < wares.length; i++) {
        if (wares[i]["waresCode"] === ware.waresCode) {
          ware.setUnitCount({count: wares[i]["unitCount"]})
          wares.splice(i, 1);
          break;
        }
      }
    });
  }

  clean() {
    this.clearBox();
    this.clearPallet();
    this.rmActiveTask();
    this.message = null;
  }

  /**
   * Получить все задачи контроля отгрузки пользователя
   */
  getTasks() {
    this.request(
      () => this.localService.getActiveTasks(),
      (tasks: Task[]) => runInAction(() => this.tasks = tasks)
    );
  }

  /**
   * Проверка есть ли необходимость пересканировать товары в корбке
   */
  checkNeedRescanWares(): boolean {
    let needRescan = (
      this.activeBox && this.activeBox.wares.length > 0
      && this.boxCapacity.value > 0 && this.boxCapacity.value > this.activeBox.waresCount
    )
    this.setRecheckBoxWares(this._recheckBoxWares.value && needRescan);
    return needRescan;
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
   * Добавить товар в коробку
   * @deprecated - используется метод @see this.updateBox()
   * @param ware товар
   * @param count количество
   */
  addWareInBox(ware: Ware, count:number) {
    ware = _.clone(ware);
    let boxInfo = ware.boxInfo.find(
      ({ barcode }) => barcode === this.activeBox.barcode
    )
    if (!boxInfo) {
      ware.boxInfo.push({
        barcode: this.activeBox.barcode,
        count,
      });
    }
    else {
      boxInfo.count += count;
    }
    ware.addRescan(ware.activeAlcoMark);
    ware.addBoxAlcomark(ware.activeAlcoMark);
    if (this.activeBox && this.boxCapacity.value === this.activeBox.waresCount) {
      setTimeout(() => this.handleMessage("Коробка заполнена", "success"), 2000);
    }
    this.updateBox();
    ware.clearWare();
    this.checkNeedRescanWares();
  }

  /**
   * Добавить товар из коробки
   * @deprecated - используется метод @see this.updateBox()
   * @param ware товар
   * @param count количество
   */
  deleteWareFromBox(ware: Ware, count:number) {
    let boxWare = this.activeBox.findWare(ware.waresCode);
    let boxInfo = boxWare.boxInfo.find(
      ({ barcode }) => barcode === this.activeBox.barcode
    );
    if (boxInfo) {
      boxInfo.count -= count;
      boxWare.delBoxAlcomark(ware.activeAlcoMark);
      if (boxInfo.count === 0) {
        this.activeBox.deleteWare(boxWare);
      }
    }
  }

  /**
   * Отправляет товар в задание
   * @param count указываем кол-во если не алкогольный товар
   */
  sendWare(count:number = 1) {
    this.request(
      () => this.localService.sendWare(
        this.activeTask.guid,
        this.activeTask.activeWare,
        this.activePallet,
        count,
        this.activeBox && this.activeBox.barcode
      ),
      (data: Object) => {
        this.activeTask.activeWare.setUnitCount({increment: count});
        let { activeWare } = this.activeTask;
        let { waresName, unitName } = activeWare;
        setTimeout(() => {
          this.handleMessage(
            `Товар ${waresName} (${count} ${unitName}), добавлен.`,
            'success'
          );
        }, 500);
        this.updateWares(data["wares"]);
        this.updateBox();
        if (!activeWare.difference) {
          this.activeTask.rmActiveWare();
        }
        else {
          activeWare.clearWare();
        }
      },
      e => {
        this.activeTask.activeWare.clearWare();
        this.checkNeedRescanWares();
      }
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
        setTimeout(() => {
          this.handleMessage(
            `Товар ${waresName} (${count} ${unitName}), удален.`,
            'success'
          )
        }, 500);
        this.updateWares(data["wares"]);
        this.updateBox();
        if (this.activeTask.activeWare.unitCount === 0) {
          this.activeTask.rmActiveWare();
        }
        else {
          this.activeTask.activeWare.clearWare();
        }
      },
      (e) => this.activeTask.activeWare.clearWare()
    )
  }

  /**
   * Получить информацию о товаре по серийнику
   * и установить марку активному товару
   * @param serialNumber серийный номер
   */
  addAlcoMarkFromSerialNumber(serialNumber): Observable<void> {
    const loadingOff = this.loadingOn();
    return this.localService.getInfoFromSerialNumber(this.activeTask.guid, serialNumber)
    .pipe(
      map(
        (ans: Object) => {
          let { waresCode, dateOfManufacture, waresName } = ans["data"];

          if (this.activeTask.activeWare.compoundAlcohol && waresCode === this.activeTask.activeWare.waresCode) {
            throw new AlcoholAcceptanceError(typesError.ERROR_ADD_ALCKOMARK)
          }

          let alcoMark: IAlcoMark = {
            type: "mark",
            mark: "",
            serialNumber,
            wareCode: waresCode
          }
          try {
            this.activeTask.activeWare.addOrUpdateAlcomark(alcoMark)
            if (dateOfManufacture) {
              this.activeTask.activeWare.setDataManufacture(dateOfManufacture);
            }
          } catch (e) {
            let message = `
              Ошибка добавления серийного номера!
              Товар [${waresCode}] ${waresName},
              не соответсвует активному товару:
              [${this.activeTask.activeWare.waresCode}] ${this.activeTask.activeWare.waresName}
            `
            throw Error(message);
          }
        }
      ),
      catchError(e => {
        this.handleMessage(e);
        throw e
      }),
      finalize(loadingOff)
    )
    // return Observable.create(observer => {
    //   this.request(
    //     () => this.localService.getInfoFromSerialNumber(this.activeTask.guid, serialNumber),
    //     (ans: Object) => {
    //       let { waresCode, dateOfManufacture, serialNumber } = ans["data"];
    //       let alcoMark: IAlcoMark = {
    //         type: "mark",
    //         mark: "",
    //         serialNumber,
    //         wareCode: waresCode
    //       }
    //       if (dateOfManufacture) {
    //         this.activeTask.activeWare.setDataManufacture(new Date(dateOfManufacture));
    //       }
    //       try {
    //         this.activeTask.activeWare.addOrUpdateAlcomark(alcoMark);
    //         observer.next();
    //       }
    //       catch(e) {
    //         console.log(e)
    //         throw new AlcoholAcceptanceError(typesError.ERROR_WARE_NOT_FOUND_ON_MARK)
    //       }
    //     }
    //   )
    // })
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
      console.error(error)
    }
    else {
      console.info(this.message.text)
    }
  }

}
