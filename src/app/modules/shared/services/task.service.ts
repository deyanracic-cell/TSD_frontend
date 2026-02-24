import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { RestService } from './rest.service';
import { UrlModels } from '../../../models/urls.model';
import { NewTaskTypes } from '../../../models/task-types.model';
import { Observable } from 'rxjs/Observable';

@Injectable()
export class TaskService {
    /**
     * Идентификационный номер задания.
     * @type {number}
     */
    private _taskid: number;
    /**
     * Местоположение.
     * @type {any}
     */
    private _site: any;
    /**
     * Нормальный номер задания (как в 1С).
     * @type {string}
     */
    private _tasknumber: string;
    /**
     * Тип задания
     */
    private _typecode: string;

    private _createTime: string;
    private _endTime: string;

  private _pallet: Object;
    get pallet(): Object { return this._pallet; }
    set pallet(value: Object) { this._pallet = value; }

    constructor(
        private _restService: RestService,
        private _router: Router
    ) {
        this._taskid = 0;
        this._tasknumber = '';
        this._site = {
          name: '',
          barcode: ''
        };
        this._pallet = {};
    }

    public changeActiveRoute(): void {
      const endOfUrl: number = this._router.url.lastIndexOf('/');
      const firstMeetingOfSlash: number = this._router.url.indexOf('/');

      if (firstMeetingOfSlash !== endOfUrl) {
          this._router.navigate([this._router.url.substring(0, endOfUrl)]);
      }
    }

    get tasknumber(): string {
      return this._tasknumber;
    }
    set tasknumber(value: string) {
        this._tasknumber = value;
    }

    get site(): any {
        return this._site;
    }
    set site(value: any) {
        this._site = value;
    }

    get taskid(): number {
        if (this._taskid === 0) {
          this.changeActiveRoute();
        }
        return this._taskid;
    }
    set taskid(value: number) {
        this._taskid = value;
    }
    set createTime(value: string) {
        this._createTime = value;
    }
    get createTime(): string {
        return this._createTime;
    }
    set endTime(value: string) {
       this._endTime = value;
    }
    get endTime(): string {
       return this._endTime;
    }


  set name(value: string) {
      this._site.name = value;
    }
    set barcode(value: string) {
      this._site.barcode = value;
    }

    set typecode(typecode: string) {
        this._typecode = typecode;
    }
    get typecode(): string {
        return this._typecode;
    }

    /**
     * Метод возвращает taskid задания из 1С, если оно уже существует
     * и еще не закрыто.
     * @param tasktypeid - tasktype
     * @returns {any}
     */
    public getExistingTask(tasktypeid: string = this._typecode): Observable<any> {
        const params: Object = {
            controller: NewTaskTypes.controllers.active,
            userid: this._restService.auth.id,
            tasktypeid: tasktypeid
        };

        return this._restService
            .get(UrlModels.newApiTasks + '/userid/tasktypeid'.replace('userid', this._restService.auth.id)
                                                             .replace('tasktypeid', tasktypeid),
                 params);
    }

    /**
     * Метод создает задание в 1С и возвращает taskid cозданного документа.
     * @param tasktype - тип задания
     * @param checkopen - проверка на наличие открытых документов
     * @returns {any|any}
     */
    public createTask(tasktype: string = this._typecode, checkopen = true): Observable<any> {
        const params: Object = {
            controller: NewTaskTypes.controllers.create,
            userid: this._restService.auth.id,
            tasktype: tasktype,
            checkopen: checkopen
        };

        return this._restService
            .post(UrlModels.newApiTasks, params);
    }

    /**
     * Метод завершает задание в 1С и возвращает true/false в зависимости от
     * успешности/ошибки запроса.
     * @param taskid - номер задания
     * @returns {any|any}
     */
    public completeTask(taskid: number, palletbarcode = '', date?: any): Observable<any> {
        const params: Object = {
          controller: NewTaskTypes.controllers.complete,
          userid: this._restService.auth.id,
          taskid: taskid,
          palletbarcode: palletbarcode,
          date: date
        };

        return this._restService
            .post(UrlModels.newApiTasks, params);
    }

    /**
     * Метод передает массив товаров для перезаписи всех позиций в документе.
     * @param taskid - номер задания
     * @param waresArray - массив товара
     * @returns {Observable|any}
     */
    public changeWaresArrayInTask(taskid: number, waresArray: Array<any>): Observable<any> {
        const url: string = UrlModels.service1c + '/task/wares/changeall';
        const params: any = {
            taskid: taskid,
            wares: waresArray
        };

        return this._restService.post(url, params);
    }

    /**
     * Метод устанавливает местоположение для задания.
     * @param site - штрихкод местоположения
     * @param taskid - номер задания в 1С
     * @returns {Observable|any}
     */
    public setMp(site: string, taskid: number): Observable<any> {
        const params: Object = {
            controller: NewTaskTypes.controllers.site,
            taskid: taskid,
            site: site
        };

        return this._restService.post(
            UrlModels.newApiTasks + '/taskid'.replace('taskid', taskid.toString()),
            params);
    }

    /**
     * Метод возвращает местоположение для определенного задания.
     * @param taskid - номер задания в 1С
     * @returns {any}
     */
    public getMp(taskid: number): Observable<any> {
        const params: Object = {
            controller: NewTaskTypes.controllers.site,
            taskid: taskid
        };

        return this._restService
            .get(UrlModels.newApiTasks + '/taskid'.replace('taskid', taskid.toString()),
                 params);
    }

    /**
     * Метод возвращает список товаров задания.
     * @param taskid номер задания
     */
    public getTaskWares(taskid: number): Observable<any> {
        const params: Object = {
            controller: taskid
        };

        return this._restService.get(UrlModels.apiWares, params);
    }

    /**
     * Метод устанавливает шк паллеты для задания
     * @param barcode штрихкод паллеты
     * @param taskid номер задания
     */
    setPalletForTask(barcode: string, taskid: number): Observable<any> {
        const params: Object = {
            controller: taskid,
            barcode: barcode
        };

        return this._restService.post(UrlModels.apiPalletTask, params);
    }

    /**
     * Метод получает паллету задания.
     * @param taskid номер задания
     */
    getPalletForTask(taskid: number): Observable<any> {
        const params: Object = {
            controller: taskid
        };

        return this._restService.get(UrlModels.apiPalletTask, params);
    }
}
