import { Injectable } from '@angular/core';

@Injectable()
/**
 * Класс для хранения локально данных по конкретному интерфейсу.
 */
export class DefaultService {
  /**
   * Переменная хранит тип задания из 1С.
   * @type {string}
   */
  private _tasktype = '';
  /**
   * Переменная хранит номер задания в 1С.
   * @type {number}
   */
  private _taskid: number;
  /**
   * Текст кнопки начала задания.
   * @type {string}
   */
  private _textStartBtn: string;
  /**
   * Режим сканирования товара - кучей или по одной.
   * @type {boolean}
   */
  private _scanMode: boolean;
  /**
   * Товарная позиция.
   * @type {any}
   */
  private _wares: any;

  get tasktype(): string {
    if (this._tasktype === '') {
      const tasktype = document.cookie.match(/tasktype=([A-Z]+);?/)[1];
      this._tasktype = tasktype;
    }

    return this._tasktype;
  }
  set tasktype(value: string) {
    document.cookie = 'tasktype=' + value;
    this._tasktype = value;
  }

  get taskid(): number {
    return this._taskid;
  }
  set taskid(value: number) {
    this._taskid = value;
  }

  get textStartBtn(): string {
    return this._textStartBtn;
  }
  set textStartBtn(value: string) {
    this._textStartBtn = value;
  }

  get scanMode(): boolean {
    return this._scanMode;
  }
  set scanMode(value: boolean) {
    this._scanMode = value;
  }

  get wares(): any {
    return this._wares;
  }
  set wares(value: any) {
    this._wares = value;
  }
}
