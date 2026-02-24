import { Component, OnDestroy, OnInit } from '@angular/core';
import { BoxManagementStore } from '../../helpers/box-management-store';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';
import { Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { fromMobx } from 'app/helpers/from-mobx';
import {
  AlcoMark,
  BoxManagementBox,
  BoxManagementMessage,
  BoxManagementWare,
} from '../../helpers/box-management-models';
import { ComponentHandlers, ResponseHandle } from '../../../../helpers/handlers';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { FormControl, Validators } from '@angular/forms';
import { PrintPalletsLabelService } from '../../../shared/services/print-pallets-label.service';
import { PrintFormat, PrintLabel } from '../../../shared/helpers/print-label.enum';
import { MatDialog } from '@angular/material';
import { AlertComponent } from '../popup/alert/alert.component';
import { DatePickerComponent } from '../popup/datepicker/datepicker.component';
import { MarkStatus } from '../../../../models/mark-status.enum';

@ComponentHandlers()
@Component({
  selector: 'app-box-management',
  templateUrl: './box-management.component.html',
  styleUrls: ['./box-management.component.css'],
})
export class BoxManagementComponent implements OnInit, OnDestroy {

  handleMessage: MessageHandler;
  subscriptions: Subscription[];
  loading$: Observable<boolean>;
  box$: Observable<BoxManagementBox>;
  message$: Observable<{text: string, type: MessageType}>;
  scannedWare$: Observable<BoxManagementWare>;
  deleteWare$: Observable<BoxManagementWare>;
  boxCapacity$: Observable<{value: number}>;

  quantityFormControl: FormControl;
  flagOpenModal = false;

  box: BoxManagementBox;

  boxCapacity: {value: number} = { value: null };
  scannedWare: BoxManagementWare;
  panelOpenState = false;

  private _deleteMode: boolean;

  constructor(
    private store: BoxManagementStore,
    private barcodeService: BarcodeService,
    private rbs: RequestBlockScreenService,
    private printService: PrintPalletsLabelService,
    private dialog: MatDialog
  ) {
    this.loading$ = fromMobx(() => store.loading$);
    this.box$ = fromMobx(() => store.box$);
    this.boxCapacity$ = fromMobx(() => this.store.boxCapacity);
    this.message$ = fromMobx(() => store.message$);
    this.scannedWare$ = fromMobx(() => store.scannedWare$);
  }

  get deleteMode(): boolean {
    return this._deleteMode;
  }

  set deleteMode(value: boolean) {
    if (value
      && this.scannedWare
      && !this.box.wares.find(({ code }) => code === this.scannedWare.code)) {
        this.store.clearScannedWare();
    }
    this._deleteMode = value;
  }

  onInputBoxCapacity(event) {
    let { value } = event["target"];
    if(value) {
      value = parseInt(value.toString().replace(/[^\d]/, ""));
    }
    else {
      value = null;
    }
    this.store.setBoxCapacity(value);
  }

  showInputDate(date: Date = null): Observable<Date> {
    this.flagOpenModal = true;
    return this.dialog.open(DatePickerComponent, {data: {
      disableClose: true,
      buttonNo: false,
      default: date,
      title: "Введите дату производства",
      check: (date: Date) => Boolean(date && date <= new Date())
    }})
    .afterClosed()
    .pipe(
      map(date => {
        this.flagOpenModal = false;
        return date;
      })
    )
  }

  ngOnInit() {
    this.subscriptions = [
      this.loading$.subscribe(
        loading => loading ?
          this.rbs.setDownloadScreen() : this.rbs.finalScreen()
      ),
      this.box$.subscribe(
        box => {
          this.box = box
          if (box && this.boxCapacity.value && this.boxCapacity.value <= box.waresCount) {
            this.boxCapacity = {value: box.waresCount}
            this.handleMessage("Коробка заполнена", "success");
          }
        }
      ),
      this.message$.subscribe(
        message => message && message.text && this.handleMessage(message.text, message.type)
      ),
      this.scannedWare$.subscribe(
        ware => (this.scannedWare = ware) && console.log(this.scannedWare)
      ),
      this.boxCapacity$.subscribe(boxCapacity => {
        this.boxCapacity = boxCapacity;
        if (this.box && boxCapacity.value === this.box.waresCount) {
          this.handleMessage("Коробка заполнена", "success");
        }
      })
    ];
    this.quantityFormControl = new FormControl(1, [
      Validators.required,
      Validators.pattern(/^\d+$/),
      Validators.min(1), Validators.max(20)
    ]);
  }

  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
  }

  onScan = (value) => {
    this.handleFind({ value });
  }

  handleFind ({ value: barcode }) {
    if (barcode && !this.flagOpenModal) {
      this.rbs.setDownloadScreen();
      this.barcodeService.identifyBarcode(barcode).subscribe(
        (res: Object) => this.handleIdentifyBarcode(res),
        err => this.handleMessage(err)
      );
    }
  }

  showConfirm(message): Observable<boolean> {
    return this.dialog.open(AlertComponent, {data: {
      buttonYes: true,
      buttonNo: true,
      title: "Подтвердите действие",
      content: message
    }})
    .afterClosed();
  }

  checkWareAndSend(dateOfManufacture: string) {
    if (this.scannedWare.dateOfManufacture
      || (dateOfManufacture
      && dateOfManufacture !== '0001-01-01T00:00:00')
    ) {
    !this.scannedWare.dateOfManufacture
    && (this.scannedWare.dateOfManufacture = dateOfManufacture)
    this.sendWare();
    } else {
      this.showInputDate()
    .subscribe(
        date => (this.scannedWare.dateOfManufacture = date.toISOString())
        && this.sendWare()
      )
    }
  }

  sendWare() {
    if (this.scannedWare.complete) {
      if (this.deleteMode) {
        this.showConfirm("Удалить товар?").subscribe(ans => ans && this.store.deleteBoxWare());
      }
      else {
        this.store.addBoxWare();
      }
    }
  }

  @ResponseHandle()
  private handleIdentifyBarcode(ans: Object): void {
    this.rbs.finalScreen();
    if (NewBarcodeTypes.box !== ans['barcodetype'] && !this.box) {
      return this.handleMessage(BoxManagementMessage.NoBox);
    }
    switch (ans['barcodetype']) {
      case NewBarcodeTypes.box:
        this.store.getBox(ans['barcode']);
        break;
      case NewBarcodeTypes.wares:
        if (this.box.waresCount < this.boxCapacity.value) {
          if (!ans["data"]["alcohol"]) {
            this.handleMessage(BoxManagementMessage.WareNotAlcohol);
          } else if (this.deleteMode
            && !this.box.wares.find(({ code }) => code === ans["data"]["code"])) {
              this.handleMessage(BoxManagementMessage.NotWareInBox)
          } else {
            this.store.setScannedWare(ans["data"]);
            this.handleMessage(BoxManagementMessage.NeedMarkForAlcohol, 'info');
          }
        } else {
          this.handleMessage("Коробка заполнена")
        }
        break;

      case NewBarcodeTypes.mark:
      case NewBarcodeTypes.mark2018:
      case NewBarcodeTypes.mark_2018:
        if (ans['data']['status'] && ans['data']['status'] === MarkStatus.shipped) {
          this.handleMessage(BoxManagementMessage.WrongMarkStatus);
        } else {

          if (this.box.waresCount < this.boxCapacity.value) {
            if (this.scannedWare) {
              let alcomark = new AlcoMark({
                type: ans['barcodetype'] === NewBarcodeTypes.mark ? "mark" : "mark2018",
                mark: ans["barcode"],
                serialNumber: ans["data"]["serialNumber"],
                wareCode: ans["data"]["code"],
              });
              try {
                this.scannedWare.dateOfManufacture = this.scannedWare.dateOfManufacture || ans["data"]["dateOfManufacture"];
                this.scannedWare.addOrUpdateAlcomark(alcomark);

                if (ans['barcodetype'] === NewBarcodeTypes.mark) {
                  this.handleMessage(BoxManagementMessage.ScanSerialNumber, 'info');
                } else {
                  this.checkWareAndSend(ans["data"]["dateOfManufacture"])
                }
              } catch(e) {
                this.handleMessage(BoxManagementMessage.WrongMark);
              }
            }
          } else {
            this.handleMessage("Коробка заполнена")
          }
        }
        break;

      case NewBarcodeTypes.markFSM:
      case NewBarcodeTypes.markEM:
      case NewBarcodeTypes.markAM:
        if (!this.scannedWare) {
          this.handleMessage(BoxManagementMessage.NoWare);
        } else {
          if(this.scannedWare.activeAlcoMark) {
            let { dateOfManufacture, serialNumber } = ans['data'];
            this.scannedWare.setSerialNumber(serialNumber);
            this.checkWareAndSend(dateOfManufacture)
          } else {
            this.handleMessage(BoxManagementMessage.NeedMarkForAlcohol, 'warn');
          }
        }
        break;
      default:
        this.handleMessage(BoxManagementMessage.WrongBarcodeType);
        break;
    }
  }

  printLabels(): void {
    if (this.quantityFormControl.valid) {
      this.rbs.setDownloadScreen();
      setTimeout(() => this.rbs.finalScreen(), 3000);
      this.printService.printLabels({
        type: PrintLabel.box,
        format: PrintFormat.f60x40,
        count: parseInt(this.quantityFormControl.value)
      }).subscribe(
        res => this.handleMessage(BoxManagementMessage.PrintSuccess, 'success'),
        err => this.handleMessage(err)
      );
    }
  }

  clearWare() {
    this.store.clearScannedWare();
  }

  clearBox(): void {
    this.store.clearBox();
  }

  deleteBox(): void {
    this.store.deleteBox();
  }
}
