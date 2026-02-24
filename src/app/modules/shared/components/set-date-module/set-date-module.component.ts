import {Component, OnInit, ViewChild} from '@angular/core';
import {RequestBlockScreenComponent} from "../request-block-screen/request-block-screen.component";
import {WaresService} from "../../services/wares.service";
import { SystemMessageService } from '../../services/system-message.service'
import { DefaultService } from '../../services/default.service';
import {TaskService} from "../../services/task.service";
import {DocumentsService} from "../../services/documents.service";

@Component({
  selector: 'app-set-date-module',
  templateUrl: './set-date-module.component.html',
  styleUrls: ['./set-date-module.component.css']
})
export class SetDateModuleComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;
  _errorMsg: string;
  _successMsg: string;
  _showWindow: boolean;
  selectedItem: any;
  dateEdit: any;
  currentDate: string;
  hour: number;
  minutes: number;
  completDate: string;
  completTime: string;
  instructions: string[]
  keyboard: any
  keyboardCommnd: any
  screenTime = {
    hour: '',
    minutes: ''
  };
  flagSelectTime = {
    hour: false,
    minutes: false
  }
  dateDefault: Date
  constructor(
    private _waresService: WaresService,
    private systemMessageService: SystemMessageService,
    private defaultService: DefaultService,
    private taskService: TaskService,
    private document: DocumentsService,
  ) { }

  ngOnInit() {
    this.instructions = [
      'Прошу введите время создания документа.',
      'Если ничего не введёте в поле, то по умолчанию выставиться текущее время.',
      'Кнопками ↑ и ↓ можно увеличивать и уменьшать значение на один.'
    ];
    this.keyboardCommnd = [
      { color: '#FF3F80', action: '+', glyphicon: 'glyphicon-arrow-up' },
      { color: '#FF3F80', action: '-', glyphicon: 'glyphicon-arrow-down' },
      { color: '#0630f8', action: '<-', glyphicon: 'glyphicon-arrow-left' },
      { color: '#2c9626', action: 'ok', glyphicon: 'glyphicon-ok' },
      { color: '#e3c30e', action: 'trash', glyphicon: 'glyphicon-trash' },
    ]
    this.keyboard = [7, 8, 9, this.keyboardCommnd[0],
                     6, 5, 4, this.keyboardCommnd[1],
                     1, 2, 3, this.keyboardCommnd[2],
                     this.keyboardCommnd[3], "0" , this.keyboardCommnd[4]];
    this.dateEdit = new Date();
    this._showWindow = false;
    this.selectedItem = '';
  }

  clearAmount(): void {
    if (this.flagSelectTime.hour) {
      this.screenTime.hour = '00'
    } else if (this.flagSelectTime.minutes) {
      this.screenTime.minutes = '00'
    }
  }

  back(): void {
    this._showWindow = false;
  }

  functionButton(command: string): void {
    switch (command) {
      case '+':
        this.plusOne()
        break;
      case '-':
        this.minusOne()
        break;
      case '<-':
        this.back()
        break;
      case 'ok':
        this.setDate()
        break;
      case 'trash':
        this.clearAmount()
        break;
      default:
        break;
    }
  }

  setDate(): void {
    this._showWindow = false;
    this.completTime = this.getTime("hour") + ':' + this.getTime("minutes") + ':' + '00'
    this.completDate = this.taskService.createTime.split("T")[0] + "T" + this.completTime;
    this.sendTime(this.taskService.taskid, this.completDate);
    this._waresService
      .getList(this.taskService.taskid)
      .subscribe(
        () => {
          this.document.currentTime = this.completTime
          this.document.currentDate = this.completDate.split("T")[0]
          this.rbs.finalScreen();
        },
        (err: any) => this.handleError(err)
      );
  }

  private sendTime(tasktype: number, date: string): void {
    this.rbs.setDownloadScreen();
    this._waresService
      .setDate(tasktype, date)
      .subscribe(
        (res: any) => {
          if (res.error === false) {
            this.handleSuccess("Время успешно установлено");
          } else {
            this.handleError(res.mes);
          }},
        (err: any) => this.handleError(err)
      );
  }

  isNumber(val): boolean {
    if (val) {
      return typeof val === 'number' || typeof val === 'string'
    }
  }

  isNull(val): boolean { return val === null }

  private handleError(msg: string): void {
    this.systemMessageService.systemErrorMessage = msg;
    this.rbs.finalScreen();
  }

  private handleSuccess(msg: string): void {
    this.systemMessageService.systemSuccessMessage = msg;
    this.rbs.finalScreen();
  }

  getTime(mode: 'hour' | 'minutes'): string {
    return this.screenTime[mode];
  }

  funcCorrectTime(time: string, num: number): string {
    if (this.flagSelectTime.hour) {
      if (time.length > 2 || Number(time) > 23) {
        time = ''
        time += num.toString()
        return time
      } else if (Number(time) < 0) {
        return '23'
      } else {
        return time
      }
    } else if (this.flagSelectTime.minutes) {
      if (time.length > 2 || Number(time) >= 60) {
        time = ''
        time += num.toString()
        return time
      } else if (Number(time) < 0) {
        return '59'
      } else {
        return time
      }
    }
  }

  addNil(time: string): string {
    if (time.length === 1) {
      return "0" + time
    } else {
      return time
    }
  }

  plusOne (): void {
    if (this.flagSelectTime.hour) {
      this.screenTime.hour = (Number(this.screenTime.hour) + 1).toString()
      this.screenTime.hour = this.funcCorrectTime(this.screenTime.hour, 1)
      this.screenTime.hour = this.addNil(this.screenTime.hour)
    } else if (this.flagSelectTime.minutes) {
      this.screenTime.minutes = (Number(this.screenTime.minutes) + 1).toString()
      this.screenTime.minutes = this.funcCorrectTime(this.screenTime.minutes, 1)
      this.screenTime.minutes = this.addNil(this.screenTime.minutes)
    }
  }

  minusOne (): void {
    if (this.flagSelectTime.hour) {
      this.screenTime.hour = (Number(this.screenTime.hour) - 1).toString()
      this.screenTime.hour = this.funcCorrectTime(this.screenTime.hour, 1)
      this.screenTime.hour = this.addNil(this.screenTime.hour)
    } else if (this.flagSelectTime.minutes) {
      this.screenTime.minutes = (Number(this.screenTime.minutes) - 1).toString()
      this.screenTime.minutes = this.funcCorrectTime(this.screenTime.minutes, 1)
      this.screenTime.minutes = this.addNil(this.screenTime.minutes)
    }
  }

  setTime (num: number): void {
    if (this.flagSelectTime.hour) {
      this.screenTime.hour += num.toString()
      this.screenTime.hour = this.funcCorrectTime(this.screenTime.hour, num)
    } else if (this.flagSelectTime.minutes) {
      this.screenTime.minutes += num.toString()
      this.screenTime.minutes = this.funcCorrectTime(this.screenTime.minutes, num)
    }
  }

  selectUnitsTime(mode: 'hour' | 'minutes'): void {
    if (mode === 'hour') {
      this.screenTime.minutes = this.addNil(this.screenTime.minutes)
      this.flagSelectTime.hour = true
      this.flagSelectTime.minutes = false
    } else if (mode === 'minutes') {
      this.screenTime.hour = this.addNil(this.screenTime.hour)
      this.flagSelectTime.hour = false
      this.flagSelectTime.minutes = true
    }
  }

  setDefaultTime(): void {
    if ((this.screenTime.hour && this.screenTime.minutes) === '') {
      this.dateDefault = new Date();
      this.screenTime.hour = String(this.dateDefault.getHours())
      this.screenTime.minutes = String(this.dateDefault.getMinutes())
      this.screenTime.hour = this.addNil(this.screenTime.hour)
      this.screenTime.minutes = this.addNil(this.screenTime.minutes)
      this.flagSelectTime.hour = true
    }
  }

  setDefaultDate(): void {
    if (this.currentDate) {
      const date = new Date();
      const day = date.getDay().toString()
      const month = date.getMonth().toString()
      const year = date.getFullYear().toString()
      this.document.currentDate = year + '-' + month + '-' + day
    }
  }

  public openSetDate(): void {
    if (!this.document.currentDate) {
      this.setDefaultDate()
    }
    this._showWindow = true
    this.setDefaultTime()
  }
}
