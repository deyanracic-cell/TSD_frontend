import { forwardRef, ViewEncapsulation} from '@angular/core';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDatepickerInputEvent } from '@angular/material';
import { ActivatedRoute } from '@angular/router';
import { CalcCommonComponent } from 'app/modules/shared/components/calculator/calc-common/calc-common.component';
import { CalculatorForPieceComponent } from 'app/modules/shared/components/calculator/modal/for-piece/calculator.component';
import { RequestBlockScreenComponent } from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import { CommonApiService } from 'app/modules/shared/services/common-api.service';

import { RestService } from 'app/modules/shared/services/rest.service';
import { SystemMessageService } from 'app/modules/shared/services/system-message.service';
import {catchError, filter, finalize, map, tap} from 'rxjs/operators';
import {IHttpAddWare, IHttpGetWaresOfTask, VSDRaw, WaresPalletrRaws} from '../../models/receipt';
import { ApiReceiptService } from '../../services/api-receipt.service';
import { CalculatorReceiptService } from '../../services/calculator.sevice';
import { CommonReceiptService } from '../../services/common.service';
import { StoreReceiptService } from '../../store/store-receipt.service';
import { FormControl, NG_VALUE_ACCESSOR, Validators } from '@angular/forms';
import { BarcodeService } from "../../../shared/services/barcode.service";
import { throwError } from "rxjs";
import { DateInputFormattingService } from "../../services/date-input-formatting.service";
import {DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE} from "@angular/material/core";
import {MomentDateAdapter} from "@angular/material-moment-adapter";
import {
  RUSSIAN_MOMENT_DATE_FORMATS
} from "../receipt-wares-alcohol-calculator/receipt-wares-alcohol-calculator.component";
import * as moment from "moment/moment";



@Component({
  selector: "choice-order-confirmation",
  templateUrl: "./receipt-wares-calculator.component.html",
  styleUrls: ["./receipt-wares-calculator.component.scss"],
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ReceiptWaresCalculatorComponent),
      multi: true
    },
    { provide: MAT_DATE_LOCALE, useValue: 'ru-RU' },
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE]
    },
    { provide: MAT_DATE_FORMATS, useValue: RUSSIAN_MOMENT_DATE_FORMATS }

  ]
})
export class ReceiptWaresCalculatorComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(CalculatorForPieceComponent)
  pieceCalc: CalculatorForPieceComponent;

  @ViewChild(CalcCommonComponent)
  calc: CalcCommonComponent;
  limit: boolean;
  selectDate: Date;
  startDate: Date;
  wareRaws: WaresPalletrRaws[];
  vsdRaws: VSDRaw[]
  wareVSD: VSDRaw[]
  iconClicked: boolean;
  VSDictionary: { start: string;
                  finish: string;
                  value: number; }[]

  selectedVSDDates: string[] = [];
  JSON = JSON;

  saveDate = ''

  selectedYear: number;
  selectedMonth: number;
  unitList: {
    name: string;
    ratio: number;
    main: string;
  }[];
  wareRest: number;
  isInvalid = new FormControl({'invalidDate': false }, [Validators.required]);
  isManualInput = true;
  clearClicked: boolean;
  errorMes = ''
  nowDate: Date;
  isToggled = false;
  findFieldIsHidden = false;
  wareQuantity: number = 0;
  selectedQuantity: string = "0"
  protected readonly Number = Number;
  private isWeigthWare: boolean;
  // Переменные для отладки !!!
  isProcessing: boolean = false
  scanCountFunc: number = 0
  onCsanCount: number = 0
  isAddWareProcessing: boolean = false
  addWareCount: number = 0

  constructor(
    private dialog: MatDialog,
    public store: StoreReceiptService,
    public apiServices: ApiReceiptService,
    private route: ActivatedRoute,
    private sms: SystemMessageService,
    private _rest: RestService,
    public commonServices: CommonReceiptService,
    public calculatorServices: CalculatorReceiptService,
    private commonApi: CommonApiService,
    private barcodeService: BarcodeService,
    public dateInputFormattingService: DateInputFormattingService
  ) { }

  ngOnInit() {
    this.iconClicked = false;
    const now = new Date();
    this.nowDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    this.clearClicked = false;
    this.commonServices.redirectIfNoValue(
      this.store.selectedWare,
      "main-receipt-wares",
      this.route
    );
    this.wareVSD = this.store.selectedWare.vsd;
    this.wareRaws = this.getWareRaws();
    this.vsdRaws = this.getVSDRaws();
    this.selectDate = this.calculatorServices.maxSelectDate(this.wareRaws);
    this.startDate = !!this.selectDate ? this.selectDate : new Date();

    if (this.selectDate) {
      this.selectedMonth = this.selectDate.getMonth() + 1;
      this.selectedYear = this.selectDate.getFullYear();
    }
    this.createVSDDictionary()
    this.setUnitList();
    this.setWareRest();
    this.commonServices.checkAgregated(this.store.selectedWare.isAgregated);
    this.store.selectedWare.receipt
    this.selectedQuantity = this.store.selectedWare.receipt.toString()
  }

  setUnitList() {
    this.apiServices
      .getWareUnitList(this.store.wareInfo.data.code)
      .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)))
      .subscribe(
        (res) => {
          this.unitList = res.data;
        },
        (err) => this.flowError(err)
      );
  }

  public canShowCalc(): boolean {
    if (this.store.dateOfWare) {
      return !this.store.dateOfWare.disallow;
    }
    return Boolean(this.selectDate);
  }

  show() {
    this.calc.showModal(
      Object.assign({}, this.store.wareInfo.data, { unitList: this.unitList }), Number(this.selectedQuantity), true, false, false, true
    );
  }

  flowError(error) {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }

  /** Устанавливает дату которую будем отображать d input.
   * @param newDate дата в формате Date.
   */
  setDate(newDate: Date) {
    if (newDate) {
      this.selectDate = newDate;
    }
    this.startDate = this.selectDate;

    if (this.selectDate) {
      this.selectedMonth = this.selectDate.getMonth() + 1;
      this.selectedYear = this.selectDate.getFullYear();
    }
  }

  openCalendar(): void {
    // Сигнализируем что ввод даты осуществляем через календарь
    this.isManualInput = false;
  }

  dateEvent(event: MatDatepickerInputEvent<Date>) {
    if (!this.isManualInput) {
      const dateValue = event.value instanceof Date
        ? event.value
        : (event.value as any).toDate ? (event.value as any).toDate() : null;
      this.saveDate = dateValue.getDate() + '.' + (dateValue.getMonth() + 1) + '.' + dateValue.getFullYear()
      this.selectDate = dateValue;
      if (this.vsdRaws && this.vsdRaws.length > 0) {
        const minStart = new Date(
          this.vsdRaws.reduce((min, item) => item.dateOfProductionStart < min ? item.dateOfProductionStart : min, this.vsdRaws[0].dateOfProductionStart)
        );
        const maxFinish = new Date(
          this.vsdRaws.reduce((max, item) => item.dateOfProductionFinish > max ? item.dateOfProductionFinish : max, this.vsdRaws[0].dateOfProductionFinish)
        );
        if (this.selectDate < minStart || this.selectDate > maxFinish) {
          this.flowError("Дата не входит в диапазон ВСД")
          return
        }
      }
      this.checkDate();
    }
  }

  // Срабатывает при вводе
  onManualInput(event: Event) {
    this.isManualInput = true;
    const input = event.target as HTMLInputElement;
    this.saveDate = this.dateInputFormattingService.inputProcess(input, this.saveDate);
    input.value = this.saveDate;
  }

  // Завершение ввода (например, при потере фокуса)
  completeDate() {
    const parts = this.saveDate.split('.').filter(p => p !== '');

    let day: number | null = null;
    let month: number | null = null;
    let year: number | null = null;

    if (parts.length === 1) {
      day = parseInt(parts[0], 10);
    } else if (parts.length === 2) {
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
    } else if (parts.length >= 3) {
      day = parseInt(parts[0], 10);
      month = parseInt(parts[1], 10);
      let yearPart = parts[2];
      if (yearPart.length === 2) {
        year = 2000 + parseInt(yearPart, 10);
      } else {
        year = parseInt(yearPart, 10);
      }
    }

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const currentDay = now.getDate();

    if (year === 2001 || !year) {
      year = currentYear;
    }
    if (!month) {
      month = currentMonth + 1;
    }
    if (!day) {
      day = currentDay
    }

    if (
      day == null || isNaN(day) ||
      month == null || isNaN(month) ||
      year == null || isNaN(year)
    ) {
      this.markAsInvalid('Некорректный формат даты');
      return;
    }

    if (month < 1 || month > 12) {
      this.markAsInvalid('Месяц должен быть от 1 до 12');
      return;
    }

    const maxDayInMonth = new Date(year, month, 0).getDate();
    if (day < 1 || day > maxDayInMonth) {
      this.markAsInvalid(`День должен быть от 1 до ${maxDayInMonth}`);
      return;
    }

    const candidateDate = new Date(year, month - 1, day);

    if (candidateDate > now) {
      this.markAsInvalid('Дата не может быть позже сегодняшней');
      return;
    }

    this.selectDate = candidateDate;
    this.isInvalid.setErrors(null);
    this.errorMes = '';

    const formattedDate = `${day.toString().padStart(2, '0')}.${month.toString().padStart(2, '0')}.${year}`;
    this.saveDate = formattedDate;

  }

  private markAsInvalid(message: string): void {
    this.isInvalid.setErrors({ invalidDate: true });
    this.errorMes = message;
  }

  clearDate(event: Event) {
    this.clearClicked = !this.clearClicked;
    this.selectDate = null;
    this.saveDate = '';
    this.store.dateOfWare = null
    this.isInvalid.setValue('')
    this.isInvalid.setErrors(null);
    event.stopPropagation();
  }

  selectTextMassage() {
    if (this.store.dateOfWare.disallow) {
      this.sms.systemErrorMessage = "ПРИЁМ НЕВОЗМОЖЕН";
    } else if (this.store.dateOfWare.limit) {
      this.sms.systemWarningMessage = "Остаточный срок годности меньше 60%";
    } else {
      this.sms.systemSuccessMessage = "Остаточный срок годности больше 60%";
    }
  }

  checkDate() {
    if (!this.isInvalid.hasError('invalidDate')) {
      if (this.canShowCalc()) {
        const checkDateRequest = {
          userid: this._rest.auth.id,
          barcode: this.store.wareInfo.barcode,
          pallet: this.store.palletOfTask.barcode,
          dateOfProduction: this.selectDate,
        };

        this.rbs.setDownloadScreen();
        this.apiServices
          .checkDate(this.store.userTask.guid, checkDateRequest)
          .pipe(
            tap((res) => {
              if (res.error) this.store.dateOfWare = null;
            }),
            filter((res) => this.commonServices.isReturnGeneralError(res)),
            tap((res) => {
              this.store.dateOfWare = res;
              this.selectTextMassage();
            })
          )
          .subscribe(
            () => {
              if (!this.store.dateOfWare.disallow) {
                this.show();
              }
              this.rbs.finalScreen();
            },
            (err) => this.flowError(err)
          );
      } else {
        this.flowError("Некорректный формат даты")
      }
    } else {
      this.flowError("Некорректный формат даты")
    }
  }

  viewRest() {
    if (this.store.dateOfWare.disallow) {
      return "0";
    } else if (this.store.dateOfWare.limit) {
      return "меньше 60";
    } else {
      return "больше 60";
    }
  }

  textStyleForRest(): string {
    if (this.store.dateOfWare.disallow) {
      return "text-danger";
    } else if (this.store.dateOfWare.limit) {
      return "text-warning";
    } else {
      return "text-success";
    }
  }

  getWareRaws(): WaresPalletrRaws[] {
    const res = [].concat(...this.store.selectedWare.pallets.map(item => item.raws))
    return res
  }

  getVSDRaws(): VSDRaw[] {
    // Создаем объект для группировки по dateOfProductionStart
    const groupedVSDRaws: { [key: string]: VSDRaw } = {};

    this.wareVSD.forEach(item => {
      const key = item.dateOfProductionStart;

      if (!groupedVSDRaws[key]) {
        // Если это первая запись с таким dateOfProductionStart, создаем новую запись
        groupedVSDRaws[key] = {
          ...item,
          receipt: this.wareRaws
            .filter(wareRaw => wareRaw.dateOfProduction === item.dateOfProductionStart)
            .reduce((count, ware) => count + ware.receipt, 0)
        };
      } else {
        // Если запись уже существует, обновляем dateOfProductionFinish на самую большую
        const existingDate = new Date(groupedVSDRaws[key].dateOfProductionFinish);
        const newDate = new Date(item.dateOfProductionFinish);

        if (newDate > existingDate) {
          groupedVSDRaws[key].dateOfProductionFinish = item.dateOfProductionFinish;
        }

        // Также суммируем receipt
        groupedVSDRaws[key].receipt += this.wareRaws
          .filter(wareRaw => wareRaw.dateOfProduction === item.dateOfProductionStart)
          .reduce((count, ware) => count + ware.receipt, 0);
        groupedVSDRaws[key].quantity = 0
        this.store.selectedWare.vsd.forEach((vsd) => {
          if (vsd.dateOfProductionStart === item.dateOfProductionStart) {
            groupedVSDRaws[key].quantity += vsd.quantity;
          }
        })
      }
    });

    // Преобразуем объект обратно в массив
    return Object.values(groupedVSDRaws);
  }


  changeOnCalc(event: { value: string }) {
    if (this.isWeigthWare) {
      this.wareQuantity = (Number(this.wareQuantity) + Number(event.value))
      this.selectedQuantity = (Number(this.selectedQuantity) + Number(event.value)).toString()
    } else {
      this.wareQuantity = Number(event.value) - this.store.selectedWare.receipt
      this.selectedQuantity = Number(event.value).toString()
    }
    let workDate = this.formatDateString(this.selectDate.toString());
    const entry = this.VSDictionary.find(
      v => workDate >= v.start && workDate <= v.finish
    );
    if (entry) {
      entry.value = Number(event.value);
    }
    const pallet = this.store.viewBarcode();
  }

  completeReceiptWare() {
    if (this.isAddWareProcessing) return;
    this.addWareCount += 1
    this.isAddWareProcessing = true;
    const pallet = this.store.viewBarcode();
    let dates: string[] = []
    let sdate: Date = this.selectDate
    this.vsdRaws.forEach((vsd) => {
      if (vsd.quantity < this.getValueByDate(this.formatDateString(this.selectedVSDDates.toString())) &&
        this.selectedVSDDates.includes(vsd.dateOfProductionStart)) {
        dates = this.selectedVSDDates
      }
    })
    const selectedDateStr = this.selectedVSDDates && this.selectedVSDDates.toString();

    if (this.vsdRaws && selectedDateStr) {
      const foundRaw = this.vsdRaws.find(v => v.dateOfProductionStart === selectedDateStr);

      if (foundRaw && foundRaw.quantity !== undefined) {
        const value = this.getValueByDate(this.formatDateString(selectedDateStr));
        if (value < foundRaw.quantity) {
          dates = this.selectedVSDDates;
        }
      }
    }

    const addingWare: IHttpAddWare = {
      userid: this._rest.auth.id,
      barcode: this.store.selectedWare.ware,
      pallet: pallet,
      dateOfProduction: sdate,
      quantity: this.wareQuantity,
      vsdDivergenceDates: dates
    };
    this.rbs.setDownloadScreen()
    this.apiServices
      .addWareOfTask(this.store.userTask.guid, addingWare)
      .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)),
        tap(
          (res: IHttpGetWaresOfTask) =>
            (this.store.waresOfConfirmationOrder = res.wares)
        ),
        tap(
          () => this.store.selectedWare = this.findWareInWaresOfConfirmationOrder()),
        finalize(() => {
          this.rbs.finalScreen();
          setTimeout(() => this.isAddWareProcessing = false, 500)
        })
      )
      .subscribe(
        () => {
          this.store.dateOfWare = null;
          if (!this.store.wareInfo.data.isMercury) {
            this.resetSelectedWareInfo(
              this.store.selectedWare.receipt + addingWare.quantity,
              this.store.selectedWare.quantity
            )
          }
          this.commonServices.redirect("main-receipt-wares", this.route);
        },
        (err) => this.flowError(err)
      );
  }

  redirectBack() {
    this.resetSelectedWareInfo(this.store.selectedWare.receipt, this.store.selectedWare.quantity)
    this.commonServices.redirect("main-receipt-wares", this.route);
    this.store.dateOfWare = null;
  }

  private resetSelectedWareInfo(fact, plan) {
    if (fact < plan) {
      return
    }
    this.store.wareInfo = null;
    this.store.selectedWare = null;
  }

  private setWareRest(): void {
    if (!this.store.wareInfo || !this.store.wareInfo.data) {
      return;
    }

    this.commonApi.getWaresRest(this.store.wareInfo.data.code)
      .pipe(
        filter(res => res.error === false),
        filter(res => res.data.length > 0),
        map(res => res.data[0])
      )
      .subscribe(wareRestData => this.wareRest = wareRestData.restAmount)
  }

  toggleChanged(event: any) {
    this.isToggled = event.checked;
  }

  onScan(value) {
    this.onCsanCount += 1
    this.scan({ value });
  }

  scan(scanned: { value: string }) {
    if (this.isProcessing) return;

    this.isProcessing = true;
    this.scanCountFunc += 1
    this.checkBarcode(scanned.value)
      .pipe(finalize(() => setTimeout(() => this.isProcessing = false, 500)))
      .subscribe(data => {
      if (data.weightbarcode && data.quantity === 0) {
        this.sms.systemErrorMessage = "Вес не установлен. Воспользуйтесь калькулятором."
      }
      this.isWeigthWare = true
      const weightOfWare = { value: data.quantity.toString() };
      this.changeOnCalc(weightOfWare);
    });

  }

  checkBarcode(barcode: string) {
    return this.barcodeService.identifyBarcode(barcode).pipe(
      tap(res => this.commonServices.isReturnGeneralError(res)),
      map((res) => {
        return res.data;
      }),
      catchError(err => {
        this.flowError(err);
        return throwError(() => err); // Переброс ошибки
      })
    );
  }

  findWareInWaresOfConfirmationOrder() {
    return this.store.waresOfConfirmationOrder.map((item) => item)
      .filter(item => item.guid === this.store.getSelectGUID)[0]
      .wares.find((item) => item.ware === this.store.wareInfo.data.code);
  }

  makeValue(event: { value: string }) {
    this.isWeigthWare = false;
    this.changeOnCalc(event)
  }

  createVSDDictionary() {
    let index = 0
    this.VSDictionary = this.vsdRaws.map(v => {
      const startDate = this.formatDateString(v.dateOfProductionStart);
      let value = 0
      // Проверяем, является ли finishDate невалидной (null, undefined или 0001-01-01)
      let finishDate;
      if (this.store.selectedWare.pallets.length > 0) {
        this.store.selectedWare.pallets[index].raws.forEach((raw) => {
            if (raw.dateOfProduction === v.dateOfProductionStart) {
              value += raw.receipt
            }
          }
        )
        index += 1
      }

      if (!v.dateOfProductionFinish ||
        v.dateOfProductionFinish === '0001-01-01T00:00:00' ||
        v.dateOfProductionFinish.includes('0001-01-01') ||
        v.dateOfProductionFinish === ('0001-01-01T23:59:59')) {
        // Берем startDate и устанавливаем время 23:59
        const date = new Date(v.dateOfProductionStart);
        date.setHours(23, 59, 0, 0);
        finishDate = this.formatDateString(date.toISOString());
      } else {
        finishDate = this.formatDateString(v.dateOfProductionFinish);
      }

      return {
        start: startDate,
        finish: finishDate,
        value: value
      };
    });
  }

  getValueByDate(dateString) {
    const date = this.formatDateString(dateString);
    if (this.selectDate) {
      const date = new Date(this.formatDateString(this.selectDate.toString()));
    }
    const entry = this.VSDictionary.find(
      v => date >= v.start && date <= v.finish
    );
    return entry ? entry.value : null;
  }

  formatDateString(dateString: string): string {
    const date = new Date(dateString);

    const year = date.getUTCFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    const seconds = String(date.getUTCSeconds()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  }

  isDateSelected(date: string): boolean {
    return this.selectedVSDDates.includes(date);
  }

  toggleDateSelection(date: string): void {
    const index = this.selectedVSDDates.indexOf(date);
    if (index === -1) {
      this.selectedVSDDates.push(date); // Добавляем дату
    } else {
      this.selectedVSDDates.splice(index, 1); // Удаляем дату
    }
  }
}
