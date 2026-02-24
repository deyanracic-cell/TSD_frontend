import { Component, OnInit, ViewChild } from '@angular/core';
import {
  RequestBlockScreenComponent
} from "../../../shared/components/request-block-screen/request-block-screen.component";
import { BarcodeService } from '../../../shared/services/barcode.service';
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { ActivatedRoute, Router } from "@angular/router";
import { AreYouSureComponent } from "../../../shared/components/are-you-sure/are-you-sure.component";
import { SetDateSimpleComponent } from "../../../shared/components/set-date-simple/set-date-simple.component";
import { finalize, map, switchMap, tap } from "rxjs/operators";
import { Observable, of } from "rxjs";
import { SvgIconRegistryService } from "angular-svg-icon";
import { MatDatepicker, MatDatepickerInputEvent } from '@angular/material/datepicker';
import { RestService } from "../../../shared/services/rest.service";
import { apiService } from "../../service/apiTask.service";
import { waresInfo } from "../../interfaces/ware.interface";
import { hmsResponseHandler } from "../../../../helpers/hmsHandler";

@Component({
  selector: 'app-scanning-marks',
  templateUrl: './scanning-marks.component.html',
  styleUrls: ['./scanning-marks.component.css'],
})
export class ScanningMarksComponent implements OnInit {

  @ViewChild('myDatepicker') myDatepicker!: MatDatepicker<any>
  headerMessage = "Отсканируйте DataMatrix"
  _waresSet: any
  succesMessage = {
    delWare: 'Товар был успешно удален',
    addWare: 'Товар был успешно добавлен',
    editDate: 'Дата успешно изменина',
    documentCreate: 'Документ отправлен на обработку'
  }
  waresInfo: waresInfo[] = [];
  textFormDocument = 'Сформировать документ'
  textDelTask = 'Закрыть задание'
  time: string
  saveActiveWare: any
  isDatePickerOpen = true
  year: string
  day: string
  mount: string

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(AreYouSureComponent)
  areYouSureModalComponent: AreYouSureComponent;

  @ViewChild(SetDateSimpleComponent)
  setDate: SetDateSimpleComponent;

  constructor(
    public  apiServiceTask: apiService,
    private barcodeService: BarcodeService,
    private systemMessageService: SystemMessageService,
    private router: Router,
    private route: ActivatedRoute,
    private iconReg: SvgIconRegistryService,
    private rest: RestService
  ) { }

  ngOnInit() {
    this.iconReg.loadSvg('../../../../../../../assets/img/icons8.svg', 'trash-icon').subscribe();
    this.checkActiveTask()
  }

  public editDate(rawDate: string, currentWare: any): void {
    this.saveActiveWare = currentWare
    this.time = rawDate.split('T')[1]
    const date = rawDate.split('T')[0]
    this.year = date.split('-')[0]
    this.day = date.split('-')[2]
    this.mount = date.split('-')[1]
    if (parseInt(this.year, 10) < 2020) {
      this.year = '2020'
    }
    const dateFin = new Date(this.year + '-' + this.mount + '-' + this.day + 'T' + this.time);
    this.rbs.finalScreen()
    this.areYouSureModalComponent.open('Выбор метода задания даты', 'Каким способом вы хотите изменить дату?',
        '', '', {date: dateFin, flagSetDate: true, time: this.time}, 'Через виджет календаря', 'Ручной ввод')
  }

  public formationDocument(): void {
    this.apiServiceTask.formationDoc(this.apiServiceTask.taskInfo.guid, this.rest.auth.id)
      .pipe(
        map(hmsResponseHandler),
        finalize(() =>  this.handleSucces(this.succesMessage.documentCreate)),
      )
      .subscribe(() => {
          this.router.navigate(['./waiting'], { relativeTo: this.route.parent });
      },
        (err) => {
          this.handleError(err.mes)
        })
  }

  public back(): void {
    this.router.navigate(['../menu'], { relativeTo: this.route.parent })
  }

  public checkVisibility(): boolean {
    return this.waresInfo && this.waresInfo.length > 0;
  }

  private checkActiveTask(): void {
    if (this.apiServiceTask.taskInfo && this.apiServiceTask.taskInfo.guid) {
      this.getDocument()
    } else {
      this.router.navigate(['./'], { relativeTo: this.route.parent });
    }
  }

  private handleError(err: string): void {
    this.systemMessageService.systemErrorMessage = err;
    this.rbs.finalScreen();
  }

  private handleSucces(msg: string): void {
    this.systemMessageService.systemSuccessMessage = msg;
    this.rbs.finalScreen();
  }

  onScan(value): void {
    this.changeOn({value})
  }

  public delWare(ware: any): void {
    this.rbs.setDownloadScreen();
    this.apiServiceTask.delWareInDoc(this.apiServiceTask.taskInfo.guid, ware)
      .pipe(
        map(hmsResponseHandler),
        map(res => res.data.wares),
        finalize(() =>  this.handleSucces(this.succesMessage.delWare)),
      )
      .subscribe(res => {
          this.waresInfo = res;
      },
        (err) => {
          this.handleError(err.message || err || err.mes)
        })
  }

  private getDocument(): void {
    this.rbs.setDownloadScreen();
    this.apiServiceTask
      .getActiveDocument(this.apiServiceTask.taskInfo.guid)
      .pipe(
        map(hmsResponseHandler),
        map(res => res.data.wares),
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        (res) => {
            this.waresInfo = res;
        },
        () => {
          this.rbs.finalScreen();
          this.router.navigate(['./'], { relativeTo: this.route.parent });
        }
      );
  }

  public onDateChange(event: MatDatepickerInputEvent<Date>): void {
    if (this.isDatePickerOpen) {
      this.isDatePickerOpen = false;
    } else if (!this.isDatePickerOpen && event) {
      this.editToDocumentDate(event, true);
    }
  }

  public editToDocumentDate(data: any, flagDatepicker?: boolean): void {
    if (data.flag) {
      this.sendFromEditDate(data.value)
    } else if (flagDatepicker) {
      const day = ('0' + data.value.getDate()).substr(-2)
      const month = ('0' + (data.value.getMonth() + 1)).substr(-2)
      const year = ('0000' + data.value.getUTCFullYear()).slice(-4)
      const date1C = year + '-' + month + '-' + day + 'T' + this.time
      this.isDatePickerOpen = true
      this.sendFromEditDate(date1C)
    }
  }

  private sendFromEditDate(date: string) {
    const wareInfo: Object = {
      barcode: this.saveActiveWare.mark,
      data: {
        code: this.saveActiveWare.waresid,
        quantity: this.saveActiveWare.quantity,
        productionDate: date
      },
    };
    this.sendingResponseFromServer(wareInfo, 'change')
  }

  public confirmationWindow(event: any): void {
    if (!event.item.flagSetDate) {
      if (event.value) {
        this.setWare(event.item.number, event.value)
      }
    } else if (event.item.flagSetDate) {
      if (event.value) {
        this.myDatepicker.select(event.item.date);
        this.myDatepicker.open();
      } else {
        this.setDate.open(event.item)
      }
    }
  }

  private checkWare(res: object): Observable<any> {
    if (res['error']) {
      throw new Error(res['mes']);
    } else if (Object.keys(res['data']).length != 0) {
      return of(res);
    } else {
      throw new Error('По данной марки (штрихкоду) нету товара');
    }
  }

  private setWare(number: string, flagConfir?: boolean) {
    if (flagConfir == undefined) {
      flagConfir = false
    }
    this.rbs.setDownloadScreen();
    this.barcodeService
      .identifyBarcode(number)
      .pipe(
        map(hmsResponseHandler),
        switchMap(res => this.checkWare(res)),
      )
      .subscribe(
        (res: any) => {
            if (res.barcodetype !== 'CONTROLMARK' && !flagConfir) {
              this.rbs.finalScreen()
              this.areYouSureModalComponent.open('', 'Вы уверены, что не можете отсканировать DataMatrix товара ' + res.data.name +' ?',
                 '', '', {number: res.barcode, flagSetDate: false})
            } else {
              this.sendingResponseFromServer(res, 'add')
            }
        },
        err => {
          this.handleError(err.message || err || err.mes)
        }
      );
  }

  public changeOn(event: any): void {
    this.setWare(event.value)
  }

  public closeTask(): void{
    this.rbs.setDownloadScreen();
    this.apiServiceTask
      .closeTask(this.apiServiceTask.taskInfo.guid, this.rest.auth.id)
      .pipe(
        map(hmsResponseHandler),
        finalize(() => this.rbs.finalScreen())
      )
      .subscribe(
        () => {
          this.systemMessageService.systemSuccessMessage = "Задание успешно закрыто";
          this.router.navigate(['./'], { relativeTo: this.route.parent });
        },
        (err: any) => this.handleError(err.message || err || err.mes)
      );
  }


  private sendingResponseFromServer(response: object, action: string): void {
    this.rbs.setDownloadScreen();
    this.apiServiceTask.addInDocument(
      this.apiServiceTask.taskInfo.guid,
      response['data']['code'],
      response['data']['quantity'],
      action,
      response['barcode'],
      response['data']['productionDate'])
      .pipe(
        tap((res) => {
          if (res.error) {
            this.saveActiveWare = null
            throw new Error(res.mes);
          }
        }),
        map(res => res.data.wares),
        finalize(() => this.rbs.finalScreen()),
      ).subscribe(
        (res: waresInfo[]) => {
          this.waresInfo = res;
          if (action == 'add') {
            this.handleSucces(this.succesMessage.addWare)
          } else if (action == 'change') {
            this.handleSucces(this.succesMessage.editDate)
          }
        },
        (err) => {
          this.saveActiveWare = null
          this.handleError(err.message || err || err.mes)
        }
      );
  }

}
