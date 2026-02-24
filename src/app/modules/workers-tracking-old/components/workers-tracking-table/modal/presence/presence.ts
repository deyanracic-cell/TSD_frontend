import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TableService } from '../../../../services/table.service';
import { TimeTypeService } from '../../../../services/time-type.service';
import { DeviationsService } from '../../../../services/deviations.service';
import { SystemMessageService } from '../../../../../shared/services/system-message.service';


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
  _data: any;
  // _errMarker: boolean;
  _deviationsText: string;
  private _totalArr: any;
  private _showDetales = false;
  _showInput = false;
  _type: string;  // тип выбранный из вып списка
  private _shortName:  string;
  private _deviationsList: any;
  public selectedItem: any = '';
  active: any;
  private _edit: any;
  _validStatus: string;
  restTime = 0;
  private _shopSet: any;
  private _amountFractional;
  mainDeviationsList: Array<any> = [];

  constructor(
    private _tableService: TableService,
    private _timeTypeService: TimeTypeService,
    private _deviationsService: DeviationsService,
    public _systemMesService: SystemMessageService,
  ) {
    this._shortName = '';
  }

  addToAmount(x: string): void {
    if (x === '.' && this._amount.indexOf('.') > -1) {
      this.checkValid();
      return;
    }
    const amount = this._amount.split('.');
    if (!amount[1] || amount[1].length < 2) {
      this._amount += x.toString();
      this.checkValid();
      return;
    }
    this.checkValid();
  }

  clearAmount(): void {
    this._amount = '';
    this.checkValid();
  }

  callType(value: any) {
    this._type =  value;
  }

  // Функция заменяет полное наименование на сокращеное. Для красивого отображения в вып списке и таблице
  private changeType(value: string): any {
    let a = '';
    this._timeTypeService.timeTypes.forEach (function (item: any) {
      if (item.Name === value) {
        a = item.LetterKey;
      }
    });
    return (a);
  }

  private checkSKUDvalid(): void {
    const SKUD = this._data.skudWorkTime
    const diff = this._data['fractional'] ? 40 : 30;
    if (this._amountFractional * 3600000  > SKUD) {
      console.log('11');
      const ifExp: boolean = Math.abs(this._amountFractional * 60 - this._data.skudWorkTime / 1000 / 60) <= diff
      this._validStatus = ifExp ? 'ok' : 'largeDeviation';
    } else {
      console.log('22');
      console.log(this._data.skudWorkTime / 1000 / 60);
      console.log((parseInt(this._amount, 10) * 60));
      const ifExp: boolean = Math.abs(this._data.skudWorkTime / 1000 / 60 - this._amountFractional * 60) < diff
      this._validStatus = ifExp ? 'ok' : 'largeDeviation';
    }
    if (this._validStatus === 'ok') {
      this._validStatus = SKUD ? 'ok' : 'SKUDEmpty';
    }
  }

  private checkValid(): void {
    const amount = this._amount.split('.');
    this._amountFractional = (parseInt(amount[0]) + (amount[1] ? (parseInt((amount[1] + '0').substr(0, 2), 10) / 60) : 0))
      .toFixed(2).toString();
    if (this._type === 'Явка' && (this._amountFractional === '' || isNaN(this._amountFractional))) {
      this._validStatus = 'amountEmpty';
      console.log('1');
    } else if (this._showInput && this._deviationsText.trim().length < 5) {
      this._validStatus = 'devTextEmpty';
      console.log('2');
    } else if ( this.selectedItem.Code !== undefined) {
      this._validStatus = 'ok';
      console.log('3');
    } else if (this._data.skudWorkTime >= 1800000) {
      this.checkSKUDvalid();
      console.log('4');
    } else if (['Выходные дни', 'Неявки по невыясненным причинам', 'Отпуск',
        'Отпуск неоплачиваемый в соответствии с законом', 'Больничный'].indexOf(this._type) >= 0
      && (!this.selectedItem.code || this.selectedItem.Code === 9) && this._data.skudWorkTime >= 1800000) {
      this._validStatus = 'devTextEmpty';
    } else if (['Выходные дни', 'Неявки по невыясненным причинам', 'Отпуск',
        'Отпуск неоплачиваемый в соответствии с законом', 'Больничный'].indexOf(this._type) >= 0
      && (this._data.skudWorkTime < 1800000 || !this._data.skudWorkTime)) {
      this._validStatus = 'ok';
    } else if (! this._data.skudWorkTime && ! this.selectedItem.Code) {
      console.log('5');
      this._validStatus = 'largeDeviation';
    } else if ( this._validStatus === 'SKUDEmpty' && this._deviationsText.trim().length < 5) {
      this._validStatus = 'devTextEmpty';
    } else {
      console.log('6');
      this._validStatus = 'ok';
    }
  }

  checkShowInput(): void {
    if (this.selectedItem) {
      if (this.selectedItem.Code === 9) {
        this._showInput  = true;
      } else {
        this._showInput = false;
      }
    }
  }

  setTimePlease(): void {
    this.checkValid();
    // const D = new Date(this._data.Period);
    if (this._validStatus === 'ok'
      || ['Явка', 'Выходные дни', 'Неявки по невыясненным причинам', 'Отпуск',
        'Отпуск неоплачиваемый в соответствии с законом', 'Больничный'].indexOf(this._type) === -1) {
      if (this.restTime > 0 && this._data.skudWorkTime >= (3600000 * 4.5 - this.restTime)) {
        this._data['skudWorkTime'] += this.restTime;
      }
      const params: any = {
        type: this.changeType(this._type),
        code: this._data.code,
        presence: parseFloat((this._type !== 'Явка' ? '0' : this.fractionalToTime())).toFixed(2), // количество выставленых часов
        night: null, // parseInt(( && this._deviationsText === '' ? '0' : null), 10),
        day: this._data.day,  // установить за переданную дату
        timeEnd: null,
        timeStart: null,
        PresenceSKUD : this._data.skudWorkTime ? (this._data.skudWorkTime / 3600000) : 0,
        deviationsCode : (this.selectedItem ? this.selectedItem.Code : null ),
        deviationsText : (this._deviationsText ? this._deviationsText : null )
      };
      this.changeOn.emit({
        value: this._data.Code,
        isForType: true,
        type: this.changeType(this._type),
        presence: parseFloat((this._type !== 'Явка' ? '0' : this.fractionalToTime())).toFixed(2),
        night: null, // parseInt((this._type !== 'Явка' ? '0' : null), 10),
        params: params,
        PresenceSKUD : (this._data.skudWorkTime / 3600000)
      });
      this._showWindow = false;
    }
  }

  private fractionalToTime(): string {
    const minutes = this._amountFractional * 60;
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


  private showDetales () {
    this._showDetales = ((this._showDetales === false) ? this._showDetales = true : this._showDetales = false);
  }

  public open(x: any, edit: any, scudRestTime: any = 0, shopSet: any = null) {
    this._shopSet = shopSet;
    this._data = x;
    console.log (this._data);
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
    if (this._data.skudWorkTime >= 3600000 * 4.5) { // FIXME
      this.restTime = 3600000 * scudRestTime;
      if (this.restTime > 0) {
        this._data.skudWorkTime -= this.restTime;
        this._data['zones'].push({
          work_zone: false,
          zone_name: 'Фиксированный перерыв',
          zTime: this.restTime
        });
      }
    }

    this._showWindow = true;
    this._type = 'Явка';
    this._amount = '';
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
    this._deviationsService
      .getDeviations()
      .subscribe(
        (res: any) => {
          if (res.error === false) {
            this._deviationsList = res.data;
            this.mainDeviationsList = this._deviationsList.filter(d => d['Code'] !== 10 && d['Code'] !== 11);
          }
        },
        (err: any) => console.error(err)
      );
  }
}
