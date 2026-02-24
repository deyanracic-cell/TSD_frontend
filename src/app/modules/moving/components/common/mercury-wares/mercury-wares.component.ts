import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { daysInMonth } from 'app/helpers/utils';
import { BarcodeInfoWareData, IHttpMoveWaresPallet } from 'app/modules/moving/models/ware/move-wares';
import { ApiCommonService } from 'app/modules/moving/services/api.common.service';
import { ApiWareService } from 'app/modules/moving/services/api.ware.service';
import { StoreWareService } from 'app/modules/moving/store/store-ware.service';
import { CalcCommonComponent } from 'app/modules/shared/components/calculator/calc-common/calc-common.component';
import { RequestBlockScreenComponent } from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from 'app/modules/shared/services/system-message.service';
import { IWare } from "../../../models/ware/move-wares";

@Component({
  selector: 'app-mercury-wares',
  templateUrl: './mercury-wares.component.html',
  styleUrls: ['./mercury-wares.component.css']
})
export class MercuryWaresComponent implements OnInit {

  @ViewChild(CalcCommonComponent)
  calc: CalcCommonComponent;

  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  public ware: BarcodeInfoWareData
  public palletBarcode: string
  public pallet: IHttpMoveWaresPallet = null

  public startDate: Date
  public selectDate: Date
  public selectedYear: number
  public selectedMonth: number
  public sourceQuantity = 0


  constructor(
    private store: StoreWareService,
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiWareService,
    private commonApi: ApiCommonService,
    private sms: SystemMessageService
  ) { }

  ngOnInit() {
    if (!this.store.scannedWare) {
      this.back()
    }

    this.ware = this.store.scannedWare.data;
    this.palletBarcode = this.store.palletCodeSelection()
    this.startDate = new Date()
    this.store.scannedMercuryWare = this.wareData

    this.loadPallet()
  }

  /**
   * Запрашивает данные палеты.
   */
  private loadPallet() {
    this.rbs.setDownloadScreen()

    this.api.GetPallet(this.store.palletCodeSelection())
      .pipe()
      .subscribe(
        (response) => this.loadPalletData(response),
        (error) => this.sms.systemErrorMessage = error.message || error.mes || error,
        () => this.rbs.finalScreen()
      );
  }


  /**
   * Загружает данные палеты и расчитывает начальный остаток товара на палете-источнике,
   * который определяется по данным перемещения, как quantitySource, либо считается остаток по данным палеты.
   * @param {IHttpMoveWaresPallet} pallet данные палеты полученные с сервера.
   */
   private loadPalletData(pallet: IHttpMoveWaresPallet): void {
    this.pallet = pallet

    this.sourceQuantity = this.store.internalMoveWares.wares
      .filter((item) => item.data.waresCode === this.ware.code)
      .reduce((acc, item) => acc.concat(item.data.quantityData), []) // flatMap
      .reduce((sum, item) => sum + item.quantitySource, 0)

    if (this.sourceQuantity === 0 && this.pallet) {
      this.sourceQuantity = this.pallet.waresSet
        .filter((item) => item.waresCode === this.ware.code)
        .reduce((sum, item) => sum + item.quantity, 0)
    }
  }


  dateEvent(event: any) {
    this.selectDate = event.value
    this.startDate = this.selectDate
    this.selectedYear = this.selectDate.getFullYear()
    this.selectedMonth = this.selectDate.getMonth() + 1
  }

  changeOnCalc(event: any) {
    this.rbs.setDownloadScreen();

    let wareItem = null;
    if (this.store.internalMoveWares.wares !== undefined) {
      wareItem = this.store.internalMoveWares.wares.find((ware) => ware.data.waresCode === this.ware.code);
    }

    this.api.PutRowOnMovingPallet({
      userid: this.commonApi.getUserId(),
      type: 'INTERNALMOVEWARES',
      guid: this.store.internalMoveWares.guid,
      setMode: true,
      waresCode: this.ware.code,
      quantity: +event.value,
      unitName: this.ware.unit.name,
      unitRatio: '1',
      palletbarcode: this.palletBarcode,
      bestBeforeDate: this.selectDate.toISOString()
    })
      .subscribe(
        res => {
          const findedWares = res.data.waresSet.find(
            waresItem =>
              waresItem.waresCode === this.ware.code
              && waresItem.palletbarcode === this.palletBarcode)

          if (wareItem) {
            this.store.updateWare(findedWares);
            this.store.updateWareSet(findedWares);
          } else {
            this.store.updateAlienWares(findedWares);
          }

          this.store.updateAllWares()

          this.rbs.finalScreen()
          this.back()
        },
        (err) => this.flowError(err)
      )
  }

  back() {
    this.router.navigate(['wares-list'], { relativeTo: this.route.parent })
  }

  flowError(error) {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }

  /**
   * Устанавливает дату в соответствии с выбранным годом и месяцем.
   */
  selectionMonthYear() {
    if (this.selectedYear === undefined || this.selectedMonth === undefined) {
      return
    }

    // Сохраняем номер для при смене месяца, если это возможно.
    let selectedDay = 1
    if (!!this.selectDate && this.selectDate.getDate() <= daysInMonth(this.selectedYear, this.selectedMonth)) {
      selectedDay = this.selectDate.getDate()
    }

    this.startDate = new Date(this.selectedYear, this.selectedMonth - 1, selectedDay)
    if (this.selectDate) {
      this.selectDate = this.startDate
    }
  }

  showCalc() {
    this.calc.showModal(this.ware, this.movedQuantityWithSelectedDate);
  }


  /**
   * Количество товара, перемещенного с палеты источника, с выбранной датой производства.
   */
  get movedQuantityWithSelectedDate(): number {
    if (!this.selectDate) return 0

    const movedQuantity = this.store.internalMoveWares.waresSet
      .filter((item) => item.waresCode === this.ware.code)
      .filter((item) => item.palletbarcode === this.palletBarcode)
      .reduce((acc, item) => acc.concat(item.quantityData), [])
      .filter((item) => Date.parse(item.bestbeforedate) === this.selectDate.getTime())
      .reduce((acc, item) => acc + item.quantity, 0)

    return movedQuantity
  }

  /**
   * Гетер для данных отсканированного товара в формате IWare.
   */
  get wareData(): IWare {
    const defaultWare: IWare = {
      waresCode: this.ware.code,
      waresName: this.ware.name,
      unitRatio: this.ware.unit.ratio.toString(),
      unitName: this.ware.unit.name,
      weightbarcode: this.ware.weightbarcode,
      site: null,
      quantityData: [{
        quantity: 0,
        quantitySource: 0,
        bestbeforedate: null
      }]
    }

    const findedItem = this.store.allWares.find(
      (item) => item.data.waresCode === this.ware.code && item.data.palletbarcode === this.palletBarcode
    )

    return (findedItem ? findedItem.data : defaultWare)
  }

  /**
   * Общее количество товара перемещенного с выбранной палеты.
   */
  get movedQuantity(): number {
    if (!this.ware) return 0

    const quantity = this.store.internalMoveWares.waresSet
      .filter((item) => item.palletbarcode === this.palletBarcode)
      .filter((item) => item.waresCode === this.ware.code)
      .reduce((acc, item) => acc.concat(item.quantityData), []) // flatMap
      .reduce((acc, item) => acc + item.quantity, 0)

    return quantity
  }

  getYears(count: number): number[] {
    const currentYear = (new Date()).getFullYear()
    return Array.from(new Array(count), (x, i) => currentYear - i)
  }

}
