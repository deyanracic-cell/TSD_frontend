import {Component, OnInit, ViewChild} from '@angular/core';
import {CommonReceiptService} from "../../../receipt-wares/services/common.service";
import {ActivatedRoute} from "@angular/router";
import {CalculatorForWeightComponent} from "../../../shared/components/calculator/modal/for-weight/calculator.component";
import {SelectTaskServicec} from "../../services/task.service";
import {RestService} from "../../../shared/services/rest.service";
import {ApiMarkdownService} from "../../services/api-markdown.service";
import {catchError, map, switchMap, tap} from "rxjs/operators";
import {EMPTY, throwError} from "rxjs";
import {BarcodeService} from "../../../shared/services/barcode.service";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {
  RequestBlockScreenComponent
} from "../../../shared/components/request-block-screen/request-block-screen.component";
import {IHttpAddWare, IHttpMarkdownDocWares, IHttpMarkdownDocWaresItem} from "../../models/markdown";

@Component({
  selector: 'app-scan-ware',
  templateUrl: './scan-ware.component.html',
  styleUrls: ['./scan-ware.component.css']
})
export class ScanWareComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(CalculatorForWeightComponent)
  calc: CalculatorForWeightComponent;

  isToggled: boolean = false;
  scanCount: number = 0
  wareQuantity: any = 0
  replWare: any;
  wareData: any
  scannedWare: any;

  constructor(
    public commonServices: CommonReceiptService,
    private route: ActivatedRoute,
    private taskService: SelectTaskServicec,
    private _rest: RestService,
    private apiService: ApiMarkdownService,
    private barcodeService: BarcodeService,
    private sms: SystemMessageService,
  ) { }

  ngOnInit() {
    this.getDocWares().subscribe()
  }

  scan(scanned: { value: string }) {
    this.scanCount += 1;

    this.checkBarcode(scanned.value).pipe(
      switchMap(scannedWare => {
        this.scannedWare = scannedWare;
        return this.findReplGoods(scannedWare.code).pipe(
          tap(replWare => {
            this.replWare = replWare;
            if (scannedWare.code === scanned.value) {
              let ware
              if (this.wareData) {
                ware = this.wareData.find(ware => ware.codegood === scannedWare.code)
              }
              if (ware) {
                this.show(ware.quantity)
              } else {
                this.show()
              }
            }
            else {
              let wareQuantity = 0
              if (this.wareData) {
                if (this.wareData.find(ware => ware.codegood === scannedWare.code)) {
                  wareQuantity = this.wareData.find(ware => ware.codegood === scannedWare.code).quantity
                }
              }
              this.changeOnCalc({value: wareQuantity + scannedWare.quantity})
            }
          })
        );
      }),
      catchError(err => {
        this.flowError(err);
        return EMPTY; // или throwError, если нужно
      })
    ).subscribe();
  }

  findReplGoods(barcode: string) {
    return this.apiService.goodsReplacementList(barcode).pipe(
      tap(res => this.commonServices.isReturnGeneralError(res)),
      map((res) => {
        return res.data[0];
      }),
      catchError(err => {
        this.flowError(err);
        return throwError(err);
      })
    )
  }

  checkBarcode(barcode: string) {
    return this.barcodeService.identifyBarcode(barcode).pipe(
      tap(res => this.commonServices.isReturnGeneralError(res)),
      map((res) => {
        return res.data;
      }),
      catchError(err => {
        this.flowError(err);
        return throwError(err);
      })
    );
  }

  getDocWares() {
    return this.apiService.docWares(this.taskService.getRevaluationSecondGrade, this._rest.auth.id).pipe(
      tap(res => this.commonServices.isReturnGeneralError(res)),
      map(res => {
        let count = 0
        if (res.data) {
          res.data.forEach(item => {
            count += item.quantity;
          })
          this.wareQuantity = count
        }
        this.wareData = res.data;
        return res.data;
      }),
      catchError(err => {
        this.flowError(err);
        return throwError(err);
      })
    )
  }

  flowError(error) {
    console.log(error);
    this.sms.systemErrorMessage = String(error.mes || error.error || error);
  }

  cancelTask() {
    this.apiService.cancelTask(this.taskService.getInfTask, this._rest.auth.id).subscribe(
      (res) => {
        this.taskService.selectTask = ""
        this.taskService.selectRevaluationSecondGrade = ""
        this.redirectBack()
    })
  }

  addWare(barcode: string, quantity: number) {
    const addingWare: IHttpAddWare = {
      guid: this.taskService.getRevaluationSecondGrade,
      data: {
        guidgood: barcode,
        guidgoodrepl: this.replWare.guid || this.replWare.guidgoodrepl,
        units: this.scannedWare.unit.name,
        quantity: quantity,
      }
    };
    return this.apiService.addWare(this.taskService.getInfTask, addingWare).pipe(
      tap(res => this.commonServices.isReturnGeneralError(res)),
      catchError(err => {
        this.flowError(err);
        return throwError(err);
      })
    );
  }

  onScan(value) {
    this.scan({ value });
  }

  toggleChanged(event: any) {
    this.isToggled = event.checked;
  }

  redirectBack() {
    this.commonServices.redirect("start-menu", this.route);
  }

  show(val?: 0) {
    this.calc.showWindow('Введите количество/вес товара', val, true);
  }

  changeOnCalc(event) {
    this.wareQuantity = event.value;
    console.log(this.scannedWare)
    const barcode = this.scannedWare.code;
    const quantity = event.value;

    this.addWare(barcode, quantity).pipe(
      switchMap((res) => {
        return this.getDocWares()
      })
    ).subscribe();
  }

  deleteWare(raw: IHttpMarkdownDocWaresItem) {
    this.apiService.deleteWare(this.taskService.getRevaluationSecondGrade, raw.guidline).pipe(
      tap(res => this.commonServices.isReturnGeneralError(res)),
      catchError(err => {
        this.flowError(err);
        return throwError(err);
      })
    ).subscribe(() => {
      this.getDocWares().subscribe();
    })
  }

  updateWare(raw: IHttpMarkdownDocWaresItem) {
      this.replWare = raw
      this.checkBarcode(raw.codegood).subscribe(
        (res) => {
          this.scannedWare = res;
        }
      );
    this.calc.showWindow(raw.name, raw.quantity, true);
  }

  finishTask() {
    this.apiService.finishTask(this.taskService.getInfTask, this._rest.auth.id).subscribe(
          (res) => {
            this.taskService.selectTask = ""
            this.taskService.selectRevaluationSecondGrade = ""
            this.commonServices.redirect("menu", "");
          }
        )
  }

}
