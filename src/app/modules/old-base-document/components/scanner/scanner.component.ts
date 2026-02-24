import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import { Router } from '@angular/router';
import { TaskService } from '../../../shared/services/task.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { Observable, of, Subject } from "rxjs";
import { filter, map, switchMap, tap } from "rxjs/operators";
import { CalcCommonComponent } from "../../../shared/components/calculator/calc-common/calc-common.component";
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { ApiService } from "../../services/api.service";
import { Ware } from "../../models/ware";
import { MatDialog } from "@angular/material/dialog";
import { DatepickerComponent } from "../datepicker/datepicker.component";
import { RequestBlockScreenService } from "../../../shared/services/request-block-screen.service";
import { StoreService } from "../../services/store.service";
import { FilterScanedListWaresService } from "../../../shared/services/filter-scanned-list-wares.service";

@Component({
    selector: 'app-default-scanner',
    templateUrl: './scanner.component.html',
    styleUrls: ['./scanner.component.scss']
})
/**
 * Класс обеспечивает компонент методами сканирования и ввода
 * информации по товарам в модальных окнах (весовой и штучный).
 */
export class DefaultScannerComponent implements OnInit, OnDestroy {
    private destroy$ = new Subject<void>();
    @ViewChild(CalcCommonComponent) calc: CalcCommonComponent;

    wares: Ware[] = [];
    scannedWare: Ware;
    identifyBarcodeWare;

    constructor(
        public taskService: TaskService,
        private sms: SystemMessageService,
        private router: Router,
        private barcodeService: BarcodeService,
        private api: ApiService,
        private dialog: MatDialog,
        private rbs: RequestBlockScreenService,
        private filterListWares: FilterScanedListWaresService,
        public store: StoreService
    ) {}

    ngOnInit(): void {
        if (this.taskService.taskid) {
            this.filterListWares.waresCodesList = []
            this.getMp();
            this.getList()
                .subscribe(
                    () => this.rbs.finalScreen(),
                    error => {
                        this.rbs.finalScreen();
                        this.sms.systemErrorMessage = error || error.mes || error.message;
                    }
                );
        }
    }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }


  private getList(): Observable<any> {
        this.rbs.setDownloadScreen();
        return this.api.getList(this.taskService.taskid)
            .pipe(
                tap(res => {
                  this.wares = res.data
                  if (this.wares.length > 0 && this.filterListWares.waresCodesList.length === 0) {
                    this.wares.forEach((ware: Ware) => this.filterListWares.addCodeToList(ware.waresid))
                  }
                })
            )

    }

    public changeOn(event: any): void {
        this.rbs.setDownloadScreen();
        this.barcodeService
            .identifyBarcode(event.value)
            .pipe(
                map((res: any) => {
                    if (res.error) {
                        throw new Error(res.mes)
                    }
                    return res;
                }),
              switchMap(res =>
                // Определяем возможность проверки даты производства по наличию данных маркировочного ярлыка.
                this.api.getWaresLabel(res.data.code).pipe(
                  tap(resp => {
                    this.sms.systemErrorMessage = resp.mes.trim();
                    if (!resp.error && resp.data.shelfLifeInDays === 0) {
                      this.sms.systemErrorMessage =
                        'Не задан срок годности в маркировочном ярлыке.';
                    }
                  }),
                  map(() => res) // важно: вернуть res для следующего switchMap
                )
              ),
              switchMap(res => {
                if (this.store.datepicker) {
                  this.rbs.finalScreen();
                  const dialogRef = this.dialog.open(DatepickerComponent, {
                    minWidth: '80vw',
                    data: res.data
                  })
                  return dialogRef.afterClosed()
                    .pipe(
                      filter(res0 => !!res0),
                      tap(res0 => {
                        this.rbs.setDownloadScreen();
                        this.store.shelfLife = res0.shelfLife;
                        this.store.datapickerResult = res0;
                      }),
                      switchMap(() => of(res))
                    )
                }
                return of(res);
                }),
                switchMap((res: any) => this.handleResponseFromServer(res))
            )
            .subscribe(
                () => {
                    this.rbs.finalScreen();
                },
                error => {
                    this.rbs.finalScreen();
                    this.sms.systemErrorMessage = error.message || error || error.mes;
                }
            );
    }

    onScan(value) {
        this.changeOn({value})
    }

    /**
     * Метод обрабатывает значения, введенные с калькулятора.
     */
    public changeOnCalc(event: { value: number }): void {
        this.rbs.setDownloadScreen();
        this.addWareInARow(event.value)
            .subscribe(
                () => this.rbs.finalScreen(),
                error => {
                    this.sms.systemErrorMessage = error.message || error || error.mes;
                    this.rbs.finalScreen();
                }
            )
    }

    addWareInARow(quantity): Observable<any> {
        return this.api.addWareInARow(
            this.taskService.taskid,
            this.scannedWare.waresid,
            quantity,
            this.scannedWare.noPrice,
            this.scannedWare.noWares,
            this.store.shelfLife,
            this.scannedWare.barcodePrice,
            this.scannedWare.barcodeWares,
        )
            .pipe(
                switchMap(() => this.getList()),
                tap(() => {
                  this.filterListWares.addCodeToList(this.scannedWare.waresid)
                  this.scannedWare.quantity = quantity
                })
            );
    }

    addWare(res): Observable<any> {
        this.rbs.setDownloadScreen();
        if (this.taskService.taskid) {
            if (this.store.flowMode) {
                if (res.data.weightbarcode && res.barcode.length === 13 || !res.data.weightbarcode) {
                    this.rbs.setDownloadScreen();
                    this.fillScannedWare(res.data);
                    return this.addWareInARow(this.scannedWare.quantity + (res.data.quantity * res.data.unit.ratio))
                } else {
                    throw new Error('При поточном счете нельзя сканировать короткий ШК');
                }
            } else {
                this.fillScannedWare(res.data);
                this.rbs.finalScreen();
                this.calc.showModal(
                    res.data,
                    this.scannedWare.quantity,
                    undefined,
                    false
                );
            }
        } else {
            throw new Error('Сначала отсканируйте местоположение');
        }

        return of(res);
    }

    private handleResponseFromServer(res: any): Observable<any> {
        this.rbs.setDownloadScreen();

        if (!!this.store.datapickerResult) {
          if (this.store.datapickerResult.messageColor === 'green') {
            this.sms.systemSuccessMessage = `${this.store.datapickerResult.message}`;
          } else {
            this.sms.systemErrorMessage = `${this.store.datapickerResult.message}`;
          }

          if (this.store.datapickerResult.error) {
            return of({});  // завершение без добавления товара
          }
        }

        if (res.barcodetype === 'WARES') {
            return this.addWare(res);
        } else if (res.barcodetype === 'PRICETAG') {
            return this.barcodeService.identifyBarcode(res.wares)
                .pipe(
                    switchMap(res0 => this.addWare(res0))
                )
        } else {
            throw new Error('Неверный тип штрихкода');
        }
    }

    private getMp(): void {
        this.rbs.setDownloadScreen();
        this.api
            .getMp(this.taskService.taskid)
            .subscribe(
                (res: any) => {
                    this.taskService.site = res.site;
                    this.rbs.finalScreen();
                },
                (error) => {
                    this.rbs.finalScreen();
                    this.sms.systemErrorMessage = error.message || error || error.mes;
                }
            );
    }

    public goToList(): void {
        this.router.navigate(['default/list']);
    }

    fillScannedWare(identifyBarcodeWare: any) {
        this.identifyBarcodeWare = identifyBarcodeWare;
        this.scannedWare = this.wares.find(w => {
            let shelfLifeCond;
            if (this.store.shelfLife) {
                shelfLifeCond = new Date(this.store.shelfLife).getTime() === new Date(w.shelfLife).getTime()
            } else {
                shelfLifeCond = new Date('0001-01-01T00:00:00').getTime() === new Date(w.shelfLife).getTime()
            }
            return w.waresid === this.identifyBarcodeWare.code && shelfLifeCond;
        }) || {
            barcodePrice: '',
            barcodeWares: '',
            isWeightWares: false,
            noPrice: false,
            shelfLife: null,
            noWares: false,
            price: 0,
            quantity: 0,
            waresid: this.identifyBarcodeWare.code,
            waresname: this.identifyBarcodeWare.name
        };
    }
}
