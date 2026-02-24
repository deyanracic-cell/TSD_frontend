import {Component, OnDestroy, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {RequestBlockScreenService} from "../../../shared/services/request-block-screen.service";
import {catchError, delay, finalize, map, take, takeUntil, tap} from "rxjs/operators";
import {TaskInfoApiService} from "../../services/task-info-api.service";
import {DocInfoApiService} from "../../services/doc-info-api.service";
import {hmsResponseHandler} from "../../../../helpers/hmsHandler";
import {BarcodeService} from "../../../shared/services/barcode.service";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {ActivatedRoute, Router} from "@angular/router";
import {DocumentReco, ListWares, WaresDataList} from "../../interfaces/document.interface";
import {NewBarcodeTypes} from "../../../../models/barcode-types.model";
import {of, Subject, throwError} from "rxjs";
import {CalcCommonComponent} from "../../../shared/components/calculator/calc-common/calc-common.component";
import {CalendarComponent} from "../../../shared/components/calendar/calendar.component";
import {ApiReceiptService} from "../../../receipt-wares/services/api-receipt.service";
import {CommonReceiptService} from "../../../receipt-wares/services/common.service";
import {TaskStatus} from "../../../../models/task-status";
import {ErrorHandleService} from "../../services/error-handle.service";
import {MatDialog} from '@angular/material';
import {WaresListService} from "../../services/wares-list.service";
import {IdentifyWare} from "../../interfaces/task.interface";

@Component({
  selector: 'app-list-wares',
  templateUrl: './list-wares.component.html',
  styleUrls: ['./list-wares.component.css']
})
export class ListWaresComponent implements OnInit, OnDestroy {
  public taskStatus = TaskStatus;
  private destroy$ = new Subject<void>();

  @ViewChild('closeConfirm')
  private closeConfirm: TemplateRef<any>;
  @ViewChild(CalcCommonComponent)
  private calc: CalcCommonComponent;
  @ViewChild(CalendarComponent)
  calendar: CalendarComponent;

  flowMode = false
  findWare: ListWares
  selectField = 0
  expandedDates: { [code: string]: boolean } = {};
  newDate = ''
  unitRatio = 0

  constructor(
    private rbs: RequestBlockScreenService,
    public taskService: TaskInfoApiService,
    public docService: DocInfoApiService,
    public waresListService: WaresListService,
    private barcodeService: BarcodeService,
    private messenger: SystemMessageService,
    public apiServices: ApiReceiptService,
    public commonServices: CommonReceiptService,
    private errorHandle: ErrorHandleService,
    private dialog: MatDialog,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    if (!this.docService.guidRecalculationDoc && !this.taskService.taskGUID) {
      this.messenger.systemErrorMessage = "Отсутствует нужные информации по документу. Отсканируйте еще раз ШК паллеты"
      this.router.navigate(['./'], {relativeTo: this.route.parent})
    } else {
      if (!this.docService.flagCallAPI) {
        this.rbs.setDownloadScreen();
        this.waresListService.getWaresList(this.docService.guidRecalculationDoc)
          .pipe(
            takeUntil(this.destroy$),
            finalize(() => this.rbs.finalScreen())
          )
          .subscribe({
            next: (res: WaresDataList) => {
              this.waresListService.clearListWares()
              this.waresListService.fillListWares(res.listWaresReceipts, res.listWaresRecalculation)
            },
            error: (err) => {
              this.docService.flagCallAPI = false
              this.errorHandle.errorAlarm(err)
            }
          });
      }
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  switchColor(wareInfo: ListWares): string {
    if (!wareInfo) return 'danger';

    if ((wareInfo.quantityfact > 0 && wareInfo.quantity !== wareInfo.quantityfact) ||
      wareInfo.quantitydefecttk > 0 ||
      wareInfo.quantitydefect > 0 ||
      wareInfo.quantityexpired > 0 ||
      wareInfo.quantitykgs > 0) return 'warning';

    return (wareInfo.quantity === wareInfo.quantityfact) ? 'success' : 'danger';
  }

  get getShowList(): ListWares[] {
    return Array.from(this.waresListService.listShowWares.values());
  }

  checkToRecalculationList(codeWare: string): boolean {
    return !this.waresListService.listWaresRecalculation.get(codeWare);
  }

  back() {
    this.router.navigate(['./'], {relativeTo: this.route.parent})
  }

  showOnlyDate(dateAndTime: string): string {
    return dateAndTime.split(" ")[0]
  }

  identificationField(numTable: number, code: string) {
    /*const fieldMap: { [key: number]: keyof ListWares } = {
      1: 'quantityfact',
      2: 'quantitydefect',
      3: 'quantityexpired',
      4: 'quantitykgs',
      5: 'quantitydefecttk'
    };*/
    //this.selectField = fieldMap[numTable];
    this.selectField = numTable;
    this.identifyWare(code);
  }

  onRowClick(barcode: string, event: MouseEvent) {
    this.newDate = ''
    let selectTable = 1
    const target = event.target as HTMLElement;

    // Игнорируем клики по кнопке удаления
    if (target.closest('button')) return;

    // Проверяем, что клик был по одной из первых 5 ячеек
    const td = target.closest('td');
    const tr = target.closest('tr');
    if (!td || !tr) return;

    selectTable = Array.from(tr.children).indexOf(td);
    if (selectTable < 6 && selectTable !== 0) {
      this.identificationField(selectTable, barcode)
    }
  }

  onScan(value) {
    this.onScanBarcodeWare({value});
  }

  onScanBarcodeWare(event: any): void {
    if (event.value || event.value !== '') {
      this.identifyWare(event['value'])
    } else {
      this.messenger.systemErrorMessage = "Отсканируйте или введите код номенклатуры"
    }
  }

  editDate(date: string, code: string) {
    this.newDate = ''
    const [datePart, time] = date.split(" ");
    this.calendar.open(datePart);
    this.calendar.event
      .pipe(
        take(1),
      )
      .subscribe({
        next: res => {
          if (res) {
            this.findWare = this.waresListService.listWaresRecalculation.get(code);
            let day = res['date'].split('.')[0];
            let month = res['date'].split('.')[1];
            const year = res['date'].split('.')[2];
            day = day.length === 1 ? '0' + day : day
            month = month.length === 1 ? '0' + month : month
            const updateDate = day + '.' + month + '.' + year + " " + time
            if (this.findWare) {
              const result = this.createArrayQuantity()
              result.unshift(this.findWare ? this.findWare.quantity : 0)
              this.apiRowAdd(result, this.findWare.barcode, this.findWare.code, this.docService.guidRecalculationDoc,
                updateDate)
            } else {
              this.newDate = updateDate
              this.identifyWare(code)
            }
          }
        },
      });
  }

  identifyWare(barcode: string) {
    if (!this.searchWare(barcode)) {
      return;
    }
    const wareInfo = this.waresListService.listIdentifyWares.get(barcode)
    if (wareInfo) {
      this.handleAddRow(wareInfo)
    } else {
      this.rbs.setDownloadScreen();
      this.barcodeService.identifyBarcode(barcode)
        .pipe(
          map(hmsResponseHandler),
          catchError(err => {
            return throwError(() => err);
          }),
          takeUntil(this.destroy$),
          finalize(() => this.rbs.finalScreen()),
        ).subscribe(
        res => {
          this.waresListService.saveIdentityWare(res)
          this.handleAddRow(this.waresListService.listIdentifyWares.get(barcode))
        },
        err => this.errorHandle.errorAlarm(err)
      );
    }
  }

  prepareDataToAdd (findWare: ListWares, unitName: string, barcode: string): ListWares {
    return {
      guidline: '',
      guidgoods: findWare.guidgoods,
      code: findWare.code,
      name: findWare.name,
      unit: unitName,
      barcode: barcode,
      quantity: findWare.quantity,
      quantityfact: 0,
      quantitydefect: findWare.quantitydefect,
      quantityexpired: findWare.quantityexpired,
      quantitykgs: findWare.quantitykgs,
      quantitydefecttk: findWare.quantitydefecttk,
      productiondate: findWare.productiondate
    }
  }

  searchWare(code: string): boolean {
    this.findWare = this.waresListService.listShowWares.get(code);
    if (this.findWare) {
      return true
    } else {
      this.messenger.systemErrorMessage = "Этой номенклатуры нету в документе";
      return false
    }
  }

  createArrayQuantity(): number[] {
    return this.findWare ?
      [
        this.findWare.quantityfact,
        this.findWare.quantitydefect,
        this.findWare.quantityexpired,
        this.findWare.quantitykgs,
        this.findWare.quantitydefecttk] :
      [0, 0, 0, 0, 0]
  }

  handleAddRow(ans: IdentifyWare): void {
    let result = []
    this.unitRatio = ans.unit.ratio
    if (ans.barcodetype !== NewBarcodeTypes.wares) {
      this.messenger.systemErrorMessage = "Неверный тип ШК";
      return;
    }
    //this.findWare = this.prepareDataToAdd(this.findWare, ans.unit.name, ans.barcode)
    if (this.newDate.length > 0) {
      const quantityArray = this.createArrayQuantity()
      // quantityArray[0] = this.findWare.quantity
      quantityArray.unshift(this.findWare ? this.findWare.quantity : 0)
      this.apiRowAdd(quantityArray, this.findWare.barcode, this.findWare.code, this.docService.guidRecalculationDoc,
        this.newDate)
    } else {
      if (this.flowMode && this.selectField == 0) {
        const quantityArray = this.createArrayQuantity()
        quantityArray[0] = quantityArray[0] + (ans.unit.ratio ? ans.unit.ratio: 1)
        quantityArray.unshift(this.findWare ? this.findWare.quantity : 0)
        this.apiRowAdd(quantityArray, ans.barcode, ans.code, this.docService.guidRecalculationDoc,
          this.findWare.productiondate)
      } else {
        const quantityArray = this.createArrayQuantity()
        quantityArray[0] = 0
        console.log(this.selectField)
        this.calc.showModalReconciliation(ans, quantityArray, this.selectField);
        const s = this.calc.changeOn
          .pipe(
            takeUntil(this.calc.cancelOn.pipe(
              tap(() => {
                this.selectField = 0;
              }),
              take(1)
              )
            ),
            take(1),
          )
          .subscribe({
            next: res => {
              if (res) {
                result = res['values']
                result.unshift(this.findWare ? this.findWare.quantity : 0)
                this.apiRowAdd(result, ans.barcode, ans.code,
                  this.docService.guidRecalculationDoc,
                  this.findWare.productiondate)
              }},
          });
      }
    }
  }

  // Функция добавления номенклатуры в документ
  apiRowAdd(value: number[], barcode: string, code: string, guidDoc: string, date: string) {
    of(null).pipe(
      delay(0),
      tap(() => this.rbs.setDownloadScreen())
    ).subscribe(() => {
      this.selectField = 0
      this.docService.postRowAdd(value, barcode, code, guidDoc, date)
        .pipe(
          tap(
            (waresList: DocumentReco) => {
              this.waresListService.formatingMapRecalculationWares(waresList.data)
              this.waresListService.updateShowList(waresList.data)
            }
          ),
          catchError(err => {
            this.errorHandle.errorAlarm(err);
            return throwError(() => err);
          }),
          takeUntil(this.destroy$),
          finalize(() => {
            this.newDate = ''
            this.rbs.finalScreen()
          }),
        )
        .subscribe();
    })
  }

  // Удаление номенклатуры из документа
  delInfoWare(guidWare: string, codeWare: string) {
    const dialog = this.dialog.open(this.closeConfirm, {data: 'обнулить уже введенные значения?'});
    dialog.afterClosed().subscribe(answer => {
      if (answer) {
        this.rbs.setDownloadScreen();
        this.docService.delRowDel(guidWare, this.docService.guidRecalculationDoc)
          .pipe(
            tap(
              (waresList: DocumentReco) => {
                this.waresListService.formatingMapRecalculationWares(waresList.data)
                this.waresListService.clearQuantity(codeWare)
                this.waresListService.updateShowList(waresList.data)
              }
            ),
            takeUntil(this.destroy$),
            finalize(() => this.rbs.finalScreen()),
          )
          .subscribe({
            error: err => this.errorHandle.errorAlarm(err)
          });
      }
    })
  }

  openDialog(text: string, status: TaskStatus) {
    const dialog = this.dialog.open(this.closeConfirm, {data: text});
    dialog.afterClosed().subscribe(answer => {
      if (answer) {
        this.rbs.setDownloadScreen();
        this.taskService.setTaskStatus(this.taskService.taskGUID, status)
          .pipe(
            takeUntil(this.destroy$),
            finalize(() => this.rbs.finalScreen())
          )
          .subscribe({
            next: () => {
              this.docService.clearDoc()
              this.waresListService.clearListWares()
              this.router.navigate(['./'], {relativeTo: this.route.parent})
            },
            error: (err) => this.errorHandle.errorAlarm(err)
          })
      }
    });
  }
}
