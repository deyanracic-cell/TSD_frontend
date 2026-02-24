import { ViewEncapsulation } from "@angular/core";
import { Component, OnInit, ViewChild } from "@angular/core";
import { MatDatepickerInputEvent, MatDialog } from "@angular/material";
import { ActivatedRoute } from "@angular/router";
import { IHttpWares } from "app/modules/moving-warehouse-workshop/models/wares";
import { CalcCommonComponent } from "app/modules/shared/components/calculator/calc-common/calc-common.component";
import { CalculatorForPieceComponent } from "app/modules/shared/components/calculator/modal/for-piece/calculator.component";
import { RequestBlockScreenComponent } from "app/modules/shared/components/request-block-screen/request-block-screen.component";
import { BarcodeService } from "app/modules/shared/services/barcode.service";

import { RestService } from "app/modules/shared/services/rest.service";
import { SystemMessageService } from "app/modules/shared/services/system-message.service";
import { of } from "rxjs";
import {catchError, concatMap, filter, finalize, last, map, switchMap, tap} from "rxjs/operators";
import {
  IHttpAddWare, IHttpCheckDateResponse,
  IHttpGetWaresOfTask,
  IHttpStamp, IWaresOfConfirmationOrder,
  ValuesOfWareDataForSending, VSDRaw,
  WaresPalletrRaws,
} from "../../models/receipt";
import { ApiReceiptService } from "../../services/api-receipt.service";
import { CalculatorReceiptService } from "../../services/calculator.sevice";
import { CommonReceiptService } from "../../services/common.service";
import { StoreReceiptService } from "../../store/store-receipt.service";
import { TransitionModalComponent } from "../common/complete-modal/transition-modal.component";
import { MainReceiptWaresComponent } from "../main-receipt-wares/main-receipt-wares.component";
import {Subject} from "rxjs/Subject";
import {FormControl, Validators} from "@angular/forms";
import {CalculatorForWeightComponent} from "../../../shared/components/calculator/modal/for-weight/calculator.component";
import {DateInputFormattingService} from "../../services/date-input-formatting.service";
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE
} from '@angular/material/core';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import * as moment from 'moment';

export const RUSSIAN_MOMENT_DATE_FORMATS = {
  parse: {
    dateInput: 'DD.MM.YYYY',
  },
  display: {
    dateInput: 'DD.MM.YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY',
  },
};


@Component({
  selector: "app-choice-order-confirmation",
  templateUrl: "./receipt-wares-alcohol-calculator.component.html",
  styleUrls: ["./receipt-wares-alcohol-calculator.component.scss"],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'ru-RU' },
    {
      provide: DateAdapter,
      useClass: MomentDateAdapter,
      deps: [MAT_DATE_LOCALE]
    },
    { provide: MAT_DATE_FORMATS, useValue: RUSSIAN_MOMENT_DATE_FORMATS }
  ],

  encapsulation: ViewEncapsulation.None,
})
export class ReceiptWaresAlcoholCalculatorComponent implements OnInit {
  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  @ViewChild(CalculatorForWeightComponent)
  weightCalc: CalculatorForWeightComponent;

  @ViewChild(CalculatorForPieceComponent)
  pieceCalc: CalculatorForPieceComponent;

  @ViewChild(CalcCommonComponent)
  calc: CalcCommonComponent;

  @ViewChild(MainReceiptWaresComponent)
  main: MainReceiptWaresComponent;
  selectDate: Date;
  wareTrust: boolean;
  selectedStamps: IHttpStamp[] = [];
  lastSelectedStamps: IHttpStamp[] = [];
  wareScanned = false;
  wareRaws: WaresPalletrRaws[];
  controlMarks: string[] | string = "";
  findFieldIsHidden = false;
  startedAddingWare = false;
  /** Состояние для отправки при доверительном приеме маркированного товара */
  valuesOfWaresForSending: ValuesOfWareDataForSending = {
    quantityMarks: null,
    quantity: null,
  };
  countMarks = 0;
  saveBufferMarks: string[];
  quantity: number;
  saveUnitNameWare: string;
  receiptWareFromAll = 0
  unitList: {
    name: string;
    ratio: number;
    main: string;
  }[];
  wareQuantity: number;
  scanCount = 0;
  invalidDate: Date = new Date("0001-01-01T00:00:00")
  showConfirmationDialog = false;
  wareTotalVolume: number;
  isWeightBeer = false;
  private confirmationResponse = new Subject<boolean>();
  isMarkedWare = false;

  dateCalendar = '';
  saveDate = '';
  isInvalid = new FormControl({'invalidDate': false }, [Validators.required]);
  isManualInput = true
  errorMes = ''
  clearClicked: boolean
  notCheck: boolean = false;
  vsdRaws: VSDRaw[]
  wareVSD: VSDRaw[]
  VSDictionary: { start: string;
    finish: string;
    value: number; }[]

  selectedVSDDates: string[] = [];
  JSON = JSON;
  isProcessing: boolean = false;
  private isFinalReceipt: boolean;
  fullReceipt: boolean = false
  // Переменные для отладки !!!
  onCsanCount: number = 0
  scanCountFunc: number = 0
  addWareCount: number = 0
  isAddWareProcessing: boolean = false
  isChangeOnCalcProcessing: boolean = false
  changeOnCalcCount: number = 0
  private lastScannedValue: any | null = null;
  private lastScanTime: number = 0;
  private readonly DEBOUNCE_MS = 1000;

  constructor(
    private dialog: MatDialog,
    public store: StoreReceiptService,
    public apiServices: ApiReceiptService,
    private route: ActivatedRoute,
    private sms: SystemMessageService,
    private _rest: RestService,
    private barcodeService: BarcodeService,
    public commonServices: CommonReceiptService,
    public calculatorServices: CalculatorReceiptService,
    public dateInputFormattingService: DateInputFormattingService
  ) {}

  ngOnInit() {
    this.commonServices.redirectIfNoValue(
      this.store.selectedWare,
      "main-receipt-wares",
      this.route
    );
    this.clearClicked = false;
    this.showsScannedQuantity(this.store.waresOfConfirmationOrder)
    this.updateLocalDateAndRow();
    this.selectDate = this.calculatorServices.maxSelectDate(this.wareRaws);
    this.setAlcoholTrustWare();
    this.wareVSD = this.store.selectedWare.vsd;
    this.vsdRaws = this.getVSDRaws();
    this.wareTrust = false;
    this.saveBufferMarks = [];
    this.setUnitList();
    this.checkAllowDate();
    this.createVSDDictionary()
    this.checkWeigthBeer();
    this.checkMarkedWare();
    this.commonServices.checkAgregated(this.store.selectedWare.isAgregated);
  }

  checkMarkedWare() {
    if (this.store.wareInfo.data.markedProductionType.name != "Не маркируемый товар") {
      this.isMarkedWare = true;
    }
  }

  showsScannedQuantity (data: IWaresOfConfirmationOrder[]) {
    for (const document of data.filter(wares => wares.guid !== this.store.getSelectGUID)) {
      const selectedWareId = this.store.selectedWare.ware;
      const foundWare = document.wares.find(date => date.ware === selectedWareId);
      if (foundWare) {
        this.receiptWareFromAll += foundWare.receipt || 0;
      }
    }
  }

  dateEvent(event: MatDatepickerInputEvent<Date>) {
    if (!this.isManualInput) {
      const dateValue = event.value instanceof Date
        ? event.value
        : (event.value as any).toDate ? (event.value as any).toDate() : null;
      this.saveDate = dateValue.getDate() + '.' + (dateValue.getMonth() + 1) + '.' + dateValue.getFullYear()
      this.selectDate = dateValue;
      this.checkSelectDate(this.selectDate);
    }
  }

  openCalendar(): void {
    // Сигнализируем что ввод даты осуществляем через календарь
    this.isManualInput = false;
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

    this.checkSelectDate(this.selectDate);
  }

  private markAsInvalid(message: string): void {
    this.isInvalid.setErrors({ invalidDate: true });
    this.errorMes = message;
  }

  clearDate(event: Event) {
    this.clearClicked = !this.clearClicked;
    this.selectDate = null;
    this.saveDate = '';
    this.dateCalendar = '';
    this.isInvalid.setValue('')
    this.isInvalid.setErrors(null);
    event.stopPropagation();
  }

  checkSelectDate(date: Date) {
    const allowMarksDate = new Date(this.store.selectedWare.allowMarksDate)
    const checkDocsDate = new Date(this.store.selectedWare.checkDocsDate)
    if (date < allowMarksDate && date.getTime() !== this.invalidDate.getTime() && this.isMarkedWare) {
      this.sms.systemErrorMessage = "Перейдите к следующему товару."
    }
    if (date > allowMarksDate && date.getTime() !== this.invalidDate.getTime() && this.isMarkedWare) {
      this.sms.systemSuccessMessage = "Необходимо обязательно просканировать марку"
    }
  }

  checkAllowDate() {
    const allowMarksDate = new Date(this.store.selectedWare.allowMarksDate)
    if (allowMarksDate.getTime() !== this.invalidDate.getTime() && this.isMarkedWare) {
      this.sms.systemSuccessMessage = "Проверьте наличие маркировки."
    }
  }

  flowError(error) {
    if (this.store.wareInfo.data.markedWare && this.startedAddingWare) {
      this.wareTrust = false;
    }
    this.rbs.finalScreen();
    this.sms.systemErrorMessage = String(error.mes || error);
  }

  findWareInWaresOfConfirmationOrder() {
    return this.store.waresOfConfirmationOrder.map((item) => item)
      .filter(item => item.guid === this.store.getSelectGUID)[0]
      .wares.find((item) => item.ware === this.store.wareInfo.data.code);
  }

  setAlcoholTrustWare() {
    this.wareTrust = this.store.selectedWare.trustType === "TRUSTWARES";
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

  countWareInCompoundWare() {
    if (this.store.wareInfo.data.compoundAlcohol) {
      let count = 0;
      this.store.wareInfo.data.compound.map((previousWare) => {
        count += previousWare.count;
      });
      return count;
    }
    return 0;
  }

  addSelectedStampsForMarks() {
    this.selectedStamps.map((ware) => {
      if (ware.barcodetype === "MARK_2018") {
        this.lastSelectedStamps = this.selectedStamps;
      }
    });
  }

  clearStampsAndChangeWareSelect() {
    if (!this.controlMarks) {
      this.wareScanned = true;
    }
    this.selectedStamps = [];
  }

  updateLocalDateAndRow() {
    this.wareRaws = this.getRows();
    this.selectDate = this.calculatorServices.maxSelectDate(this.wareRaws);
    if (this.store.selectedWare.receipt > 0) {
      this.quantity = this.store.selectedWare.receiptUser;
    }
  }

  addWare(
    value: number,
    trust: boolean,
    alcoholMarks: IHttpStamp[],
    markQuantity?: number
  ) {
    this.rbs.setDownloadScreen()
    if (this.isAddWareProcessing) return;
    this.addWareCount += 1
    let quantityMarks = this.fillQuantityMark()
    if (this.isMarkedWare) {
      quantityMarks = 0
    }
    this.isAddWareProcessing = true;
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
    dates = this.selectedVSDDates;
    this.startedAddingWare = true; // !
    const addingWare: IHttpAddWare = {
      userid: this._rest.auth.id,
      barcode: this.store.wareInfo.barcode,
      pallet: this.store.viewBarcode(),
      quantity: Number(value),
      quantityMarks: quantityMarks,
      alcoMarks: alcoholMarks.map((item) => String(item.barcode)),
      controlMark: this.controlMarks,
      trust: trust,
      enteredQuantity: Number(this.wareQuantity),
      dateOfProduction: sdate,
      vsdDivergenceDates: dates
    };
    return this.apiServices
      .addWareOfTask(this.store.userTask.guid, addingWare)
      .pipe(
        filter((res) => {
          if (res === null || res.error) {
            if (res.errorCode === 300) {
              this.notCheck = true;
              this.flowError(res.mes);
              this.delMarkInBuffer(addingWare.controlMark, res);
              this.opendialog();
            }
            this.clearStampsAndChangeWareSelect();
            this.commonServices.isReturnGeneralError(res)
            return false;
          }
          return true;
        }),
        tap(
          (res: IHttpGetWaresOfTask) =>
            (this.store.waresOfConfirmationOrder = res.wares)
        ),
        tap(
          () => this.store.selectedWare = this.findWareInWaresOfConfirmationOrder()),
        tap(() => this.addSelectedStampsForMarks()),
        tap(() => this.clearStampsAndChangeWareSelect()),
        tap(() => this.updateLocalDateAndRow()),
        tap(() => {
          this.countMarks = 0;
          this.wareTrust = false;
          this.sms.systemSuccessMessage = "Товар добавлен";
          if (this.store.selectedWare.receipt === this.store.selectedWare.quantity) {
            this.redirectBack()
          }
        }),
        tap(() => this.rbs.finalScreen()),
        finalize(() => setTimeout(() => this.isAddWareProcessing = false, 500))
      );
  }

  errorClearBuffer() {
    this.selectedStamps = [];
    this.saveBufferMarks = [];
    this.countMarks = this.selectedStamps.length;
  }

  delMarkInBuffer(scannedCode, error) {
    if ((error.mes || error.message || error.error)) {
      if (this.store.wareInfo.data.markedProductionType.name === "Не маркируемый товар" || !this.isWeightWare()) {
        this.saveBufferMarks = this.saveBufferMarks.filter(
          (item) => item !== scannedCode
        );
      }
      if (this.countMarks > 0) {
        this.countMarks -= 1;
      }
    }
  }

  addOrPushWare() {
    const countCompoundWare = this.countWareInCompoundWare();
    if (
      (countCompoundWare > 0 &&
        this.selectedStamps.length === countCompoundWare) ||
      (countCompoundWare === 0 && this.selectedStamps.length === 1)
    ) {
      return this.addWare(1, false, this.selectedStamps);
    }
    return of({});
  }

  setWareAndUpdateLocalDate(res) {
    this.wareScanned = false;
    this.selectedStamps = [];
    this.store.wareInfo = res;
    this.store.selectedWare = this.findWareInWaresOfConfirmationOrder();
    this.updateLocalDateAndRow();
  }

  checkForDate() {
    if (!this.selectDate) {
      throw new Error("Необходимо выбрать дату");
    }
  }

  checkTotalQuantityAndEmpty() {
    if (
      this.store.selectedWare.checkType === "TOTALQUANTITY" ||
      this.store.selectedWare.checkType === ""
    ) {
      this.wareScanned = true;
    }
  }

  addWareScan() {
    this.checkTotalQuantityAndEmpty();
    if (this.wareTrust) {
      return this.addWare(1, this.wareTrust, []).pipe(
        tap(() => {
          this.checkTotalQuantityAndEmpty();
        })
      );
    } else {
      return this.addWare(1, false, []);
    }
  }

  redirectAfterSuccessfulExecution(res) {
    this.setWareAndUpdateLocalDate(res);
    this.rbs.finalScreen();
    this.commonServices.redirect("receipt-wares-calculator", this.route);
  }

  isWeightWare(): boolean {
    return this.store.wareInfo.data.weightbarcode;
  }

  skipAddingProduct() {
    /** Вернуть пустой поток или поток добавления товара  */
    if (this.isWeightWare()) {
      return of([]);
    } else {
      return this.addOrPushWare();
    }
  }

  addStamp(res) {
    /** Добавить марку */
    if (
      this.selectedStamps.filter((item) => item.barcode === res.barcode)
        .length === 0
    ) {
      this.selectedStamps.push(res);
    }
  }

  selectWareOrAlcoholOrMarks(res) {
    /** Основной метод по сканированию марок или товаров */
    if (res.barcodetype === "WARES") {
      this.setWareAndUpdateLocalDate(res);
    } else if (res.barcodetype === "MARK_2018") {
      this.checkForDate();
      this.addStamp(res);
      this.countScannedMarks(res);
      return this.skipAddingProduct();
    } else if (res.barcodetype === "CONTROLMARK") {
      this.checkForDate();
      this.controlMarks = res.barcode;
      if (this.isWeightWare()) {
        this.addStamp(res);
        this.countScannedMarks(res);
      } else {
        if (
          this.store.wareInfo.data.markedWareDisable &&
          this.store.wareInfo.data.markedWare
        ) {
          this.show();
        } else {
          return this.addWareScan();
        }
      }
    }
    return of([]);
  }

  countScannedMarks(res) {
    /** Метод подсчитывания марок при сканирование товара */
    if (this.saveBufferMarks.indexOf(res.barcode) === -1) {
      this.saveBufferMarks.push(res.barcode);
    } else {
      throw new Error("Вы уже вводили эту марку");
    }
    if (this.isWeightWare()) {
      this.countMarks = this.selectedStamps.length;
    } else {
      this.countMarks += 1;
    }
  }

  isWareExist(res) {
    if (res.barcodetype === "WARES")
      return this.commonServices.isWareExist(res);
    return true;
  }

  isWareOrStampOrControlMark(res: IHttpWares) {
    if (
      res.barcodetype === "WARES" ||
      res.barcodetype === "MARK_2018" ||
      res.barcodetype === "CONTROLMARK"
    ) {
      return true;
    }
    this.rbs.finalScreen();
    throw new Error("Отсканирован неверный тип штрихкода");
  }

  transferIfRegularCommodity(res) {
    if (
      res.data.alcohol ||
      res.data.markedWare ||
      res.barcodetype !== "WARES"
    ) {
      return true;
    }
    this.redirectAfterSuccessfulExecution(res);
  }

  completedReceiptWare() {
    this.resetSelectedWareInfo(this.store.selectedWare.receipt, this.store.selectedWare.quantity)
      if (this.store.selectedWare.receipt >= this.store.selectedWare.quantity && this.isMarkedWare && this.store.selectedWare.isAgregated) {
        this.sms.systemSuccessMessage = "Товар принят в полном объеме"
        this.commonServices.redirect("main-receipt-wares", this.route);
      }
  }

  scan(scanned: { value: string }) {
    if (this.isProcessing) return;
    this.rbs.setDownloadScreen();
    this.sms.systemSuccessMessage = "Идет обработка запроса. Подождите."

    this.isProcessing = true;
    this.scanCountFunc += 1
    return this.barcodeService
      .identifyBarcode(scanned.value)
      .pipe(
        tap((res) => this.commonServices.isReturnGeneralError(res)),
        tap((res) => this.delMarkInBuffer(scanned.value, res)),
        filter((res) => this.isWareOrStampOrControlMark(res)),
        filter((res) => this.isWareExist(res)),
        filter((res) => this.transferIfRegularCommodity(res)),
        switchMap((res) => this.selectWareOrAlcoholOrMarks(res)),
        finalize(() => setTimeout(() => this.isProcessing = false, 500)),
        finalize(() => setTimeout(() => this.rbs.finalScreen(), 500)),
      )
      .subscribe(
        () => {
          this.rbs.finalScreen();
          this.scanCount += 1;
          if (this.isWeightWare() && this.isMarkedWare) {
            this.addWareWithStamps()
          }
           if (this.store.selectedWare.checkType === "TOTALQUANTITY") {
             this.sms.systemSuccessMessage = "Отсканировано достаточное количество марок"
           }
          this.completedReceiptWare()
        },
        (err) => {
          this.delMarkInBuffer(scanned.value, err);
          this.flowError(err);
        }
      );
  }

  onScan(value): void {
    const now = Date.now();

    if (value === this.lastScannedValue && (now - this.lastScanTime) < this.DEBOUNCE_MS) {
      return;
    }

    if ((now - this.lastScanTime) < this.DEBOUNCE_MS) {
      return;
    }

    if (this.isProcessing) {
      return;
    }

    this.lastScannedValue = value;
    this.lastScanTime = now;

    this.onCsanCount += 1;

    this.scan({ value });
  }

  redirectBack() {
    this.commonServices.redirect("main-receipt-wares", this.route);
  }

  addWeightNotTrustWare(value) {
    /** Метод добавления весового не доверительного товара*/
    this.valuesOfWaresForSending.quantityMarks = this.countMarks;
    return this.addWare(value, false, []).pipe(
      filter((res) => this.textError(res))
    );
  }

  textError(res) {
    /** Метод заменяющий системный текст ошибок на более осмысленный*/
    if (res.error) {
      if (res.mes.indexOf("dateOfProduction") !== -1) {
        throw new Error("Введите дату изготовления");
      } else if (res.mes.indexOf("controlMark") !== -1) {
        throw new Error("Отсканируйте марку");
      } else {
        throw new Error(res.mes);
      }
    }
    return true;
  }

  addTrustWare(value) {
    /** Метод добавления весового доверительного товара*/
    return this.checkDate(value).pipe(
      filter((res) => this.textError(res)),
      switchMap(() =>
        this.addWare(
          value,
          this.wareTrust,
          this.store.wareInfo.data.alcohol ? this.lastSelectedStamps : []
        )
      )
    );
  }

  addWeightWare(value) {
    /** Выбор способа добавления товара */
    if (this.wareTrust) {
      return this.addTrustWare(value);
    } else {
      return this.addWeightNotTrustWare(value);
    }
  }

  changeOnCalc(event: any) {
    /** Обработка результата калькулятора */
    this.rbs.setDownloadScreen();
    if (this.isChangeOnCalcProcessing) return;
    this.isChangeOnCalcProcessing = true
    this.changeOnCalcCount += 1
    if (this.wareTrust && this.isWeightWare() && !this.valuesOfWaresForSending.quantityMarks) {
      this.valuesOfWaresForSending.quantityMarks = Number(event);
      if (!this.isMarkedWare) {
        this.show();
        return;
      }
    }
    this.addWeightWare(event)
      .pipe(
        finalize(() => setTimeout(() => this.isChangeOnCalcProcessing = false, 500))
      )
      .subscribe(
      () => {
        this.valuesOfWaresForSending.quantityMarks = null;
        this.wareTrust = false;
        let workDate = this.formatDateString(this.selectDate.toString());
        const entry = this.VSDictionary.find(
          v => workDate >= v.start && workDate <= v.finish
        );
        if (entry && !this.isFinalReceipt) {
          entry.value = this.getValueByDate(workDate) + Number(event);
          this.isFinalReceipt = false;
        }
        this.rbs.finalScreen();
      },
      (err) => {
        this.wareTrust = false;
        this.valuesOfWaresForSending.quantityMarks = null;
        this.wareScanned = true;
        this.errorClearBuffer();
        this.flowError(err);
        this.rbs.finalScreen();
      }
    );
  }

  fillQuantityMark() {
    if (this.isWeightWare()) {
      return this.valuesOfWaresForSending.quantityMarks;
    } else {
      return this.countMarks;
    }
  }

  checkDate(value: number) {
    /** Метод проверки корректности введенных данных доверительных товаров */
    if (this.isWeightBeer) {
      this.wareTrust = true;
    }
    let quantityMarks = this.fillQuantityMark()
    const enteredQuantity = null
    if (this.isMarkedWare) {
      quantityMarks = 0
    }
    if (this.isMarkedWare) {
      const enteredQuantity = this.wareQuantity
    }
    if (this.store.selectedWare.checkType !== "") {
      const checkDateRequest = {
        userid: this._rest.auth.id,
        barcode: this.store.wareInfo.barcode,
        pallet: this.store.palletOfTask.barcode,
        dateOfProduction: this.selectDate,
        quantity: value,
        quantityMarks: quantityMarks,
        alcoMarks: this.lastSelectedStamps.map((item) => String(item.barcode)),
        controlMark: this.controlMarks,
        trust: this.wareTrust,
        enteredQuantity: this.wareQuantity
      };
      return this.apiServices.checkDate(
        this.store.userTask.guid,
        checkDateRequest
      );
    }
    return of({});
  }

  show() {
    if (
      this.store.wareInfo.data.unit.name !== this.store.wareInfo.data.unit.main
    ) {
      this.store.wareInfo.data.unit.name = this.store.wareInfo.data.unit.main;
    }
    this.calc.showModal(
      Object.assign({}, this.store.wareInfo.data, { unitList: this.unitList })
    );
  }

  showCalTrustWeight() {
    const wareInfo = this.store.wareInfo.data;
    wareInfo.unit.name = "шт";
    this.calc.showModal({
      name: "Марки для" + this.store.wareInfo.data.name,
      weightbarcode: false,
      unit: {
        name: wareInfo.unit.name,
        ratio: this.store.wareInfo.data.unit.ratio,
      },
    });
  }

  addWaresAndSetSelectedWareAndCleanDate(res) {
    this.wareRaws = [];
    this.store.waresOfConfirmationOrder = res.wares;
    this.store.selectedWare = this.findWareInWaresOfConfirmationOrder();
    this.rbs.finalScreen();
  }

  startDialogDeleteWares() {
    return this.dialog.open(TransitionModalComponent, {
      data: {
        message: "Очистить значения принятых товаров?",
        cancel: "Нет",
        submit: "Очистить",
      },
    });
  }

  removeWare() {
    this.startDialogDeleteWares()
      .afterClosed()
      .pipe(
        filter(res => !!res),
        tap(() => this.rbs.setDownloadScreen()),
        switchMap(() =>
          this.apiServices.deleteWare(this.store.userTask.guid, {
            userid: this._rest.auth.id,
            barcode: this.store.selectedWare.ware,
          })
        ),
        filter((res) => this.commonServices.isReturnGeneralError(res))
      )
      .subscribe(
        (res) => this.addWaresAndSetSelectedWareAndCleanDate(res),
        (res) => this.flowError(res)
      );
  }

  getRows() {
    if (this.store.selectedWare.pallets[0]) {
      return this.store.selectedWare.pallets[0].raws;
    } else {
      return [];
    }
  }

  setColor() {
    if (this.store.selectedWare.receipt === this.store.selectedWare.quantity) {
      return "#00bc8c";
    } else {
      return "#d18c0c";
    }
  }

  openWeightWareCalc() {
    this.controlMarks = Array.from(
      new Set(this.selectedStamps.map((item) => String(item.barcode)))
    );
    if (this.isMarkedWare) {
      if (this.store.wareInfo.data.quantity === 0){
        this.changeOnCalc("1")
      } else {
        this.changeOnCalc(this.store.wareInfo.data.quantity.toString())
      }
    } else {
      this.show()
    }
  }

  isStampsExistFilter() {
    /** Проверка на наличие марок */
    if (!this.selectedStamps.length && !this.controlMarks.length) {
      throw new Error("Марки не выбраны");
    }
    return true;
  }

  addWareWithStamps() {
    /** Метод добавления товара при необходимости ввести вес*/
    this.rbs.setDownloadScreen();
    return this.barcodeService
      .identifyBarcode(this.store.selectedWare.ware)
      .pipe(
        tap((res) => this.commonServices.isReturnGeneralError(res)),
        filter(() => this.isStampsExistFilter()),
        tap(() => this.openWeightWareCalc())
      )
      .subscribe(
        () => {
        },
        (err) => {
          this.selectedStamps = [];
          this.flowError(err);
        }
      );
  }

  checkTrustButton() {
    if (this.notCheck) {
      return true
    }
    if (
      (this.controlMarks.length || this.store.selectedWare.receiptMarks) ===
      0 ||
      this.store.selectedWare.receipt === this.store.selectedWare.quantity
    ) {
      return false;
    }
    if (this.isWeightWare()) {
      return this.store.selectedWare.checkType === "TOTALQUANTITY";
    } else return this.store.selectedWare.checkType === "TOTALQUANTITY";
  }

  sendTrust() {
    this.valuesOfWaresForSending.quantityMarks = null;
    if (this.isWeightWare()) {
      this.wareTrust = true;
      this.saveUnitNameWare = this.store.wareInfo.data.unit.name;
      this.showCalTrustWeight();
      return;
    } else {
      this.wareTrust = true;
      this.saveUnitNameWare = this.store.wareInfo.data.unit.name;
      this.show();
      return;
    }
  }

  openCalculator() {
    if (this.isWeightBeer || this.isWeightWare()) {
      this.weightCalc.showWindow('Введите вес', this.wareQuantity, true);
    } else {
      this.pieceCalc.showWindow('Введите количество', this.wareQuantity, true);
    }
  }

  handleCalculatorValue(event: any) {
    this.wareQuantity = event.value
    this.setColor()
  }

  closeConfirmationDialog(response: boolean) {
    this.showConfirmationDialog = false;
    this.confirmationResponse.next(response);
    this.confirmationResponse.complete();
  }

  checkWeigthBeer() {
    if (this.store.wareInfo.data.markedProductionType.code === "BEER" && this.store.wareInfo.data.weightbarcode) {
      this.isWeightBeer = true;
    }
  }

  choiceProductType() {
    if (this.notCheck) {
      this.redirectBack()
      return;
    }
    if (this.isProcessing) return;

    this.isProcessing = true;
    this.isFinalReceipt = true;

    try {
      this.rbs.setDownloadScreen()
      if (this.store.wareInfo.data.markedProductionType.name != "Не маркируемый товар") {
        if (this.isWeightBeer) {
          this.weightBeerCheck(this.scanCount);
        } else {
          this.wareTrust = true;
          this.saveUnitNameWare = this.store.wareInfo.data.unit.name;
          this.changeOnCalc(this.wareQuantity.toString());
        }
      } else {
        this.sendTrust();
      }
    } finally {
      setTimeout(() => this.isProcessing = false, 1000);
      this.rbs.finalScreen();
      if (this.store.selectedWare.quantity === this.store.selectedWare.receipt) {
        this.redirectBack()
      }

    }

  }


  weightBeerCheck(value: number) {
    return this.checkDate(value).pipe(
      filter((res) => this.textError(res)),
      map((res: IHttpCheckDateResponse) => {
        const totalVolume = res.totalVolume;
        this.wareTotalVolume = totalVolume;
        return { totalVolume, ...res };
      }),
      concatMap((res) => {
        if (res.totalVolume != this.wareQuantity) {
          if (this.wareQuantity > res.totalVolume && this.isWeightBeer) {
            this.showConfirmationDialog = true;
            return this.confirmationResponse.pipe(
              last(),
              map((confirmed) => {
                if (!confirmed) {
                  // Возвращаем пустой объект или объект с ошибкой
                  return { error: 'User declined', totalVolume: res.totalVolume, ...res };
                } else {
                  this.wareQuantity = res.totalVolume
                  return { totalVolume: res.totalVolume, ...res };
                }
              }),
              catchError((err) => {
                return of({ error: 'Error in confirmation response', totalVolume: res.totalVolume, ...res });
              })
            );
          } else if (this.wareQuantity < res.totalVolume) {
            this.sms.systemErrorMessage = "Объем просканированных марок не соответствует фактическому количеству, проверьте объем кег";
            return of({ totalVolume: res.totalVolume, ...res });
          }
        }
        return of(res);
      })
    ).subscribe({
      error: (err) => {
      }
    });
  }

  startDialogCancelTask() {
    return this.dialog.open(TransitionModalComponent, {
      data: {
        message: "Марка некорректна,дальнейшая приемка со 100% сканированием",
        cancel: "Нет",
        submit: "Да",
      },
    })
  }

  opendialog() {
    this.startDialogCancelTask().afterClosed().subscribe((res) => {
      if (res) {
        this.wareQuantity = this.scanCount
        this.fullReceipt = true
      } else {
        this.redirectBack()
      }
    })
  }

  private resetSelectedWareInfo(fact, plan) {
    if (fact < plan) {
      return
    }
    this.store.wareInfo = null;
    this.store.selectedWare = null;
  }

  createVSDDictionary() {
    let index = 0
    this.VSDictionary = this.vsdRaws.map(v => {
      const startDate = this.formatDateString(v.dateOfProductionStart);
      let value = 0
      // Проверяем, является ли finishDate невалидной (null, undefined или 0001-01-01)
      let finishDate;
      if (this.store.selectedWare.pallets.length > 0) {
        if (this.store.selectedWare.pallets[index]){
          this.store.selectedWare.pallets[index].raws.forEach((raw) => {
              if (raw.dateOfProduction === v.dateOfProductionStart) {
                value += raw.receipt
              }
            }
          )
        }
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

}

