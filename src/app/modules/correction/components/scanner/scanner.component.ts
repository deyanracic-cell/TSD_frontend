import { Component, OnInit, ViewChild } from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { TaskService } from '../../../shared/services/task.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { Observable, of } from "rxjs";
import { map, switchMap, tap } from "rxjs/operators";
import { CalcCommonComponent } from "../../../shared/components/calculator/calc-common/calc-common.component";
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { ApiService } from "../../services/api.service";
import { Ware } from "../../models/ware";
import { MatDialog } from "@angular/material/dialog";
import { RequestBlockScreenService } from "../../../shared/services/request-block-screen.service";
import { DefaultService } from "../../../shared/services/default.service";
import { StoreService } from "../../services/store.service";
import {FilterScanedListWaresService} from "../../../shared/services/filter-scanned-list-wares.service";

@Component({
  selector: 'app-default-scanner',
  templateUrl: './scanner.component.html',
  styleUrls: ['./scanner.component.scss']
})
/**
 * Класс обеспечивает компонент методами сканирования и ввода
 * информации по товарам в модальных окнах (весовой и штучный).
 */
export class DefaultScannerComponent implements OnInit {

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
    private defaultService: DefaultService,
    public store: StoreService,
    private route: ActivatedRoute,
    private filterListWares: FilterScanedListWaresService,
  ) {
  }

  ngOnInit(): void {
    this.filterListWares.waresCodesList = []
    this.getMp();
    this.getList();
  }

  private getList(): void {
    this.rbs.setDownloadScreen();
    this.api.getList(this.taskService.taskid)
      .pipe(
        tap(res => {
          this.wares = res.data
          if (this.wares.length > 0 && this.filterListWares.waresCodesList.length === 0) {
            this.wares.forEach((ware: Ware) => this.filterListWares.addCodeToList(ware.waresid))
          }
        })
      )
      .subscribe(
        () => this.rbs.finalScreen(),
        error => this.sms.systemErrorMessage = error
      );
  }

  private getActiveList(idTask): Observable<any> {
    this.rbs.setDownloadScreen();
    return this.api.getList(idTask)
      .pipe(
        tap(res => {
          this.wares = res.data;
        })
      )
  }

  public changeOn(event: any): void {
    let flag = "NONE";
    this.rbs.setDownloadScreen();
    this.barcodeService
      .identifyBarcode(event.value)
      .pipe(
        map( (res: any) => {
          if (res.barcodetype === 'PRICETAG') {
            flag = res.barcodetype;
            this.ResponePricetag(res.wares);
            return res;
          }
          if (res.error) {
            throw new Error(res.mes)
          }
          return res;
        }),
        switchMap((res: any) => this.handleResponseFromServer(res))
      )
      .subscribe(
        () => this.rbs.finalScreen(),
        error => {
          if (flag === 'WARES' || flag === "NONE") {
            this.rbs.finalScreen();
            this.sms.systemErrorMessage = error.message || error || error.mes;
          }
        }
      );
  }

  public ResponePricetag(data: any): void {
    this.barcodeService
      .identifyBarcode(data)
      .pipe(
        map( (res: any) => {
          if (res.error) {
            throw new Error(res.mes)
          }
          return res;
        }),
        switchMap((res: any) => this.handleResponseFromServer(res))
      )
      .subscribe(
        () => this.rbs.finalScreen(),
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
      this.scannedWare.barcodePrice,
      this.scannedWare.barcodeWares,
    )
      .pipe(
        tap(() => {
          this.scannedWare.quantity = quantity;
          this.filterListWares.addCodeToList(this.scannedWare.waresid)
          this.rbs.finalScreen();
        }),
        switchMap(() => this.getActiveList(this.taskService.taskid))
      );
  }

  fillScannedWare(identifyBarcodeWare: any) {
    this.identifyBarcodeWare = identifyBarcodeWare;
    this.scannedWare = this.wares.find(w => w.waresid === this.identifyBarcodeWare.code) || {
      barcodePrice: '',
      barcodeWares: '',
      isWeightWares: false,
      noPrice: false,
      noWares: false,
      price: 0,
      quantity: 0,
      waresid: this.identifyBarcodeWare.code,
      waresname: this.identifyBarcodeWare.name
    };
  }

  addWare(res): Observable<any> {
    this.rbs.setDownloadScreen();
    if (this.taskService.taskid) {
      if (this.store.flowMode) {
        if (res.data.weightbarcode && res.barcode.length === 13 || !res.data.weightbarcode) {
          this.fillScannedWare(res.data);
          if (!this.scannedWare.quantity) {
            return this.addWareInARow(res.data.quantity * res.data.unit.ratio);
          } else {
            return this.addWareInARow(Math.round((this.scannedWare.quantity + (res.data.quantity * res.data.unit.ratio)) * 1000) / 1000);
          }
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
          this.defaultService.tasktype === 'MBCORRECTION' || this.defaultService.tasktype === 'EBCORRECTION'
        );
      }
    } else {
      throw new Error('Сначала отсканируйте местоположение');
    }

    return of(res);
  }


  private handleResponseFromServer(res: any): Observable<any> {
    if (res.barcodetype === 'WARES' || res.barcodetype === 'PRICETAG') {
      return this.addWare(res);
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
          if (!res.site.barcode || !res.site.name) {
            this.router.navigate(['site'], {relativeTo: this.route.parent});
          }
          this.taskService.site = res.site;
          this.rbs.finalScreen();
        },
        error => this.sms.systemErrorMessage = error || error.message || error.mes
      );
  }

  public goToList(): void {
    this.router.navigate([this.defaultService.tasktype === 'MBCORRECTION' ? 'mbcorrection/list' : 'ebcorrection/list']);
  }
}
