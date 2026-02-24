import { Injectable } from '@angular/core';
import {action, computed, observable, runInAction} from "mobx";
import {
  BoxManagementBox, BoxManagementMessage, 
  BoxManagementWare, BoxManagementWareInterface, 
  CompoundWareInterface,
} from "./box-management-models";
import { BoxManagementService } from "../services/box-management.service";
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class BoxManagementStore {
  
  @observable box: BoxManagementBox;
  @observable loading = false;
  @observable message: {text: string, type: MessageType};
  @observable scannedWare: BoxManagementWare;
  @observable boxCapacity: { value: number } = { value: null };

  constructor(
    private service: BoxManagementService
  ) { }

  @action setBoxCapacity(value: number) {
    if(value !== null) {
      let minVal = this.box && this.box.waresCount ? this.box.waresCount : 0;
      value = value > 100 ? 100 : value;
      value = value < minVal ? minVal : value;
    }
    this.boxCapacity = { value };
  }

  /**
   * Получить коробку
   * @param barcode ШК коробки
   */
  @action getBox(barcode: string) {
    this.request(
      () => this.service.getBox(barcode),
      (res: Object) => runInAction(
        () => this.box = new BoxManagementBox({barcode: barcode, wares: res['wares']})
      )
    );
  }

  /**
   * Очистить данные коробки из стора
   */
  @action clearBox() {
    this.box = null;
    this.clearScannedWare();
  }

  /**
   * Расформироварть коробку
   */
  @action deleteBox() {
    this.request(
      () => this.service.deleteBox(this.box.barcode),
      (res: Object) => {
        this.clearBox();
        this.handleMessage(BoxManagementMessage.BoxDeleted);
      },
    );
  }

  /**
   * Установить активный товар
   * @param data данные из 1с
   */
  @action setScannedWare(data) {
    let _data: BoxManagementWareInterface = {
      code: <string>data["code"],
      name: <string>data["name"],
      count: <number>data["quantity"],
      alcohol: <boolean>data["alcohol"],
      compound: <Array<CompoundWareInterface>>data["compound"] || [],
    }
    this.scannedWare = new BoxManagementWare(_data);
  }

  /**
   * Очистить активный товар
   */
  @action clearScannedWare() {
    this.scannedWare = null;
  }

  /**
   * Удалить товар из коробки
   */
  @action deleteBoxWare() {
    this.request(
      () => this.service.deleteBoxWares(this.box.barcode, this.scannedWare),
      (ans: Object) => {
        this.getBox(this.box.barcode);
        this.handleMessage(`Товар ${this.scannedWare.name} успешно удален из коробки`, 'success')
        this.clearScannedWare();
      }
    )
  }

  /**
   * Добавить товар в коробку
   */
  @action addBoxWare() {
    this.request(
      () => this.service.postBoxWares(this.box.barcode, this.scannedWare),
      (ans: Object) => {
        this.getBox(this.box.barcode);
        this.scannedWare.clearData();
        this.handleMessage(`Товар ${this.scannedWare.name} успешно добавлен в коробку`, 'success')
      }
    )
  }

  /**
   * Установить флаг загрузчика
   * @param value
   */
  @action setLoadig(value: boolean) {
    this.loading = value;
  }

  private handleMessage(error: string|Error, type: MessageType = 'warn') {
    this.loading = false;
    this.message = {
      text: error instanceof Error ? error.message : error,
      type: type
    };
  }

  request<T>(fn: () => Observable<T>, clbAction, clbErr = null) {
    this.setLoadig(true);
    const clbActionWrapper = (x) => {
      try {
        clbAction(x);
      }
      catch(e) {
        this.handleMessage(e);
      }
    }

    fn().subscribe(
      clbActionWrapper,
      e => {
        clbErr && clbErr(e);
        this.handleMessage(e)
      },
      () => setTimeout(() => this.setLoadig(false), 10)
    )
  }

  @computed get box$() {
    return this.box;
  }

  @computed get loading$() {
    return this.loading;
  }

  @computed get message$() {
    return this.message;
  }

  @computed get wares$() {
    return this.box && this.box.wares;
  }

  @computed get scannedWare$() {
    return this.scannedWare;
  }
}
