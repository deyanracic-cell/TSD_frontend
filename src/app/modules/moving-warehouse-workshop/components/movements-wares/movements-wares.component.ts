import { Component, OnInit } from '@angular/core';
import { ApiWarehouseService } from '../../services/api-warehouse.service';
import { StoreWarehouseService } from '../../store/store-warehouse.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ViewChild } from '@angular/core';
import { RequestBlockScreenComponent } from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import { CalcCommonComponent } from 'app/modules/shared/components/calculator/calc-common/calc-common.component';
import { filter, map, switchMap } from "rxjs/operators";
import { SystemMessageService } from 'app/modules/shared/services/system-message.service';
import { BarcodeService } from 'app/modules/shared/services/barcode.service';
import { of } from 'rxjs';
import { IHttpWarehouseRequirementWares, IWarehouseRequirementWare } from '../../models/warehouse';
import { Observable } from 'rxjs';
import { CompleteModalComponent } from '../common/complete-modal/confirm-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { IHttpWares } from '../../models/wares';
import { RestService } from 'app/modules/shared/services/rest.service';

@Component({
  selector: 'app-movements-wares',
  templateUrl: './movements-wares.component.html',
  styleUrls: ['./movements-wares.component.css']
})
export class MovementsWaresComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(CalcCommonComponent)
  calc: CalcCommonComponent;

  coefficientToFeedstock: number = 1;
  wareCode = "";

  constructor(
    public store: StoreWarehouseService,
    public services: ApiWarehouseService,
    private router: Router,
    private barcodeService: BarcodeService,
    private sms: SystemMessageService,
    private route: ActivatedRoute,
    private dialog: MatDialog,
    private _rest: RestService
  ) { }

  ngOnInit() {
    this.redirectIfNoMovingFromWarehouse();
    this.setInStoreRequirementToWrehouseWares();
  }

  setWareRest() {
    return this.services.postWareRest({
      userid: this._rest.auth.id,
      period: this.store.warehouseRequirement.date,
      wares: this.codesOfWaresArr(),
      warehouses: [Number(this.store.warehouseRequirement.storage)]
    })

  }


  redirectIfNoMovingFromWarehouse() {
    if (!this.store.movingFromWarehouse.guid) {
      this.router.navigate(['./'], { relativeTo: this.route.parent });
      return;
    }
  }
  setIsFlow() {
    this.store.isFlow  ?
    this.store.isFlow  = false : this.store.isFlow = true
  }
  redirectToFinishMoveFromWarehouse() {
    this.router.navigate(['finish-move-from-warehouse'], { relativeTo: this.route.parent });
  }
  onScan(value) {
    this.scanWare({ value });
  }

  setScannedWareInSorage(res) {
    const scannedWare = this.store.warehouseRequirementWares.find(w => w.code === this.wareCode);
    if (scannedWare)
      this.store.scannedWare = scannedWare;
    return res;
  }
  setScannedWareRestInSorage(res) {
    const scannedLocalWareRest = this.store.wareRestList.find(wareRest => wareRest.code === this.wareCode);

    if (scannedLocalWareRest)
      this.store.scannedWareRest = scannedLocalWareRest;

    return res;
  }

  wareScanflow(scannedValue: string) {
    return this.barcodeService.identifyBarcode(scannedValue).pipe(
        filter((res) => this.isWaresError(res)),
        filter((res) => this.isWaresClassEmpty(res)),
        switchMap((res) => this.getWareFeedstock(res)),
        filter(() => this.isCoefficientToFeedstockEmpty()),
        map((res) => this.setScannedWareInSorage(res)),
        map((res) => this.setScannedWareRestInSorage(res)),
        // Проверка на будущее(остаток)
        // filter(()=>this.isMovedNoMoreThanAllowed()),
        switchMap((res) => this.callСalculatorOrChangeWare(res)),
        filter((res) => this.isReturnGeneralError(res))
      );
  }
  logingWare(res) {
    console.log(res)
    return true
  }

  isFeedstockExists(res) {
    if (!res.data.feedstockName) {
      throw new Error("У товара нет сырья");
    }
    return true
  }

  isWaresClassEmpty(res: IHttpWares) {
    if (!res.data.waresClass) {
      throw new Error("поле waresClass пусто");
    }
    return true
  }
  isCoefficientToFeedstockEmpty() {
    if (!this.coefficientToFeedstock) {
      throw new Error("Коэффициент пересчета отсутствует");
    }
    return true
  }

  getWareFeedstock(res) {
    if (res.data.waresClass === "Товар" || res.data.waresClass === "Продукция" || res.data.waresClass === "Полуфабрикат")
      return this.services.getWareFeedstock(res.data.code).pipe(
        filter((feedstock) => this.isFeedstockExists(feedstock)),
        map((feedstock) => {
          this.coefficientToFeedstock = Number(feedstock.data.coefficient);
          this.wareCode = feedstock.data.feedstockCode

          return res
        },
          )
      )
    else
      this.coefficientToFeedstock = 1
      this.wareCode = res.data.code
      return of(res)
  }

  flowError(error) {
      this.rbs.finalScreen();
      this.sms.systemErrorMessage = error.message || error;
  }

  setWaresInStorage(item) {
    this.rbs.finalScreen();
    this.store.warehouseRequirementWares = item.data.wares;
    this.setRestToWares();
    this.sortWares();
    this.sortWaresScannedWare();

  }

  scanWare(scanned: { value: string }) {
    this.rbs.setDownloadScreen();

    // Подписка на observable сканирования товара
    if (scanned.value)
      this.wareScanflow(scanned.value).subscribe(
        (item) => this.setWaresInStorage(item),
        (error) => this.flowError(error))
    else {
      this.rbs.finalScreen();
    }
  }

  callСalculatorOrChangeWare(res: IHttpWares): Observable<IHttpWarehouseRequirementWares> {
    if (this.store.isFlow) {
      return this.changeWare(res.data.quantity / this.coefficientToFeedstock);
    } else {
      this.rbs.finalScreen();
      this.calc.showModal(res.data, this.store.scannedWare.fact * this.coefficientToFeedstock);
      return of();
    }
  }

  changeOnCalc(event: { value: string }) {
    this.rbs.setDownloadScreen();
    // Проверка на будущее(остаток)
    // if(Number(event.value)<= this.store.scannedWareRest.rest)
    this.changeWare(Number(event.value) / this.coefficientToFeedstock)
      .pipe(filter((res) => this.isReturnGeneralError(res)))
      .subscribe(
        (item) => this.setWaresInStorage(item),
        (error) => this.flowError(error))
    // else{
    //   this.rbs.finalScreen();
    //   this.sms.systemErrorMessage = "Нельзя переместить больше остатка"
    // }
  }
  zeroOutWare(ware: IWarehouseRequirementWare): Observable<IHttpWarehouseRequirementWares> {
    return this.services.changeWare({
      // Параметры перемещения
      type: "MovingFromStorage",
      guid: this.store.movingFromWarehouse.guid,
      //
      flowMode: false,
      waresBarcode: ware.code,
      unit: ware.unitName,
      quantity: 0,
    })
  }


  changeWare(quantity: number): Observable<IHttpWarehouseRequirementWares> {

    return this.services.changeWare({
      // Параметры перемещения
      type: "MovingFromStorage",
      guid: this.store.movingFromWarehouse.guid,
      //
      flowMode: this.store.isFlow,
      waresBarcode: this.wareCode,
      unit: this.store.scannedWare.unitName,
      // Берется из запроса на получение товара по баркоду
      quantity: quantity,
    })
  }

  isWareSelected(fact: string, plan: string) {
    if (fact) {
      if (fact >= plan) {
        return 'bg-success'
      } else {
        return 'bg-warning'
      }
    } else {
      return 'bg-secondary'
    }
  }

  isReturnGeneralError(res) {
    if (res.error) {
      throw new Error(res.mes);
    }
    return true
  }

  isWaresError(res: IHttpWares) {
    if (res.barcodetype === 'WARES') {
      return true;
    }
    this.rbs.finalScreen();
    throw new Error('Отсканирован неверный тип штрихкода');
  }

  isMovedNoMoreThanAllowed() {
    if (this.store.scannedWare.fact < this.store.scannedWareRest.rest) {
      return true;
    }
    this.rbs.finalScreen();
    throw new Error('Нельзя переместить больше остатока');
  }


  setInStoreRequirementToWrehouseWares() {
    this.rbs.setDownloadScreen();
    this.services.getMovingFromWarehouseWares(this.store.movingFromWarehouse.guid).pipe(
      map((item) => this.setWaresInStorage(item)),
      switchMap(() => this.setWareRest())).subscribe((item) => {
       if (item.data) {
          this.store.wareRestList  = item.data
          this.setRestToWares()
       }
       this.rbs.finalScreen();
      })
  }

  startDialog(ware: IWarehouseRequirementWare) {

    const dialogRef = this.dialog.open(CompleteModalComponent, {
      data: {
        message: "Вы уверены что хотите обнулить количество перемещенного товара?",
        cancel: "Закрыть",
        submit: "Очистить"
      },
    })
    dialogRef.afterClosed().subscribe((res) => {
      this.rbs.setDownloadScreen();
      if (res) {
          this.zeroOutWare(ware).subscribe((res) => this.setWaresInStorage(res))
      } else {
        this.rbs.finalScreen();
       }
    });
  }

  sortWares() {
    this.store.warehouseRequirementWares.sort((firstWare, secondWare) => {
      const nameFirstWare = firstWare.name.toLowerCase()
      const nameSecondWare = secondWare.name.toLowerCase()

      if (nameFirstWare < nameSecondWare)
        return -1
      if (nameFirstWare > nameSecondWare)
        return 1
      return 0
    })
  }

  sortWaresScannedWare() {
    const ware = this.store.scannedWare
    this.store.warehouseRequirementWares.sort((x, y) => x.code === ware.code ? -1 : y.code === ware.code ? 1 : 0)
  }

  setRestToWares() {
    this.store.wareRestList.map((restWare) => {
      this.store.warehouseRequirementWares = this.store.warehouseRequirementWares.map((ware) => {
       if (ware.code == restWare.code) {
         ware.rest = restWare.rest
       }
       return ware
      });
    })
  }

  codesOfWaresArr() {
    return this.store.warehouseRequirementWares.map((item) => {
      return item.code
    })
  }
}
