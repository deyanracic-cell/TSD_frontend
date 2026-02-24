import {Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {RequestBlockScreenComponent} from "../../../shared/components/request-block-screen/request-block-screen.component";
import {CalcCommonComponent} from "../../../shared/components/calculator/calc-common/calc-common.component";
import {SimpleInventoryStore} from "../../services/simple-inventory-store.service";
import {ActivatedRoute, Router} from "@angular/router";
import {SimpleInventoryApiServices} from "../../services/simple-inventory-api.service";
import {BarcodeService} from "../../../shared/services/barcode.service";
import {SystemMessageService} from "../../../shared/services/system-message.service";
import {filter, finalize, map, switchMap, takeUntil, tap} from "rxjs/operators";
import {hmsResponseHandler} from "../../../../helpers/hmsHandler";
import {IRecalculation, IRow, SegmentCode} from "../../interfaces/simple-inventory-api.interface";
import {Observable, Subject} from "rxjs";
import {ModalWinComponent} from "../../../shared/components/modal-window/modal-win.component";
import {MatDialog} from "@angular/material/dialog";
import {SimpleInventoryMenuComponent} from "../simple-inventory-menu/simple-inventory-menu.component";
import {SimpleInventoryStatusService} from "../../services/simple-inventory-status-service.service";
import {SimpleInventorySegmentService} from "../../services/simple-inventory-segment.service";
import {NewTaskTypes} from 'app/models/task-types.model'
import {IProduct} from "../../interfaces/simple-inventory.interface";

@Component({
  selector: 'app-simple-inventory-base',
  templateUrl: './simple-inventory-base.component.html',
  styleUrls: ['./simple-inventory-base.component.css']
})
export class SimpleInventoryBaseComponent implements OnInit, OnDestroy {
  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent
  @ViewChild(CalcCommonComponent) calc: CalcCommonComponent

  private destroy$ = new Subject<void>();

  checkStream = false
  statusInventory: string
  segmentInfo: SegmentCode[] = []
  taskType: string
  isButtonDisabled = true;

  showRecalculationList = false;
  disableCompleteTask = false;
  recalculationWares: IRow[] = []

  constructor(
    public store: SimpleInventoryStore,
    public menu: SimpleInventoryMenuComponent,
    private router: Router,
    private route: ActivatedRoute,
    private api: SimpleInventoryApiServices,
    private barcodeSerivce: BarcodeService,
    private sms: SystemMessageService,
    private dialog: MatDialog,
    private statusService: SimpleInventoryStatusService,
    private segmentService: SimpleInventorySegmentService,
  ) {
    this.statusService.statusInventory$
      .pipe(takeUntil(this.destroy$))
      .subscribe((status: string) => {
        if (status) {
          this.statusInventory = status;
        }
      });
    this.segmentService.segmentInventory$
      .pipe(takeUntil(this.destroy$))
      .subscribe((segment: SegmentCode[]) => {
        if (segment) {
          this.segmentInfo = segment;
        }
      });
  }

  ngOnInit() {
    if (!this.statusInventory) {
      this.router.navigate(['menu-inventory'], {relativeTo: this.route.parent})
    } else if (this.statusInventory === 'baseBalance') {
      if (!this.segmentInfo) {
        this.router.navigate(['menu-inventory'], {relativeTo: this.route.parent})
      } else {
        this.getTaskData()
      }
    } else {
      this.getTaskData()
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  switchStream(): void {
    this.checkStream = !this.checkStream
  }

  private getTaskData(): void {
    if (this.statusInventory === 'base') {
      this.taskType = NewTaskTypes.simpleInventory
    } else if (this.statusInventory === 'baseBalance') {
      this.taskType = NewTaskTypes.simpleInventoryBasedBalance
    }
    this.rbs.setDownloadScreen()
    this.api.getTaskData(this.taskType, this.segmentInfo)
      .pipe(
        map(hmsResponseHandler),
        map((res) => {
          if (!res.docs.length) throw new Error('При формировании задания получены некорректные данные из учетной системы.')
          this.store.recalculationId = res.docs[0].guid
          this.store.taskId = res.guid
          this.store.taskNumber = res.num
          return res
        }),
        switchMap((res) => this.api.getTaskProducts(this.store.recalculationId)),
      )
      .subscribe(
        (res) => {
          hmsResponseHandler(res)
          if (res.rows.length > 0 && this.statusInventory === 'base') {
            this.disableCompleteTask = true
          }
          this.installPreviouslyAddedProductsOnInterface(res.rows)
          this.checkButtonDisabled()
          this.rbs.finalScreen()
        },
        (err) => {
          this.flowError(err)
        }
      )
  }

  public onScan(value) {
    this.scanChangeOn({value})
  }

  public scanChangeOn(event) {
    this.afterScanningProduct(event.value)
  }

  private installPreviouslyAddedProductsOnInterface(rows: IRow[]) {
    this.store.products = rows.map((row) => {
      return {
        code: row.wares.code,
        name: row.wares.name,
        quantity: row.quantity,
        unitName: row.unit ? row.unit.name : ''
      }
    })
  }

  private afterScanningProduct(barcode: number) {
    this.rbs.setDownloadScreen()
    this.barcodeSerivce
      .identifyBarcode(barcode)
      .pipe(
        tap((res) => {
          if (res.barcodetype !== 'WARES') throw new Error('Отсканируйте штрихкод товара или введите его код.')
        })
      )
      .subscribe(
        (res) => {
          this.rbs.finalScreen();
          this.store.scannedWare = res.data;
          const scannedProduct = this.scannedProduct(res.data.code)
          if (this.checkStream) {
            if (scannedProduct) {
              const quantity = scannedProduct.quantity + res.data.quantity
              this.addProductToDocument(quantity)
            } else {
              this.addProductToDocument(res.data.quantity)
            }
          } else {
            this.calc.showModal(res.data, scannedProduct ? scannedProduct.quantity : 0)
          }
        },
        (err) => {
          this.flowError(err)
        }
      )
  }

  scannedProduct(code: string) {
    return this.store.products.find((product: IProduct): boolean => product.code === code)
  }

  public changeOnCalc(event) {
    this.addProductToDocument(event.value)
  }

  private addProductToDocument(quantity: number) {
    this.rbs.setDownloadScreen();
    this.api
      .addProductToDocument(this.store.recalculationId, this.store.scannedWare.code, quantity)
      .pipe(
        map(hmsResponseHandler)
      )
      .subscribe(
        () => {
          this.addOrUpdateInterfaceProduct(quantity);
          this.rbs.finalScreen();
        },
        (err) => {
          this.flowError(err);
        }
      );
  }

  checkButtonDisabled() {
    this.isButtonDisabled = this.store.products.length <= 0;
  }

  private addOrUpdateInterfaceProduct(quantity: number) {
    const index = this.store.products.findIndex(
      (product) => product.code === this.store.scannedWare.code
    )
    if (index !== -1) {
      this.store.products[index].quantity = quantity;
      return;
    }

    this.store.products.push({
      code: this.store.scannedWare.code,
      name: this.store.scannedWare.name,
      quantity,
      unitName: this.store.scannedWare.unit ? this.store.scannedWare.unit.main : ''
    })
    this.checkButtonDisabled()
  }

  public deleteProductFromDocument(code: string) {
    this.rbs.setDownloadScreen()
    this.api
      .deleteProductFromDocument(this.store.recalculationId, code)
      .pipe(
        map(hmsResponseHandler),
        finalize(() => {
          this.deleteProductOnInterface(code)
          this.rbs.finalScreen()
        })
      )
      .subscribe(
        () => {
        },
        (err) => {
          this.flowError(err)
        }
      )
  }

  private deleteProductOnInterface(code: string) {
    this.store.products =
      (this.store.products.filter((product) => product.code !== code))
    this.checkButtonDisabled()
  }

  public productsAdded() {
    return !!this.store.products.length
  }

  public backToMenu() {
    this.openDialogYesNo('Вернуться в меню?', 'Задание останется открытым.')
      .pipe(
        filter((answer) => {
          return (answer === true)
        }),
        finalize(() => this.router.navigate(['menu-inventory'], {relativeTo: this.route.parent}))
      )
      .subscribe(
        () => {
        }
      )
  }

  public recalculation() {
    this.rbs.setDownloadScreen()
    this.api.recalculationDocument(this.store.recalculationId).pipe(
      map((res: IRecalculation) => {
        if (res.error) {
          throw new Error(res.mes)
        } else {
          return res.rows.filter((row: IRow) => row.visible)
        }
      }),
    ).subscribe(
      (res: IRow[]) => {
        this.recalculationWares = res
        this.showRecalculationList = true
        this.disableCompleteTask = true
        this.rbs.finalScreen()
      },
      (err) => {
        this.rbs.finalScreen()
        this.flowError(err)
      }
    )
  }

  backToScan() {
    this.showRecalculationList = false
  }

  public completeTask() {
    this.openDialogYesNo('Завершить задание?', '', '170px')
      .pipe(
        filter((answer) => {
          return (answer === true)
        })
      )
      .subscribe(
        () => {
          this.rbs.setDownloadScreen()
          this.api.completeTask(this.store.taskId)
            .pipe(
              finalize(() => {
                this.rbs.finalScreen()
                this.router.navigate(['menu'])
              })
            )
            .subscribe(
              () => {
              },
              (err) => this.flowError(err)
            )
        }
      )
  }

  public cancelTask(): void {
    this.openDialogYesNo('Отменить задание?', '', '170px')
      .pipe(
        filter((answer) => {
          return (answer === true)
        })
      )
      .subscribe(
        () => {
          this.rbs.setDownloadScreen()
          this.api.cancelTask(this.store.taskId)
            .pipe(
              finalize(() => {
                this.rbs.finalScreen()
                this.router.navigate(['simpleinventory/menu-inventory'])
              })
            )
            .subscribe(
              () => {
              },
              (err) => this.flowError(err)
            )
        }
      )
  }

  private openDialogYesNo(title: string, content: string, height = '220px', width = '400px'): Observable<any> {
    const dialogRef = this.dialog.open(
      ModalWinComponent,
      {
        height: height,
        width: width
      }
    )
    dialogRef.componentInstance.title = title
    dialogRef.componentInstance.content = content
    return dialogRef.afterClosed()
  }

  private flowError(error): void {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }
}
