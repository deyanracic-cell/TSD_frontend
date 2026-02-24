import {Component, OnInit, ViewChild} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { TaskService } from '../../../shared/services/task.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { of } from "rxjs";
import {filter, map, switchMap, tap} from "rxjs/operators";
import { CalcCommonComponent } from "../../../shared/components/calculator/calc-common/calc-common.component";
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { ApiRecyclingbaseService } from "../../services/api.recyclingbase.service";
import { MatDialog } from "@angular/material/dialog";
import { RequestBlockScreenService } from "../../../shared/services/request-block-screen.service";
import { DefaultService } from "../../../shared/services/default.service";
import {RecyclingWareService, Wares} from "../../models/ware";
import {ApiCommonService} from "../../../moving/services/api.common.service";
import {ApiWareService} from "../../../moving/services/api.ware.service";
import { WindowConfirmComponent } from "../../../shared/components/window-confirm/window-confirm.component";
import {SvgIconRegistryService} from "angular-svg-icon";

@Component({
  selector: 'app-scanning-wares',
  templateUrl: './scanning-wares.component.html',
  styleUrls: ['./scanning-wares.component.scss']
})

export class ScanningWaresComponent implements OnInit {
  @ViewChild(CalcCommonComponent)
  calc: CalcCommonComponent;

  waresSet: Wares[] = [];
  _successMsg: string;
  _errorMsg: string;
  private _tempWares: any;
  _completeButtonText: string;
  _backButtonText: string;
  _waresSetQ: number;
  quantityCal: string;
  counter: number;
  intervalID: any;

  flowMode = false;
  flowModeState: 'Поточный' | 'Не поточный' = 'Не поточный';

  constructor(public taskService: TaskService,
              private sms: SystemMessageService,
              private router: Router,
              private barcodeService: BarcodeService,
              private api: ApiRecyclingbaseService,
              private dialog: MatDialog,
              private rbs: RequestBlockScreenService,
              private defaultService: DefaultService,
              public  recyclingWare: RecyclingWareService,
              private route: ActivatedRoute,
              private apiN: ApiWareService,
              private commonApi: ApiCommonService,
              private iconReg: SvgIconRegistryService) {}

  ngOnInit(): void {
    this.iconReg.loadSvg('../../../../../../../assets/img/icons9.svg', 'trash-icon-recycling').subscribe();
    this._completeButtonText = 'Завершить';
    this._backButtonText = 'Отменить';
    this.getList()
  }

  private clearMsg(): void {
    this._successMsg = '';
    this._errorMsg = '';
  }

  onScan(value) {
    this.changeOn({ value });
  }

  toggleScanMode() {
    this.recyclingWare.scanMode = this.recyclingWare.scanMode === 'flow' ? 'nonFlow' : 'flow';
  }

  public changeOnCalc(event: { value: string }): void {
    this.rbs.setDownloadScreen();
    if (this.waresSet.filter(item => item.code === this.recyclingWare.wares.code).length !== 0) {
      event.value = String(Number(event.value) - this.waresSet.filter(item => item.code === this.recyclingWare.wares.code)[0].quantity)
    }
    this.api.AddWaresRecycling({
      userid: this.commonApi.getUserId(),
      type: 'RECYCLINGBASE',
      guid: this.recyclingWare.document.guid,
      waresBarcode: this.recyclingWare.wares.code,
      quantity: event.value,
      unit: this.recyclingWare.wares.unit.main
    })
      .pipe(
        filter(res => {
          if (!res.error === true) {
            return true;
          }
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = res.mes;
        })
      )
      .subscribe(
        res => {
          this.waresSet = res.data.wares;
          if (res.errorCode === 2) {
            this.sms.systemWarningMessage = res.mes;
          }
          this.rbs.finalScreen();
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.mes || error;
        }
      )
  }

  changeOn(scanned: { value: string }): void {
    this._successMsg = '';
    this._errorMsg = '';
    this.rbs.setDownloadScreen();
    this.barcodeService.identifyBarcode(scanned.value)
      .pipe(
        filter(res => {
          if (res.barcodetype === 'WARES') {
            return true;
          }
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = 'Отсканирован неверный тип штрихкода';
        }),
        filter(res => {
          if (res.error === true) {
            this.rbs.finalScreen();
            this.sms.systemErrorMessage = res.mes;
          }
          return true;
        }),
        switchMap(res => {
          this.recyclingWare.wares = res.data;
          if (this.recyclingWare.scanMode === 'nonFlow') {
            this.rbs.finalScreen();
            this.invokeCalculator(res.data);
            return of();
          } else {
            if (res.data.weightbarcode && res.barcode.length === 13 || !res.data.weightbarcode) {
              this.rbs.setDownloadScreen();
              return this.api.AddWaresRecycling({
                userid: this.commonApi.getUserId(),
                type: 'RECYCLINGBASE',
                guid: this.recyclingWare.document.guid,
                waresBarcode: this.recyclingWare.wares.code,
                quantity: res.data.quantity,
                unit: this.recyclingWare.wares.unit.main
              })
                .pipe(
                  map(res1 => {
                    if (!res1.error === true) {
                      this.waresSet = res1.data.wares;
                      return res1;
                    }
                    this.sms.systemErrorMessage = res1.mes;
                    this.rbs.finalScreen();
                  })
                )
            } else {
              this.sms.systemErrorMessage = 'При поточном счете нельзя сканировать короткий ШК';
              this.rbs.finalScreen();
              throw new Error()
            }
          }
        })
      )
      .subscribe(
        res => {
          if (res["errorCode"] === 2) {
            this.sms.systemWarningMessage = res["mes"];
          }
          this.rbs.finalScreen()
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.mes || error;
        }
      );
  }

  private getWaresQ(waresid: string): number {
    if (this.waresSet) {
      for (var d of this.waresSet) {
        if (d.code === waresid) {
          this.quantityCal = String(d.quantity)
          return d.quantity;
        }
      }
    } else {
      return this.recyclingWare.wares.quantity;
    }
  };

  private invokeCalculator(date: any): void {
    this._waresSetQ = this.getWaresQ(date.code);
    this.calc.showModal(date, this._waresSetQ);
  }

  removeWaresFromTask(wares: any): void {
    this.clearMsg();
    this._tempWares = wares;
    const dialogRef = this.dialog.open(WindowConfirmComponent, {
      data: {
        message: 'Хотите удалить товар ' + wares.name + ' из списка?',
        submit: 'Удалить',
        cancel: 'Отмена'
      }
    })

    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res)
      )
      .subscribe(() => {
        this.delWaresRecycling();
      })
  }

  public delWaresRecycling(): void {
    this.rbs.setDownloadScreen();
    this.api.DelActiveWares({
      type: 'RECYCLINGBASE',
      guid: this.recyclingWare.document.guid,
      waresBarcode: this._tempWares.code})
      .subscribe((res: any) => {
          if (res.error === false) {
            this._successMsg =
              'Позиция ' +
              this._tempWares.name +
              ' была удалена из списка';
            // Механизм таймера вывода окна сообщения об успешном действии
            this.counter = 5;
            this.intervalID = setInterval(() => {
              this.counter = this.counter - 1;
              if (this.counter === 0) {
                this._successMsg = ""
                this.clearInterval();
              }
            }, 1000)
            this._getWaresSet(false);
          } else {
            this._errorMsg = res.mes;
            this.rbs.finalScreen();
          }
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error.mes || error;
        }
      );
  }

  private clearInterval(): void {
    clearInterval(this.intervalID)
  }

  private _getWaresSet(clearSuccessMsg = true): void {
    if (clearSuccessMsg === false) {
      this._errorMsg = '';
    } else {
      this.clearMsg();
    }
    this.getList();
  }

  private getList(): void {
    this.rbs.setDownloadScreen();
    this.api.GetActiveRecyclingDoc(this.commonApi.getUserId())
      .pipe(
        switchMap(res => {
          if (res.errorCode === 1) {
            this.router.navigate(['start'], { relativeTo: this.route.parent });
          }
          return of(res);
        })
      )
      .subscribe(
        res => {
          if (!res.errorCode) {
            this.waresSet = res.data.wares;
            this.recyclingWare.document = res.data;
          }
          this.rbs.finalScreen();
          if (res.error) {
            this.sms.systemErrorMessage = res.mes;
          }
        },
        error => {
          this.rbs.finalScreen();
          this.sms.systemErrorMessage = error || error.mes;
        });
  }

  delDoc(): void {
    const dialogRef = this.dialog.open(WindowConfirmComponent, {
      data: {
        message: `Вы уверенны что хотите удалить этот документ?`,
        submit: 'Удалить документ',
        cancel: 'Отмена'
      },
      panelClass: 'custom-dialog-container',
      minWidth: '100vw'
    });
    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res),
        tap(() => this.rbs.setDownloadScreen()),
        switchMap(() => this.api.CompleteTaskRecycling(this.recyclingWare.document.guid, 'CLOSE'))
      )
      .subscribe(
        (res: any) => {
          this._errorMsg = '';
          if (res.error === false) {
            this.waresSet = [];
            delete this.recyclingWare.document
            delete this.recyclingWare.wares
            this.router.navigate(['recyclingbase/start'], {relativeTo: this.route.root});
          } else {
            this._errorMsg = res.mes;
            this.rbs.finalScreen();
          }
        },
        error => {
          this.sms.systemErrorMessage = error || error.message || error.mes;
        }
      )
  }

  completeTask(): void {
    const dialogRef = this.dialog.open(WindowConfirmComponent, {
      data: {
        message: `После завершения изменить список товаров будет невозможно. Завершить?`,
        submit: 'Завершить',
        cancel: 'Отмена'
      },
      panelClass: 'custom-dialog-container',
      minWidth: '100vw'
    });
    dialogRef.afterClosed()
      .pipe(
        filter(res => !!res),
        tap(() => this.rbs.setDownloadScreen()),
        switchMap(() => this.api.CompleteTaskRecycling(this.recyclingWare.document.guid, 'DONE'))
      )
      .subscribe(
        (res: any) => {
          this._errorMsg = '';
          if (res.error === false) {
            this.waresSet = [];
            delete this.recyclingWare.document
            delete this.recyclingWare.wares
            this.router.navigate(['menu'], {relativeTo: this.route.root});
          } else {
            this._errorMsg = res.mes;
            this.rbs.finalScreen();
          }
        },
        error => {
          this.sms.systemErrorMessage = error || error.message || error.mes;
        }
      )
  }
}

