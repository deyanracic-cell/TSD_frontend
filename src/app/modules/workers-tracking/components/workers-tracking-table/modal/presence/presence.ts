import {Component, OnInit, Output, EventEmitter} from '@angular/core';
import {TableService} from '../../../../services/table.service';
import {TimeTypeService} from '../../../../services/time-type.service';
import {DeviationsService} from '../../../../services/deviations.service';
import {SystemMessageService} from '../../../../../shared/services/system-message.service';
import {isNull} from 'util';
import {CheckTimeRangeService} from "../../../../services/checkDateRange.service";


@Component({
  selector: 'app-presence-modal',
  templateUrl: './presence.html',
  styleUrls: ['./presence.css'],
  providers: [
    TableService,
    TimeTypeService,
  ]
})
export class PresenceModalComponent implements OnInit {

  @Output()
  changeOn = new EventEmitter();
  _showWindow: boolean;
  _amount: string;
  _nightAmount: string;
  mode: 'night' | 'day' = 'day';
  _data: any;
  // _errMarker: boolean;
  _deviationsText: string;
  _deviationsTextVacation: string;
  private _totalArr: any;
  private _showDetales = false;
  _showInput = false;
  _type: string;  // тип выбранный из вып списка
  private _shortName: string;
  public _deviationsList: any;
  public selectedItem: any = '';
  active: any;
  public _edit: any;
  _validStatus: string;
  restTime = 0;
  private _shopSet: any;
  private _amountFractional;
  private _nightAmountFractional;
  skudEvenValue = true;
  nightSkudEvenValue = true;
  vacationCode: number;
  vacationCodeShow = false;
  timeType: Object;
  private daySKUD: number
  private nightSKUD: number
  SKUDConnected = true;

  private lunchTimeInMs = 0;

  constructor(
    private _tableService: TableService,
    public _timeTypeService: TimeTypeService,
    private _deviationsService: DeviationsService,
    public _systemMesService: SystemMessageService,
    public checkTimeRange: CheckTimeRangeService,
  ) {
    this._shortName = '';
  }

  get existPlan() {
    return (this._data.Plan && this._data.Plan.day || this._data.Plan.night)
  }

  get isNotFact() {
    if (this.existPlan && this._type === 'Неявки по невыясненным причинам') {
      return false;
    }
    return (
      this.vacationCodeShow
      || (
        this.existPlan
        && (
          (
            (this._amount || this._nightAmount)
            && (
              (this._data.Plan.day && !this._data.Plan.night && this._data.presence != this._amount)
              || (this._data.Plan.night && !this._data.Plan.day && this._data.night != this._nightAmount)
              || (
                this._data.Plan.night
                && this._data.Plan.day
                && (
                  this._data.night != this._nightAmount
                  || this._data.presence != this._amount
                )
              )
            )
          )
          || this._type !== 'Явка'
        )
      )
      || !this.existPlan && this._type !== 'Выходные дни'
    )
  }

  get isSKUDDifference() {
    return (
      this._type === 'Явка'
      && (
        this.existPlan || this._data.presence || this._data.night
      )
      && (this._amount || this._nightAmount)
      && ((!this.skudEvenValue || !this.nightSkudEvenValue) || this._validStatus === 'largeDeviation')
      || this._type !== 'Явка' && this._data.skudWorkTime
    )
  }

  get mainDeviationList() {
    return this._deviationsList && this._deviationsList.filter(d => d.Code !== 10 && d.Code !== 11);
  }

  get additionalDeviationList() {
    return this._deviationsList && this._deviationsList.filter(d => d.Code !== 1) || [];
  }

  get1cTime(value: string|number): number {
    if (typeof value === 'number') {
      value = value.toFixed(2);
    }
    const arr = value.split('.');
    return (parseInt(arr[0]) * 3600000) + (arr[1] ? parseInt(arr[1]) * 60000 : 0);
  }

  changeTypeModel(type) {
    this._type = type;
    this.checkValid();
  }

  subtractBreakTime(data: any[], skud: number): number {
    if (skud) {
      const breakTime = data.filter(e => e.zone_name === "Фиксированный перерыв").map(e => e.zTime)
      if (breakTime.length !== 0) {
        skud = skud - breakTime[0]
        return skud
      }
    }
    return skud
  }

  skudEven() {
    const diff = this._data['fractional'] ? 40 : 30;
    if (this.daySKUD > this.nightSKUD) {
      this.daySKUD = this.subtractBreakTime(this._data.zones, this.daySKUD)
    }
    if (this._amount === "") {
      return !parseInt(this._amount);
    }
    const amount = this._type === 'Выходные дни' ? 0 : this._amountFractional;
    if (amount * 3600000 > this.daySKUD) {
      console.log('11');
      return Math.abs(amount * 60 - this.daySKUD / 1000 / 60) <= diff;
    } else {
      console.log('22');
      return Math.abs(this.daySKUD / 1000 / 60 - amount * 60) < diff
    }
  }

  nightSkudEven() {
    const diff = this._data['fractional'] ? 40 : 30;
    if (this.nightSKUD > this.daySKUD) {
      this.nightSKUD = this.subtractBreakTime(this._data.zones, this.nightSKUD)
    }
    if (this._nightAmount === "") {
      return !parseInt(this._nightAmount);
    }
    if (this._nightAmountFractional * 3600000 > this.nightSKUD) {
      console.log('111');
      return Math.abs(this._nightAmountFractional * 60 - this.nightSKUD / 1000 / 60) <= diff;
    } else {
      console.log('222');
      return Math.abs(this.nightSKUD / 1000 / 60 - this._nightAmountFractional * 60) < diff
    }
  }
  get amount() {
    return this.mode === 'day' ? this._amount : this._nightAmount;
  }

  set amount(x) {
    if (this.mode === 'day') {
      this._amount = x;
    } else {
      this._nightAmount = x;
    }
  }

  addToAmount(x: string): void {
    console.log('addToAmount', x)
    if (this.amount.length >= 2) {  /*(this._data['fractional'] ? 3 : 2))*/
      return;
    }
    if (x === '.' && this.amount.indexOf('.') > -1) {
      this.checkValid();
      console.log("1_validStatus", this._validStatus)
      return;
    }
    const amount = this.amount.split('.');
    if (!amount[1] || amount[1].length < 2) {
      this.amount += x.toString();
      this.amount = this.onNumberInput(this.amount)
      this.checkValid();
      console.log("2_validStatus", this._validStatus)
      return;
    }
    this.checkValid();
    console.log("3_validStatus", this._validStatus)
  }

  clearAmount(): void {
    this.amount = '';
    this.checkValid();
  }

  onChangeType(value: string) {
    if (value !== 'Явка') {
      this._amount = '';
      this._nightAmount = '';
    }
  }

  // Функция заменяет полное наименование на сокращеное. Для красивого отображения в вып списке и таблице
  private changeType(value: string): any {
    let a = '';
    this._timeTypeService.timeTypes.forEach(function (item: any) {
      if (item.Name === value) {
        a = item.LetterKey;
      }
    });
    return (a);
  }

  private checkSKUDvalid(): void {
    const diff = this._data['fractional'] ? 40 : 30;
    this._validStatus = 'ok';
    if (this._data.SKUD.day) {
      if (!this.daySKUD) {
        this.daySKUD = this._data.SKUD.day.workTime
      }
      this._type === 'Явка' && this.checkSKUDValue(this._amountFractional, this.daySKUD, diff);
      console.log('6,1')
    } else if (this._amount) {
      console.log('6,2')
      this._validStatus = 'SKUDEmpty';
    }
    if (this._data.SKUD.night && parseInt(this._nightAmount) > 0 && this._validStatus === 'ok') {
      console.log('6,3')
      if (!this.nightSKUD) {
        this.nightSKUD = this._data.SKUD.night.workTime
      }
      this.checkSKUDValue(this._nightAmountFractional, this.nightSKUD, diff);
    }
    // else if (isNaN(parseInt(this._nightAmount))) {
    //   this._validStatus = 'SKUDEmpty';
    // }
    if (this._validStatus === 'ok') {
      console.log('6,4')
      this._validStatus = this._data.skudWorkTime ? 'ok' : 'SKUDEmpty';
    }
  }

  private checkValue(value: number, SKUD: number, diff?: number): boolean {
    if (value + SKUD == 0) {
      console.log('null skuds')
      return false;
    }
    if (!diff) {
      diff = this._data['fractional'] ? 40 : 30;
    }
    let ifExp: boolean;
    if (value * 3600000 > SKUD) {
      console.log('checkValue: 11');
      ifExp = Math.abs(value * 60 - SKUD / 1000 / 60) <= diff
    } else {
      console.log('checkValue: 22');
      ifExp = Math.abs(SKUD / 1000 / 60 - value * 60) < diff
    }
    return ifExp;
  }

  private checkSKUDValue(value: number, SKUD: number, diff: number): void {
    this._validStatus = this.checkValue(value, SKUD, diff) ? 'ok' : 'largeDeviation';
  }

  getFractional(value: string): string {
    if (!value) {
      return '0';
    }
    const arr = value.split('.');
    return (parseInt(arr[0]) + (arr[1] ? (parseInt((arr[1] + '0').substr(0, 2), 10) / 60) : 0))
      .toFixed(2).toString();
  }

  private checkValid(): void {
    this.daySKUD = (this._data.SKUD && this._data.SKUD.day) ? this._data.SKUD.day.workTime : null;
    this.nightSKUD = (this._data.SKUD && this._data.SKUD.night) ? this._data.SKUD.night.workTime : null;
    this._amountFractional = this.getFractional(this._amount);
    this._nightAmountFractional = this.getFractional(this._nightAmount);
    this.skudEvenValue = this.skudEven();
    this.nightSkudEvenValue = this.nightSkudEven();
    this.vacationCodeShow =
      (this._amount || this._nightAmount) &&
      (
        this._data['schedule']['presence_view'][0] === 'В' ||
        (
          this._amount &&
          !this.checkValue(this._amountFractional, this.get1cTime(this._data['schedule']['presence']))
        ) || (
          this._nightAmount &&
          !this.checkValue(this._nightAmountFractional, this.get1cTime(this._data['schedule']['night']))
        )
      );

    if (!this.SKUDConnected) {
      if (!this.vacationCode && this.isNotFact) {
        this._validStatus = 'noVacationCode';
      } else {
        this._validStatus = 'ok';
      }
    } else {
      if (this._type === 'Явка' && (this._amountFractional === '' ||
        isNaN(this._amountFractional) && (this._nightAmountFractional === '' ||
          isNaN(this._nightAmountFractional)))) {
        this._validStatus = 'amountEmpty';
        console.log('1');
      } else if ((this._showInput && this._deviationsText.trim().length < 5) ||
        (this._data['schedule']['presence_view'][0] === 'О' && !this.vacationCode)) {
        this._validStatus = 'devTextEmpty';
        console.log('2');
      } else if (this.vacationCode == 9 && !this._deviationsTextVacation) {
        this._validStatus = 'devTextEmptyVacation';
      } else if ((!this.selectedItem || !this.selectedItem.Code) &&
        this.isSKUDDifference) {
        console.log('4')
        this._validStatus = 'devTextEmpty';
      } else if (!this.vacationCode && this.isNotFact) {
        console.log('5')
        this._validStatus = 'noVacationCode';
      } else if (['Выходные дни', 'Неявки по невыясненным причинам', 'Отпуск',
          'Отпуск неоплачиваемый в соответствии с законом', 'Больничный'].indexOf(this._type) >= 0
        && !this.selectedItem.Code && this._data.skudWorkTime >= 1800000) {
        this._validStatus = 'devTextEmpty';
      } else if (['Выходные дни', 'Неявки по невыясненным причинам', 'Отпуск',
          'Отпуск неоплачиваемый в соответствии с законом', 'Больничный'].indexOf(this._type) >= 0
        && (this._data.skudWorkTime < 1800000 || !this._data.skudWorkTime)) {
        this._validStatus = 'ok';
      } else if (this._validStatus === 'SKUDEmpty' && this._deviationsText.trim().length < 5) {
        console.log('8')
        this._validStatus = 'devTextEmpty';
      } else {
        console.log('10');
        this._validStatus = 'ok';
        !this.selectedItem.Code && this._type === 'Явка' && this.checkSKUDvalid();
      }
    }
  }

  checkShowInput(): void {
    if (this.selectedItem) {
      this._showInput = this.selectedItem.Code === 9;
    }
  }

  setTimePlease(): void {
    const type = this._timeTypeService.timeTypes.find(t => t['Name'] === this._type);
    if (type && !type['Replaceable']) {
      this._systemMesService.systemErrorMessage = 'Невозможно заполнить часы по сотруднику';
    } else {
      this.checkValid();
      console.log('setTimePlease', this._validStatus)
      // const D = new Date(this._data.Period);
      if (this._validStatus === 'ok'
        || ['Явка', 'Выходные дни', 'Неявки по невыясненным причинам', 'Отпуск',
          'Отпуск неоплачиваемый в соответствии с законом', 'Больничный'].indexOf(this._type) === -1) {
        if (this.restTime > 0 && this._data.skudWorkTime >= (3600000 * 4.5 - this.restTime)) {
          this._data['skudWorkTime'] += this.restTime;
        }
        const night = parseFloat(this._type !== 'Явка' ? '0' : this.fractionalToTime(this._nightAmount)).toFixed(2);
        const presence = parseFloat((this._type !== 'Явка' ? '0' : this.fractionalToTime())).toFixed(2);
        const params: any = {
          type: this.changeType(this._type),
          code: this._data.code,
          presence: !isNaN(parseFloat(presence)) ? presence : null,
          night: !isNaN(parseFloat(night)) ? night : null,
          day: this._data.day,  // установить за переданную дату
          timeEnd: null,
          timeStart: null,
          PresenceSKUD: this._data.SKUD.day ? this._data.SKUD.day.workTime / 3600000 : 0,
          NightSKUD: this._data.SKUD.night ? this._data.SKUD.night.workTime / 3600000 : 0,
          deviationsCode: (this.selectedItem ? this.selectedItem.Code : null),
          deviationsText: (this._deviationsText ? this._deviationsText : null),
          scheduleCode: this.vacationCodeShow ? this.vacationCode : '',
          scheduleText: this._deviationsTextVacation || null,
        };
        this.changeOn.emit({
          value: this._data.Code,
          isForType: true,
          type: this.changeType(this._type),
          presence: !isNaN(parseFloat(presence)) ? presence : null,
          night: !isNaN(parseFloat(night)) ? night : null,
          params: params,
          PresenceSKUD: this._data.SKUD.day ? this._data.SKUD.day.workTime / 3600000 : 0,
          NightSKUD: this._data.SKUD.night ? this._data.SKUD.night.workTime / 3600000 : 0,
        });
        // this._showWindow = false;
      }
    }
  }

  private fractionalToTime(amount = null): string {
    const minutes = (isNull(amount) ? this._amountFractional : amount) * 60;
    const hours = Math.floor(minutes / 60);
    return (hours + (minutes % 60) / 60).toString();
  }


  ngOnInit(): any {
    this._showWindow = false;
    this.selectedItem = '';
  }

  toggle(numb: number) {  // переключает активную вкладку
    if (numb === 1) {
      this.active = {
        li1: 'active',
        li2: '',
        li3: ''
      };
    } else if (numb === 2) {
      this.active = {
        li1: '',
        li2: 'active',
        li3: ''
      };
    } else if (numb === 3) {
      this.active = {
        li1: '',
        li2: '',
        li3: 'active'
      };
    }
  }

  private cancel() {
    if (this.restTime > 0 && this._data.skudWorkTime >= (3600000 * 4.5 - this.restTime)) {
      this._data['skudWorkTime'] += this.restTime;
    }
    this._showWindow = false;
    this._amount = '';
  }

  private checkExtraWork(): boolean {
    return (this._data.extra_work && this._data.presence_view !== 'Я')
      || (this._data.main_work && this._data.presence_view !== 'Я');
  }


  private showDetales() {
    this._showDetales = ((this._showDetales === false) ? this._showDetales = true : this._showDetales = false);
  }

  checkZeroAndEmpty() {
    return ((this._amount === "" ||  Number(this._amount) === 0 || Number(this._amount) > 12) &&
        (!this._nightAmount || Number(this._nightAmount) === 0) || Number(this._nightAmount) > 12)
      && this._type === 'Явка'
  }

  onNumberInput(input: string) {
    // Оставляем только цифры
    let value = input.replace(/\D/g, '');

    // Убираем ведущий ноль, если длина > 1
    if (value.length > 1 && value.startsWith('0')) {
      value = value.slice(1);
    }
    return value;
  }

  public open(x: any, edit: any, shopSet: any = null, skudConnect: boolean, noRestrict: boolean, date?: any) {
    if (!noRestrict) {
      if (!this.checkTimeRange.checkTimeRange(date, 'tree')) {
        this._showWindow = false;
        this._systemMesService.systemErrorMessage = 'Нельзя табелировать сотрудника позже трех дней с сегодняшней даты';
        return
      }
    }
    if (!edit) {
      this._systemMesService.systemErrorMessage = 'Запрет на редактирование ' +
        '(есть проведенный табель)';
      return
    }
    this.SKUDConnected = skudConnect
    this._shopSet = shopSet;
    this.vacationCode = null;
    this._data = x;
    this._data.extra_flag = this.checkExtraWork();

    if (this._data.hours && this._data.hours.events.length > 0) {
      const zones: Object = {};
      this._data.hours.events = this._data.hours.events.map((item) => {
        item.zOut = this._tableService.setDate(item.out);
        item.zEnter = this._tableService.setDate(item.enter);
        item.zTime = (+item.zOut) - (+item.zEnter);
        if (zones[item.zone_code]) {
          zones[item.zone_code].zTime += item.zTime;
        } else {
          zones[item.zone_code] = {
            work_zone: item.work_zone,
            zone_name: item.zone_name,
            zTime: item.zTime
          }
        }
        return item;
      });
      this._data.zones = Object.keys(zones).map((key) => {
        return zones[key];
      });
    }

    this.addFixedBreak();

    this._showWindow = true;
    const type = this._timeTypeService.timeTypes.find(t => t['LetterKey'] === this._data['schedule']['presence_view']);
    this._type = type ? type['Name'] : 'Явка';
    this.timeType = type;
    this._amount = '';
    this._nightAmount = '';
    this._edit = edit;
    this._showInput = false;
    this._deviationsText = '';
    this._validStatus = '';
    this.active = {
      li1: 'active',
      li2: '',
      li3: ''
    };
    if (!this._edit) {
      this.active = {
        li1: '',
        li2: 'active',
        li3: ''
      };
    }
    this.selectedItem = '';
    // -----------------------------
    this.checkSKUDvalid();
    this.checkShowInput();
    this.checkValid();
    this._deviationsService
      .getDeviations()
      .subscribe(
        (res: any) => {
          if (res.error === false) {
            this._deviationsList = res.data;
          }
        },
        (err: any) => console.error(err)
      );
  }

  private addFixedBreakOld(scudRestTime: number): void {
    if (this._data.skudWorkTime >= 3600000 * 4.5) {

      this.restTime = 3600000 * scudRestTime;
      if (this.restTime > 0) {
        this._data.skudWorkTime -= this.restTime;
        if (!this._tableService.isDateSubtractedMap[this._data.full_name]) {
          if (this._data.SKUD.day.workTime > 3600000) {
            this._data.SKUD.day.workTime -= this.restTime;
          } else if (this._data.SKUD.night.workTime > 3600000) {
            this._data.SKUD.night.workTime -= this.restTime;
          }
          this._tableService.isDateSubtractedMap[this._data.full_name] = true
        }

        this._data['zones'].push({
          work_zone: false,
          zone_name: 'Фиксированный перерыв',
          zTime: this.restTime
        });

      }
    }
  }

  private addFixedBreak(): void {
    this.lunchTimeInMs = 0;

    if (!this._data['zones']) {
      return;
    }

    // Фиксированный перерыва добавляем если из 1С передается флаг skudRestTime == 1.
    if (!this._shopSet || this._shopSet['error'] || !this._shopSet['shop']) {
      return;
    }

    const shopScudRestTime = this._shopSet['shop']['scudRestTime'];
    if (shopScudRestTime !== 1) {
      return;
    }

    // Фиксированный перерыв добавляем только после 4.5 рабочих часов (4 часа 30 минут).
    const hour = 3600000;
    const minWorkTimeForLunchInMs = hour * 4.5;
    const sumWorkHours = this._data['zones'].filter(item => item.work_zone).reduce((acc, cur) => acc + cur.zTime, 0);
    if (sumWorkHours < minWorkTimeForLunchInMs) {
      return;
    }

    // Если сотрудник отработал меньше 9 часов, то фиксированный перерыв составляет 1 час.
    // Если сотрудник отработал 9 часов и более, то фиксированный перерыв составляет 1.5 часа (1 час 30 минут).
    this.lunchTimeInMs = 1 * hour;
    if (sumWorkHours >= (hour * 9)) {
      this.lunchTimeInMs = 1.5 * hour;
    }

    this._data['zones'].push({
      work_zone: false,
      zone_name: 'Фиксированный перерыв',
      zTime: this.lunchTimeInMs,
    });
  }

  private getSkudNightWorkTime(): number {
    if (!this._data.SKUD.night) {
      return 0
    }

    return this._data.SKUD.night.workTime;
  }

  private getSkudDayWorkTime(): number {
    if (!this._data.SKUD.day) {
      return 0
    }

    return this._data.SKUD.day.workTime;
  }

  /**
  * Получить рассчетное рабочее время за день в миллисекундах, с учетом фиксированного перерыва.
  *
  * @returns {number} Рабочее время за день в миллисекундах, с учетом фиксированного перерыва.
  */
  public getDayWorkTime(): number {
    let dayLunchTimeInMs = 0;
    if (this.lunchTimeInMs &&  this.getSkudDayWorkTime() > this.getSkudNightWorkTime()) {
      dayLunchTimeInMs = this.lunchTimeInMs;
    }

    return this.getSkudDayWorkTime() - dayLunchTimeInMs;
  }

  /**
  * Получить рассчетное рабочее время за ночь в миллисекундах, с учетом фиксированного перерыва.
  *
  * @returns {number} Рабочее время за ночь в миллисекундах, с учетом фиксированного перерыва.
  */
  public getNightWorkTime(): number {
    let nightLunchTimeInMs = 0;
    if (this.lunchTimeInMs &&  this.getSkudDayWorkTime() < this.getSkudNightWorkTime()) {
      nightLunchTimeInMs = this.lunchTimeInMs;
    }

    return this.getSkudNightWorkTime() - nightLunchTimeInMs;
  }
}
