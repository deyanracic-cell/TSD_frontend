import * as moment from "moment";
import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { AlcoholAcceptanceStore } from '../../helpers/alcohol-acceptance.store';
import { Observable, Subscription, of, NEVER } from 'rxjs';
import { fromMobx } from 'app/helpers/from-mobx';
import { Task, IDocsForComplete, Box, IAlcoMark, Ware } from '../../helpers/alcohol-acceptance.models';
import { ActivatedRoute, Router } from '@angular/router';
import { TaskStatus } from 'app/models/task-status';
import { BarcodeService } from 'app/modules/shared/services/barcode.service';
import { NewBarcodeTypes } from 'app/models/barcode-types.model';
import { AlcoholAcceptanceError, typesError } from '../../helpers/alcohol-acceptance.exceptions';
import { ComponentHandlers } from 'app/helpers/handlers';
import { CalculatorForPieceComponent } from 'app/modules/shared/components/calculator/modal/for-piece/calculator.component';
import { MatDialog, MatSlideToggleChange } from '@angular/material';
import { AlertComponent } from '../popup/alert/alert.component';
import { AlcoholAcceptanceService } from '../../services/alcohol-acceptance.service';
import { map, mergeMap, finalize, catchError } from 'rxjs/operators';
import { DatePickerComponent } from '../popup/datepicker/datepicker.component';
import { BoxComponent } from '../box/box.component';
import { ModalComponent } from '../popup/modal/modal.component';
import { RescanWaresComponent } from '../rescan-wares/rescan-wares.component';
import { FindComponent } from 'app/modules/shared/components/find/find.component';

@ComponentHandlers()
@Component({
  selector: 'alcohol-acceptance-task',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css']
})
export class TaskComponent implements OnInit, OnDestroy {

  allowedUserCloseDocs = [
    79,  // FIXME Костыль
  ]

  @ViewChild(CalculatorForPieceComponent)
  pieceCalc: CalculatorForPieceComponent;

  statuses = TaskStatus;

  handleMessage: MessageHandler;
  /**
   * Режим удаления
   */
  deleteMode: boolean = false;
  deleteMode$: Observable<boolean>
  /**
   * Флаг на перескан товаров
   */
  recheckBoxWares: { value: boolean };
  recheckBoxWares$: Observable<{value: boolean}>;

  activeTask: Task;
  activePallet: string;
  activeBox: Box;
  boxCapacity: {value: number} = { value: null };
  activeTask$: Observable<Task>;
  activePallet$: Observable<string>;
  activeBox$: Observable<Box>;
  boxCapacity$: Observable<{value: number}>;
  @ViewChild('findComponent') findComponent: FindComponent;

  private flagOpenModal: boolean = false;
  private sbsDateOfManufacture: Subscription;
  private subscriptions: Subscription[] = [];

  constructor(
    private store: AlcoholAcceptanceStore,
    private localService: AlcoholAcceptanceService,
    private route: ActivatedRoute,
    private router: Router,
    private barcodeService: BarcodeService,
    private dialog: MatDialog,
  ) { }

  get tasksLength() {
    return this.store.tasksLen;
  }

  ngOnInit() {
    if (this.store.activeTask) {

      this.store.request(
        () => this.localService.getWares(this.store.activeTask.guid),
        (wares: Ware[]) => this.activeTask.addWares(wares)
      )

      this.activeTask$ = fromMobx(() => this.store.activeTask);
      this.activePallet$ = fromMobx(() => this.store.activePallet);
      this.activeBox$ = fromMobx(() => this.store.activeBox);
      this.recheckBoxWares$ = fromMobx(() => this.store.recheckBoxWares);
      this.boxCapacity$ = fromMobx(() => this.store.boxCapacity);
      this.deleteMode$ = fromMobx(() => this.store.deleteMode);

      this.subscriptions = [
        this.activeTask$.subscribe(task => task && (this.activeTask = task) && console.log("changed task", task)),
        this.activeBox$.subscribe(box => this.activeBox = box),
        this.activePallet$.subscribe(box => this.activePallet = box),
        this.deleteMode$.subscribe(deleteMode => this.deleteMode = deleteMode),
        this.recheckBoxWares$.subscribe(recheckBoxWares => {
          this.recheckBoxWares = recheckBoxWares;
          if (recheckBoxWares.value) {
            this.showRecheckWares();
            this.handleMessage(
              new AlcoholAcceptanceError(typesError.ERROR_BOX_WARES_NOT_ENOUGH)
            );
          }
        }),
        this.boxCapacity$.subscribe(boxCapacity => {
          this.boxCapacity = boxCapacity;
          if (this.activeBox && boxCapacity.value === this.activeBox.waresCount) {
            this.store.setRecheckBoxWares(false);
            this.handleMessage("Коробка заполнена", "success");
          }
        })
      ];
    } else {
      this.router.navigate(['docs'], {relativeTo: this.route.parent});
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
    this.sbsDateOfManufacture && this.sbsDateOfManufacture.unsubscribe();
  }

  onInputBoxCapacity(event) {
    let { value } = event["target"];
    if (value) {
      value = parseInt(value.toString().replace(/[^\d]/, ""));
    } else {
      value = null;
    }
    this.store.setBoxCapacity(value);
  }

  showRecheckWares() {
    if (this.flagOpenModal) return;
    this.store.setDeleteMode(false);
    this.dialog.open(
      ModalComponent,
      {
        width: "100vw",
        maxWidth: "100vw",
        maxHeight: "100vh",
        height: "100vh",
        data: {
          buttonClose: this.store.forceRescanWaresInBox,
          disableClose: !this.store.forceRescanWaresInBox,
          component: RescanWaresComponent,
        }
      }
    )
    .afterClosed()
    .subscribe(() => {
      this.flagOpenModal = false;
      this.findComponent.ngOnInit();
      this.activeTask.activeWare && this.handlerActiveWare();
    });
    this.flagOpenModal = true;
    this.findComponent.ngOnDestroy();
  }

  setDeleteMode(event: MatSlideToggleChange) {
    const { checked } = event;
    this.store.setDeleteMode(checked);
  }

  showCalculator() {
    let count = this.deleteMode? 0 : this.activeTask.activeWare.expectedCount - this.activeTask.activeWare.unitCount;
    this.pieceCalc.showWindow(
      `[${this.activeTask.activeWare.waresCode}] ${this.activeTask.activeWare.waresName}`,
      count,
      true,
      1,
      this.activeTask.activeWare.unitName
    );
  }

  showConfirm(message): Observable<boolean> {
    return this.dialog.open(AlertComponent, {data: {
      buttonYes: "Да",
      buttonNo: "Отмена",
      title: "Подтвердите действие",
      content: message
    }})
    .afterClosed();
  }

  showBox() {
    if (this.flagOpenModal) return;
    if (this.store.forceRescanWaresInBox) {
      return this.showRecheckWares();
    }
    this.dialog.open(
      ModalComponent,
      {
        width: "100vw",
        maxWidth: "100vw",
        maxHeight: "100vh",
        height: "100vh",
        data: {
          buttonClose: true,
          disableClose: true,
          component: BoxComponent,
        }
      }
    )
    .afterClosed().subscribe(() => {
      this.flagOpenModal = false;
      this.findComponent.ngOnInit();
      this.store.forceRescanWaresInBox && this.activeTask.activeWare && this.handlerActiveWare();
    });
    this.flagOpenModal = true;
    this.findComponent.ngOnDestroy();
  }

  showInputDate(date:Date = null): Observable<Date> {
    return this.dialog.open(DatePickerComponent, {data: {
      default: date,
      title: "Введите дату производства",
      check: (date: Date) => date <= new Date()
    }}).afterClosed();
  }

  changeDateOfManufacture(date: Date) {
    this.showInputDate(date)
    .subscribe(
      date => date && this.activeTask.activeWare.setDataManufacture(moment(date.toISOString()).format("YYYY-MM-DDTHH:MM:SS"))
    );
  }

  closeTask() {
    let _docs: IDocsForComplete[] = [];
    let loadingOff: () => void;
    this.showConfirm(
      this.activeTask.isDifference()
      ? "Есть расхождения, завершить задачу?"
      : "Завершить задачу?"
    )
    .pipe(
      mergeMap(ans => (ans && this.store.taskDone()) || NEVER),
      // mergeMap(() => {
      //   loadingOff = this.store.loadingOn();
      //   return this.localService.getDocForComplete(this.activeTask.guid)
      // }),
      // mergeMap(docs => {
      //   loadingOff();
      //   if (
      //     docs.length
      //     && this.allowedUserCloseDocs.indexOf(this.localService.userId) > -1 // FIXME Костыль
      //     && (_docs = docs)
      //   ) {
      //     return this.showConfirm(
      //       `Есть не завершенные документы:\n
      //       ${_docs.reduce((dd, d) => dd + "\n" + d.name + ",", "")}
      //       завершить документы?`
      //     )
      //   }
      //   return of(true);
      // }),
      // mergeMap(ans => {
      //   if (ans) {
      //     if (_docs.length) {
      //       loadingOff = = this.store.loadingOn();
      //       return this.localService.completeDocs(_docs.map(({ guid }) => guid))
      //     }
      //   }
      //   return of(true);
      // }),
      map(() => this.store.rmActiveTask()),
      finalize(() => loadingOff && loadingOff()),
      catchError((e) => {
        this.handleMessage(e);
        throw e;
      })
    ).subscribe();
  }

  onInputCalculator({ value }) {
    if (value) {
      if (this.deleteMode) this.store.deleteWare(value);
      else this.store.sendWare(value);
    }
  }

  onScan = (value) => {
    this.changeOn({ value });
  }

  changeOn({ value }) {
    if (value && !this.flagOpenModal && !this.store.loading) {
      this.store.request(
        () => this.barcodeService.identifyBarcode(value),
        (ans: Object) => this.handlerBarcodeInfo(ans)
      )
    }
  }

  checkActiveWareAndSend() {
    if (this.activeTask.activeWare.complete) {
      if (this.deleteMode) {
        this.store.deleteWare();
      } else {
        this.store.sendWare();
      }
    }
  }

  /**
   * Изменить коробку, либо удалить, если не передан параметр boxInfo
   * @param boxInfo Информация о коробке
   */
  changeBox(boxInfo: Object = null) {
    if (!this.store.checkNeedRescanWares()) {
      if (boxInfo) {
        this.store.setActiveBox(boxInfo["barcode"], boxInfo["data"]);
      } else {
        this.store.clearBox();
      }
    } else {
      this.store.setRecheckBoxWares(true);
      this.activeBox && this.activeBox.clearRescan();
    }
  }

  taskToggleStatus() {
    this.store.taskToggleStatus();
  }

  getDateOfManufactured() {
    const loadingOff = this.store.loadingOn();
    this.localService.getDateManufacture(this.activeTask)
    .pipe(
      mergeMap(date => {
        loadingOff();
        if (date) {
          this.activeTask.activeWare.setDataManufacture(moment(date).format("YYYY-MM-DDTHH:MM:SS"));
          return of(date);
        } else {
          return this.showInputDate();
        }
      }),
      map((date: Date) => date && this.activeTask.activeWare.setDataManufacture(moment(date).format("YYYY-MM-DDTHH:MM:SS")))
    )
    .subscribe();
  }

  handlerActiveWare() {
    const { activeWare } = this.activeTask;
    const nextStep = () => {
      if (activeWare.alcohol) {
        this.handleMessage('Отсканируйте марку 2018 | серийный номер', "info");
      } else {
        this.showCalculator();
      }
    }

    // if (!activeWare.dateOfManufacture) {
    //   this.sbsDateOfManufacture = fromMobx(
    //     () => activeWare.dateOfManufacture
    //   )
    //   .subscribe(date => {
    //     if (date) {
    //       nextStep();
    //       this.sbsDateOfManufacture && this.sbsDateOfManufacture.unsubscribe();
    //     }
    //   });
    //   this.getDateOfManufactured();
    // }
    // else {
    //   nextStep();
    // }
    nextStep();
  }

  handlerBarcodeInfo(ans: Object) {
    if (this.store.activeTask.status === TaskStatus.suspended) {
      throw new AlcoholAcceptanceError(typesError.ERROR_TASK_START);
    }

    // <!--FIXME Костыль позже удалить
    if (ans["barcodetype"] === NewBarcodeTypes.none && ans["barcode"].match(/^0\d{8}$/)) {
      this.store.loading = false
      return this.changeOn({ value: "KT" +  ans["barcode"]});
    }
    // FIXME -->\
    if ((ans["error"] || ans["errorCode"]) && ans["errorCode"] !== 200) {
      throw Error(ans["mes"]);
    }

    if (!this.store.activePallet && ans['barcodetype'] !== NewBarcodeTypes.pallet) {
      throw new AlcoholAcceptanceError(typesError.ERROR_NOT_PALLET);
    }

    if (
      !this.deleteMode
      && this.boxCapacity.value !== null
      && this.activeBox
      && this.boxCapacity.value <= this.activeBox.waresCount
      && ~[
        NewBarcodeTypes.mark,
        NewBarcodeTypes.mark2018,
        NewBarcodeTypes.mark_2018,
        NewBarcodeTypes.markAM,
        NewBarcodeTypes.markEM,
        NewBarcodeTypes.markFSM,
        NewBarcodeTypes.wares
      ].indexOf(ans['barcodetype'])
    ) {
      throw new AlcoholAcceptanceError(typesError.ERROR_BOX_FILLED);
    }

    switch(ans['barcodetype']) {
      case NewBarcodeTypes.pallet:
        if (ans["errorCode"] === 200) {
          // Если код 200, значит паллет еще не создан
          // и нужно отправить запрос на создание
          this.showConfirm("Паллет еще не создан, создать?")
          .subscribe(answ => answ && this.store.createPallet(ans["barcode"]));
        } else {
          this.store.setActivePallet(ans["barcode"]);
        }
        break;
      case NewBarcodeTypes.box:
        this.changeBox(ans);
        break;

      case NewBarcodeTypes.mark2018:
      case NewBarcodeTypes.mark_2018:
        if (!this.activeTask.activeWare) {
          throw new AlcoholAcceptanceError(typesError.ERROR_NOT_ACTIVE_WARE);
        }
        // if (this.activeTask.activeWare.compoundAlcohol && ans["data"]["code"] === this.activeTask.activeWare.waresCode) {
        //   throw new AlcoholAcceptanceError(typesError.ERROR_ADD_ALCKOMARK)
        // }
        this.activeTask.activeWare.setDataManufacture(
          ans["data"]["dateOfManufacture"]
        );
        let alcoMark: IAlcoMark = {
          type: "mark2018",
          mark: ans["barcode"],
          serialNumber: "",
          wareCode: ans["data"]["code"]
        }
        this.activeTask.activeWare.addOrUpdateAlcomark(alcoMark);
        this.checkActiveWareAndSend();
        break

      case NewBarcodeTypes.mark:
        if (!this.activeTask.activeWare) {
          throw new AlcoholAcceptanceError(typesError.ERROR_NOT_ACTIVE_WARE);
        }
        if (!this.activeTask.activeWare.activeAlcoMark) {
          throw new AlcoholAcceptanceError(typesError.ERROR_NEED_SCAN_SERIAL_NUMBER)
        } else {
          try {
              this.activeTask.activeWare.setMark(ans["barcode"]);
              this.checkActiveWareAndSend();
          } catch (e) {
            const { code, name } = ans["data"];
            throw Error(`
              Ошибка добавления марки!
              Товар [${code}] ${name},
              не соответсвует активному товару:
              [${this.activeTask.activeWare.waresCode}] ${this.activeTask.activeWare.waresName}
            `)
          }
        }
        break;
      case NewBarcodeTypes.markAM:
      case NewBarcodeTypes.markEM:
      case NewBarcodeTypes.markFSM:
        if (!this.activeTask.activeWare) {
          throw new AlcoholAcceptanceError(typesError.ERROR_NOT_ACTIVE_WARE);
        }
        const alredySerialNumber = !!this.activeTask.activeWare.activeAlcoMark;
        console.log(ans["data"])
        this.store.addAlcoMarkFromSerialNumber(ans["data"]["serialNumber"]).subscribe(
          () => {
            console.log(this.activeTask.activeWare)
            if (alredySerialNumber) {
              this.handleMessage("Внимание! Серийный номер был уже просканирован!");
            } else {
              this.handleMessage("Отсканируйте марку", "info");
            }
          },
          e => this.handleMessage(e)
        )
        break;

      case NewBarcodeTypes.wares:
        this.recheckBoxWares.value && this.activeTask.clearActiveWare();
        this.activeTask.setActiveWare(ans["data"]["code"]);
        this.activeTask.activeWare.updateInfo(ans["data"]);
        this.handlerActiveWare();
        break;
      default:
        throw new AlcoholAcceptanceError(typesError.ERROR_BARCODE_TYPE);
    }
  }

}
