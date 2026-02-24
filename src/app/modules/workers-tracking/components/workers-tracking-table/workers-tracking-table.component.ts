import {Component, ViewChild, OnInit} from '@angular/core';
import {Router, ActivatedRoute} from '@angular/router';
import {RestService} from '../../../shared/services/rest.service';
import {TableService} from '../../services/table.service';
import {PresenceModalComponent} from './modal/presence/presence';
import {DetailsModalComponent} from './modal/details/details';
import {UrlModels} from '../../../../models/urls.model';
import {NightModalComponent} from './modal/night/night-modal';
import {DateModalComponent} from './modal/date/date';
import {DirectionsService} from '../../services/directions.service';
import {ReasonsModalComponent} from './modal/reasons/reasons';
import {ZonesService} from '../../services/zones.service';
import {PlanModalComponent} from '../workers-tracking-plan/modal/plan-modal';
import {AreYouSureComponent} from '../../../shared/components/are-you-sure/are-you-sure.component';
import {SystemMessageService} from '../../../shared/services/system-message.service';
import {LoginService} from '../../../shared/services/login.service';
import {Observable, throwError} from 'rxjs';
import {getNightPlan} from '../../workers-tracking.helpers';
import {RequestBlockScreenService} from '../../../shared/services/request-block-screen.service';
import {catchError, finalize, map, mapTo, switchMap, tap} from 'rxjs/operators';
import {HttpService} from "../../services/http.service";
import {Direction} from "../../interfaces/workers-api.interface";
import {ISelectionParttime} from "../../interfaces/workers-parttime-api.interface";
import {hmsResponseHandler} from "../../../../helpers/hmsHandler";
import {HourBankMain} from "../../interfaces/workers-bank.interface";

@Component({
  selector: 'app-workers-tracking-table',
  templateUrl: './workers-tracking-table.html',
  providers: [
    TableService,
    ZonesService,
    LoginService,
    AreYouSureComponent,
  ]
})
/**
 * Функционал заполнения табеля. Выводит данные за вчерашний день.
 * Во время загрузки происходдит проверка СКУДом
 */
export class WorkersTrackingTableComponent implements OnInit {
  @ViewChild(AreYouSureComponent)
  areYouSure: AreYouSureComponent;
  @ViewChild(NightModalComponent)
  nightModalComponent: NightModalComponent;
  @ViewChild(PresenceModalComponent)
  presenceModalComponent: PresenceModalComponent;
  @ViewChild(DetailsModalComponent)
  detailsModalComponent: DetailsModalComponent;
  @ViewChild(DateModalComponent)
  dateModalComponent: DateModalComponent;
  @ViewChild(ReasonsModalComponent)
  reasonsModalComponent: ReasonsModalComponent;
  @ViewChild(PlanModalComponent)
  planModalComponent: PlanModalComponent;

  SKUDConnected: boolean;
  _tableData: any;
  private _mainSrtream: any;
  _maxcnt: number;
  _arrIndex: number;
  private _tryCnt = 0;
  _flagLoading = true;
  private _date: any;
  private _time: any;
  _dysplayDate: string;
  _d: any;
  _m: any;
  private _edit: boolean;  // признак, можно ли редактировать табель в этот день
  private _sites: any;
  public _dateTimeEmpty = '0001-01-01T00:00:00';
  // _fill: boolean;
  _shopSet: any;  // _shopSetscudRestTime
  employeeRestrict: boolean

  bankTime: HourBankMain = {
    all: 0,
    rest: 0
  }
  flagErrorRestBank = false
  params: any = {
    userId: this._restService.auth.id,
    day: this._date,
    directions: this._directionsService.streamCode,
  };

  get pickerDate() {
    return this._dysplayDate ? new Date(this._dysplayDate.split('.').reverse().join('-')) : new Date();
  }

  private dateToString(date: any) {
    const d = date.getDate();
    this._d = d;
    const m = date.getMonth() + 1;
    this._m = m;
    const y = date.getFullYear();
    return y + (m < 10 ? '0' : '') + m + (d < 10 ? '0' : '') + d;
  }

  public ngOnInit(): void {
    if (this._directionsService.streamCode) {
      const curDate = new Date();
      const prevDate = new Date(curDate.valueOf() - 24 * 60 * 60 * 1000);
      this._date = this.dateToString(prevDate);
      this._dysplayDate = this._date.slice(6, 8) + '.' + this._date.slice(4, 6) + '.' + this._date.slice(0, 4);
      this.rbs.setDownloadScreen();
      this.httpService.getMainEmployess(this._restService.auth.id, this._date, this._directionsService.streamCode, this.params)
        .pipe(
          tap((res: Direction) => {
            this.employeeRestrict = res.noRestrict
            this.bankTime = res.bank
            this._directionsService.restBank = res.bank.rest
          }),
          switchMap(() => this.checkSKUDConnected()),
          finalize(() => {
            this.rbs.finalScreen();
          })
        ).subscribe({
        error: (err) => {
          console.error(err)
        }
      });

      if (!this._shopSet) {
        this.getShopSettings().subscribe(
          (res: any) => {
            this._shopSet = res;
            this.getApiInfo();
          },
          (err: any) => this._systemMesService.systemErrorMessage = err
        );
      } else {
        this.getApiInfo();
      }
    } else {
      this.openDirectionsList();
    }
  }

  constructor(
    private _restService: RestService,
    private _tableService: TableService,
    private _zonesService: ZonesService,
    public _directionsService: DirectionsService,
    private _router: Router,
    private route: ActivatedRoute,
    public loginService: LoginService,
    public _systemMesService: SystemMessageService,
    private rbs: RequestBlockScreenService,
    private httpService: HttpService,
  ) {
    this._maxcnt = 0;
  }
  public checkSKUDConnected(): Observable<any> {
    return this._restService.get(UrlModels.apiConnected)
      .pipe(
        map(hmsResponseHandler),
        tap((res: any) => {
          if (res.error) {
            this._systemMesService.systemErrorMessage = res.mes
          } else {
            this.SKUDConnected = res.isConnected
          }
        }),
        catchError((err: any) => {
          return throwError(() => new Error(err))
        })
      )
  }

  private goToPreloaderComponent(): void {
    this._router.navigate(['preloader'], {relativeTo: this.route.root});
  }

  checkBank(bank: number): number | string {
    return bank != null ? bank : 'Нет данных'
  }

  private dateTimeAbsentStart(): string {
    const d = this._date;
    return d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8) + 'T00:00:00';
  }

  private dateTimeAbsentFinish(): string {
    const d = this._date;
    return d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8) + 'T23:59:59';
  }

  private nextSKUD() {
    if (this._arrIndex < this._tableData.length) {
      this._tryCnt = 0;
      this._arrIndex = this._arrIndex + 1;
      this.getSKUDinfo();
    }
  };

  private getShopSettings(): Observable<Object> {
    return this.loginService.getShopSettings();
  }

  private getSKUDinfo(): void {
    if (this._router.url === '/employees/table') {
      if (this._arrIndex === this._tableData.length) {
        this._flagLoading = false;
        return;
      }
      const item: any = this._tableData[this._arrIndex];
      if (item.Proxy) {
        if (/^[0-9A-F]{1,8}$/.test(item.Proxy)) {
          const dtbeg: string = (item.TimeStart === this._dateTimeEmpty ? this.dateTimeAbsentStart() : item.TimeStart.slice(0, 10) +
            'T00:00:00');
          // const dtend: string = (item.TimeEnd === this._dateTimeEmpty ? this.dateTimeAbsentFinish() : item.TimeEnd.slice(0, 10) +
          // 'T23:59:59');
          const dtend: string = (item.TimeEnd === this._dateTimeEmpty ? this.dateTimeAbsentFinish() : this.prepareWorkEnd(item.TimeEnd))
          this._tableService.getListComeLeaveSKUD(item.Proxy, dtbeg, dtend)
            .subscribe(
              (res: any) => {
                if (res.mes) {
                  item['checkSKUD'] = 'null';
                  item['mesSKUD'] = res.mes;
                  this.nextSKUD();
                } else {
                  this.skudDataParse(res, this._tableData[this._arrIndex]);
                }
              },
              (err: any) => {
                this._systemMesService.systemErrorMessage = err;
                if (this._tryCnt < 3) {
                  this.getSKUDinfo();
                  this._tryCnt = this._tryCnt + 1;
                } else {
                  this.areYouSure.open('', 'Ошибка соединения с сервером. Пробовать еще?', '', '');
                }
              }
            );
        } else {
          this._systemMesService.systemErrorMessage = 'Не верный формат прокси-карты: ' + item.Name;
          item['checkSKUD'] = 'att';
          this.nextSKUD();
        }
      } else {
        item['checkSKUD'] = 'null';
        this._systemMesService.systemErrorMessage = 'Не задана прокси-карта: ' + item.Name;
        this.nextSKUD();
      }
    }
  }

  private getWorkerByProxy(proxycard: string): Array<Object> {
    const worker: Array<Object> = [];
    let cnt = 0;
    let workerName: string;

    this._tableData.forEach(function (item: any) {
      if (item.Proxy === proxycard) {
        worker.push(item);
        if (!workerName) {
          workerName = item.Name;
          cnt++;
        } else if (workerName !== item.Name) {
          cnt++;
        }
      }
    });

    if (cnt === 1) {
      return worker;
    } else if (cnt > 1) {
      this._systemMesService.systemErrorMessage = 'Одна прокси-карта у нескольких сотрудников: ' + proxycard;
      return [];
    } else {
      this._systemMesService.systemErrorMessage = 'Не найден сотрудник с прокси-картой: ' + proxycard;
      return [];
    }
  };

  private handleDate(str: string) {
    const d = new Date(str.replace('T', ' '));
    return d;
  };

  public handleAreYouSure(event: any): void {
    if (event.value) {
      this._arrIndex = this._arrIndex + 1;
      this.getSKUDinfo();
    } else {
      this._router.navigate(['/employees/plan'])
    }
  }

  private prepareWorkEnd(strEnd: any): string {
    const e = new Date(strEnd.replace('T', ' '));
    const d = new Date(e.valueOf() + 4 * 60 * 60 * 1000); // + 4 часа

    return '' + d.getFullYear() +
      (d.getMonth() < 9 ? '-0' : '-') + (d.getMonth() + 1) +
      (d.getDate() < 10 ? '-0' : '-') + d.getDate() +
      (d.getHours() < 10 ? 'T0' : 'T') + d.getHours() +
      (d.getMinutes() < 10 ? ':0' : ':') + d.getMinutes() +
      (d.getSeconds() < 10 ? ':0' : ':') + d.getSeconds();
  }

  // расчет отработанного вренени в соответствии с рабочими зонами сотрудника
  private workerSkudCalc(curWorker: any, curZoneName: string, dtbeg: number, dtend: number, flLast: boolean): void {
    let marker = false;
    curWorker.Zones.forEach(
      function (workersZones: any) {
        if (workersZones.zoneName === curZoneName) {
          marker = true;
          curWorker.skudWorkTime += dtend - dtbeg;
        }
      }
    );

    let needPush = true;
    for (let i = 0; i < curWorker.skudZones.length; i++) {
      if (curWorker.skudZones[i].zName === curZoneName) {
        curWorker.skudZones[i].zTime += dtend - dtbeg;
        needPush = false;
      }
    }

    (needPush && curWorker.skudZones.push({zName: curZoneName, zTime: dtend - dtbeg, marker: marker}));

    const site = {
      'zoneName': curZoneName,
      'dtbeg': dtbeg,
      'dtend': dtend,
      'marker': marker
    };
    if (flLast === true) {
      curWorker.skudSites.push(site);
    } else {
      curWorker.skudSites.unshift(site);
    }
    ;
  };

  // обработка ответа от СКУДа
  private skudDataParse(data: any, curWorker: any) {
    const self: any = this;
    curWorker['skudSites'] = [];  // список событий
    curWorker['skudZones'] = [];
    curWorker['skudWorkTime'] = 0;
    const planbeg: number = curWorker['TimeStart'] !== this._dateTimeEmpty ?
      this.handleDate(curWorker['TimeStart']).valueOf() : this.handleDate(data.source.dtbeg).valueOf();
    const planend: number = curWorker['TimeEnd'] !== this._dateTimeEmpty ?
      this.handleDate(curWorker['TimeEnd']).valueOf() : this.handleDate(data.source.dtend).valueOf();
    let arrBefore = [];
    let curZoneName = '';
    let dtbeg = 0;
    let dtend = 0;
    const datalen: number = data.data.length;
    const controlTime: any = 63 * 60 * 1000;

    for (let i = 0; i < datalen; i++) {
      const item: any = data.data[i];
      const tdt: number = self.handleDate(item.TDT).valueOf();

      if (tdt < planbeg) {
        arrBefore.push(item);
      } else {
        if (curZoneName !== '') {
          self.workerSkudCalc(curWorker, curZoneName, dtbeg, tdt, true);
        } else {
          if (self._zonesService.getEventCode(item.TranCode, item.TranCtrl) === 'COME' && tdt - dtbeg > controlTime) {
            arrBefore = [];
          }
        }

        if (self._zonesService.getEventCode(item.TranCode, item.TranCtrl) === 'LEAVE') {
          if (i === (datalen - 1)) {
            break;
          }
          if (tdt > planend || self.handleDate(data.data[i + 1].TDT).valueOf() > planend) {
            if (self.handleDate(data.data[i + 1].TDT).valueOf() - tdt > controlTime) {
              break;
            }
          }
        }
        curZoneName = self._zonesService.getZoneName(item.TranCode, item.TranCtrl);
        dtbeg = tdt;
      }
    }

    curZoneName = '';
    if (curWorker['skudSites'].length > 0) {
      dtend = curWorker['skudSites'][0]['dtbeg'];
    } else {
      dtend = 0;
    }

    for (let i = arrBefore.length - 1; i >= 0; i--) {
      const item: any = arrBefore[i];
      const tdt: number = self.handleDate(item.TDT).valueOf();
      curZoneName = self._zonesService.getZoneName(item.TranCode, item.TranCtrl);

      if (dtend > 0) {
        self.workerSkudCalc(curWorker, curZoneName, tdt, dtend, false);
      } else if (self._zonesService.getEventCode(item.TranCode, item.TranCtrl) === 'LEAVE' || planbeg - tdt > controlTime) {
        break;
      }

      if (self._zonesService.getEventCode(item.TranCode, item.TranCtrl) === 'COME') {
        if (i === 0 || tdt - self.handleDate(arrBefore[i - 1].TDT).valueOf() > controlTime) {
          break;
        }
      }
      dtend = tdt;
    }
    if (curWorker['skudSites'].length > 0) {
      curWorker['skudComeTime'] = curWorker['skudSites'][0].dtbeg;
      curWorker['skudLeaveTime'] = curWorker['skudSites'][curWorker['skudSites'].length - 1].dtend;
      // если расхождение между данными СКУДА и плановыми часами больше получаса, то checkSKUD светим красным.
      curWorker['checkSKUD'] = Math.abs(curWorker['skudWorkTime'] / 1000 / (this._shopSet.shop.scudRestTime * 60) -
        (curWorker['Presence'] * 60)) <= 30 ? 'ok' : 'err';
    } else {
      curWorker['checkSKUD'] = curWorker['Presence'] === 0 ? '' : 'err';
    }
    const par: any = {};
    if (this._edit && curWorker['checkSKUD'] === 'ok' && curWorker['TimeEdit'] === this._dateTimeEmpty) {
      par.userid = this._restService.auth.id;
      par.controller = 'set1c';
      par.code = curWorker['Code'];
      const time = new Date();
      this._time = (time.getHours() < 10 ? '0' : '') + time.getHours() + ':' + (time.getMinutes() < 10 ? '0' : '') + time.getMinutes();
      par.TimeEdit = this._date.slice(0, 4) + '-' + this._date.slice(4, 6) + '-' + this._date.slice(6, 8) + 'T' + this._time + ':00';
      par.date = this._date;
      this.sendRequestSetTime(par);
    } else {
      this.nextSKUD();
    }
    // доработка для Марины. Если менеджер открывал этот день и время по скуду в 1c проставлено 0, но при этом сейчас
    // данные  есть, то обновить d 1c.
    if (curWorker['TimeSkud'] !== curWorker['skudWorkTime'] && curWorker['skudWorkTime'] !== 0) {
      curWorker['TimeSkud'] = curWorker['skudWorkTime'];
    }
  }

  private getApiInfo(autocomplete = false) {
    this._flagLoading = true;
    const date = new Date(
      parseInt(this._date.substr(0, 4)),
      parseInt(this._date.substr(4, 2)) - 1,
      parseInt(this._date.substr(6, 2))
    );
    if (autocomplete) {
      this._tableService.autocomplete(date)
        .subscribe(
          (res: any) => {
            if (res.error) {
              this._systemMesService.systemErrorMessage = res.message;
            }
            this.getHoursForDirections(date);
          },
          (err: any) => this.handleError(err)
        );
    } else {
      this.getHoursForDirections(date);
    }
  }

  private getHoursForDirections(date) {
    this._tableService.getHoursForDirections(date, this._directionsService.streamCode).subscribe(
      (res: any) => this.handleGetHoursForDirections(res),
      (err: any) => this.handleError(err)
    );
  }

  private fillTableData(item, index, arr) {
    item.Code = item.code;
    item.skudWorkTime = item.hours ? item.hours.hours_worked * 3600000 : 0;
    item.TimeStart = item.schedule ? item.schedule.time_start : null;
    item.TimeEnd = item.schedule ? item.schedule.time_end : null;
    const presence = parseFloat(item.schedule.presence) * 60;
    // item.presence = presence.length > 1 ? ((presence[0] * 3600 + presence[1] * 60) / 3600).toFixed(2) : presence[0];
    item['presence'] = Math.floor(presence / 60).toString() +
      ((presence % 60 > 0) ?
        ('.' + ('0' + Math.floor(presence % 60).toString()).substr(-2)) : '');
    item.night = item.schedule.night ? parseFloat(item.schedule.night) : 0;
    item.presence_view = item.schedule.presence_view;
    item.skudComeTime = (item.hours && item.hours.events.length > 0) ? this._tableService.setDate(item.hours.events[0].enter) : null;
    item['fractional'] = item['female'] && ['29'].indexOf(this._shopSet['shop']['id']) >= 0;
    item['_presence'] = parseFloat(item['schedule']['presence']);
    item.skudLeaveTime = (item.hours && item.hours.events.length > 0)
      ? this._tableService.setDate(item.hours.events[item.hours.events.length - 1].out)
      : null;
    item.checkSKUD = this.checkSkud(item);
    item.TimeEdit = item.schedule.time_edit;
    item.Plan = getNightPlan(item.TimeStart, item.TimeEnd, this._directionsService.nightTimeStart, this._directionsService.nightTimeEnd, item.hours.events, new Date(this._dysplayDate.split('.').reverse().join('-')));
    item.SKUD = getNightPlan(item.skudComeTime, item.skudLeaveTime, this._directionsService.nightTimeStart, this._directionsService.nightTimeEnd, item.hours.events, new Date(this._dysplayDate.split('.').reverse().join('-')))

    if (item['extra_work']) {
      arr.forEach(x => !x['extra_work'] && x['proxy_code'] === item['proxy_code'] && (x['main_work'] = true));
    }
    return item;
  }

  private presence(item: Object): boolean {
    return item['_presence'] !== 0 || item['night'] !== 0
  }

  private getEditFlag() {
    this._tableService.getEditStatus(this._restService.auth.id, this._date.replace(/\-/gi), this._directionsService.streamCode)
      .subscribe(editResponse => {
        this._edit = editResponse.edit;
        this.bankTime = editResponse.bank
        const now = new Date();
        if (this._date.slice(4, 6) < String(now.getMonth() + 1).padStart(2, '0') || this._date.slice(0, 4) < now.getFullYear()){
          this._edit = false;
        }
      })
  }


  private handleGetHoursForDirections(ans: any): void {
    if (!ans.error) {
      const now = new Date();
      const offset = '+' + ('0' + (-1 * now.getTimezoneOffset() / 60).toString()).substr(-2) + '00';
      const today = String(now.getDate()).padStart(2, '0');
      this.getEditFlag()
      this._tableData = ans['data'].map((item, index, arr) => this.fillTableData(item, index, arr)).filter((item) => {
        return ['Р', 'ОЖ'].indexOf(item['presence_view']) === -1
      }).sort((a, b) => {
        // сначала явка по алфавиту, потом неявка также
        if (this.presence(a) === this.presence(b)) {
          if (a['full_name'] > b['full_name']) {
            return 1;
          }
          if (a['full_name'] < b['full_name']) {
            return -1;
          }
          return 0;
        } else if (this.presence(a)) {
          return -1;
        } else {
          return 1;
        }
      });

      this._flagLoading = false;
      if (Array.isArray(ans['data']) && ans['data'].length > 0) {
        this._mainSrtream = ans['data'][0]['direction_name'];
      }

      const curDate = new Date();
      let dateToCompare = new Date();
      let dToCompare: string;
      dToCompare = this._date.slice(4, 6) + ' ' + this._date.slice(6, 8) + ' ' + this._date.slice(0, 4);
      dateToCompare = new Date(dToCompare);
    } else {
      this._tableData = [];
      this.bankTime = {
        all: 0,
        rest: 0
      }
      this.handleError(ans.message);
    }
  }

  private checkSkud(item): string {
    if (this.SKUDConnected) {
      if (!item.proxy_code) {
        this._systemMesService.systemErrorMessage = 'Нет прокси-карты:' + item.name;
        return 'null';
      }
      if (!/^[0-9A-F]{1,8}$/.test(item.proxy_code)) {
        this._systemMesService.systemErrorMessage = 'Не верный формат прокси-карты:' + item.name;
        return 'att';
      }
      const skudWorkTime = !!item['skudLeaveTime'] && !!item['skudComeTime'] ? item['skudLeaveTime'] - item['skudComeTime'] : 0;
      if (Math.abs(skudWorkTime / 3600000 - (item['presence'] ? item['presence'] : 0)) > 0.5) {
        return 'err';
      }
    }
    return 'ok';
  }

  private handleError(error): void {
    this._systemMesService.systemErrorMessage = error;
    this._flagLoading = false;
    this._maxcnt = this._tableData.length;
  }

  // запрашивает данные плана работы за вчерашний день из 1с
  private get1Cinfo(userId: any, day: any) {
    this._flagLoading = true;
    const curDate = new Date();
    let dateToCompare = new Date();
    let dToCompare: string;
    this._restService
      .get(
        UrlModels.apiTrackingTable1c
          .replace('{user_id}', userId)
          .replace('{day}', day)
          .replace('{directions}', this._directionsService.streamCode)
      )
      .subscribe(
        (res: any) => {
          this._restService.isRequestDone = true;
          this._tableData = res.data;
          this.setExtraWork();
          this._maxcnt = this._tableData.length;
          this._mainSrtream = res.mainstream;
          this._edit = res.edit;
          // если выбрана дата больше текущей, то табель нельзя редактировать
          if (this._edit) {
            dToCompare = this._date.slice(4, 6) + ' ' + this._date.slice(6, 8) + ' ' + this._date.slice(0, 4);
            dateToCompare = new Date(dToCompare);
            if (dateToCompare >= curDate) {
              this._edit = false;
            }
          }
          ;

          this._arrIndex = 0;
          this.getSKUDinfo();
        },
        (err: any) => this._systemMesService.systemErrorMessage = err
      );
  }

  // ==> открытие модального окна соответствующего полю таблицы, на которое кликнули
  openNightWindow(x: any): void {
    if (this._directionsService.streamEdit) {

      this.nightModalComponent.open(x);
    }
  }


  private openDetailsWindow(x: any): void {
    if (this._directionsService.streamEdit) {
      this.detailsModalComponent.open(x, this._sites);
    }
  }

  openPresenceWindow(x: any): void {
    if (this._directionsService.streamEdit) {
      this.presenceModalComponent.open(x, this._edit, this._shopSet, this.SKUDConnected, this.employeeRestrict, this._dysplayDate);
    }
  }

  openDateWindow(d: any, m: any): void {
    this.dateModalComponent.open(this._date.slice(6, 8), this._date.slice(4, 6));
  }

  changeDate(diff: number): void {
    const date = new Date(
      this._date.substr(0, 4),
      parseInt(this._date.substr(4, 2)) - 1,
      this._date.substr(6, 2));
    date.setDate(date.getDate() + diff);
    this.changeOnDate({
      year: date.getFullYear(),
      month: ('0' + (date.getMonth() + 1)).substr(-2),
      day: ('0' + date.getDate()).substr(-2)
    });
  }

  changeDateEvent(event: any): void {
    const date = new Date(event.value);
    this.changeOnDate({
      day: ('0' + date.getDate()).substr(-2),
      month: ('0' + (date.getMonth() + 1)).substr(-2),
      year: date.getFullYear()
    });
  }

  private openReasonsWindow(): void {
    this.reasonsModalComponent.open();
  }

  openPlanWindow(x: any): void {
    if (this._edit) {
      this.planModalComponent.open(x, this._date);
    }
  }

  openDirectionsList(): void {
    this._router.navigate(['employees'], {relativeTo: this.route.root});

  }

  // <==*************************************************************************************

  changeOnPresence(event: any): void {
    event.params.date = this._date;
    this.sendRequestSetTime(event.params);

  }

  changeOnNight(event: any): void {
    event.params.date = this._date;
    this.sendRequestSetTime(event.params);
  }

  changeOnPlan(event: any): void {
    event.params.date = this._date;
    this.sendRequestSetTime(event.params);

  }

  changeOnDate(event: any): void {
    const now = new Date();
    const year = event.year ? event.year : now.getFullYear();
    this._date = year + (event.month) + (event.day);   // год сделать нормальным, а не строкой
    this._dysplayDate = this._date.slice(6, 8) + '.' + this._date.slice(4, 6) + '.' + this._date.slice(0, 4);
    this.getApiInfo();
  }

  changeOn(event: any): void {
    event.params.date = this._date;
    if (event.isForType === true) {
      event.params = {};
      event.params.date = this._date;
      this.sendRequestSetTime(event.params);
    }
  }

  private sendRequestSetTime(item: any): void {
    this.rbs.setDownloadScreen();
    item.date = this._date.slice(0, 4) + '-' + this._date.slice(4, 6) + '-' + this._date.slice(6, 8);
    this._tableService
      .apiSetTime(item, this._directionsService.streamCode)
      .pipe(finalize(() => {
        this.presenceModalComponent._showWindow = false;
        this.rbs.finalScreen()
      }))
      .subscribe(
        (res: any) => this.handleSendTime(res),
        (err: any) => {
          this._systemMesService.systemErrorMessage = err;
          this.getApiInfo();
        }
      );
  }

  private handleSendTime(ans: any): void {
    if (!ans.error) {
      this.rbs.setDownloadScreen();
      this.httpService.getMainEmployess(this._restService.auth.id, this._date, this._directionsService.streamCode, this.params)
        .pipe(
          tap((res: Direction) => {
            this.bankTime = res.bank
            this._directionsService.restBank = res.bank.rest
            this.flagErrorRestBank = false
          }),
          finalize(() => {
            this.rbs.finalScreen();
          })
        ).subscribe({
        error: (err) => {
          this.flagErrorRestBank = true
        }
      });
      this._tableData = this._tableData.map((item, index, arr) => {
        if (item.code === ans.code) {
          return this.fillTableData(ans, index, arr);
        } else {
          return item;
        }
      });

    } else {
      this._systemMesService.systemErrorMessage = ans.message;
    }
  }

  // это что бы все не перерисовывать
  private fillData(data: any, res: any = {}): void {
    const self: any = this;
    this._tableData
      .forEach(
        function (item: any) {
          if (item.Code === data.code) {
            if (data.presence !== null && data.presence !== undefined) {
              item.PresenceView = data.type;
              item.Presence = data.presence;
            }
            if (data.night !== null && data.night !== undefined) {
              item.Night = data.night;
            }
            if (data.timeStart !== null) {
              item.TimeStart = data.transformStart;
            }
            if (data.timeEnd !== null) {
              item.TimeEnd = data.transformEnd;
            }
            item.TimeEdit = self._date.slice(0, 4) + '-' + self._date.slice(4, 6) + '-' +
              self._date.slice(6, 8) + 'T' + self._time + ':00';
          }
        }
      );
    this.nextSKUD();
  }

  private setExtraWork() {
    for (const tableData of this._tableData) {
      if (tableData.ExtraWork === true) {
        const extraProxy = tableData.Proxy.replace(/^0+/, '');
        for (const data in this._tableData) {
          if (this._tableData[data]) {
            const curProxy = this._tableData[data].Proxy.replace(/^0+/, '');
            if (tableData.Proxy === curProxy) {
              this._tableData[data].ExtraWork = true;
            }
          }
        }
      }
    }
  }
}
