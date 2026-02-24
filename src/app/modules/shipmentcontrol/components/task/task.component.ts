import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { ShipmentControlStore } from '../../helpers/shipmentcontrol.store';
import { Observable, Subscription, of, NEVER } from 'rxjs';
import { fromMobx } from 'app/helpers/from-mobx';
import { TaskShipmentControl, IDocsForComplete, Ware, AlcoMark } from '../../helpers/shipmentcontrol.models';
import { ActivatedRoute, Router } from '@angular/router';
import { TaskStatus } from 'app/models/task-status';
import { BarcodeService } from 'app/modules/shared/services/barcode.service';
import { NewBarcodeTypes } from 'app/models/barcode-types.model';
import { ShipmentControlError, typesError } from '../../helpers/shipmentcontrol.exceptions';
import { ComponentHandlers } from 'app/helpers/handlers';
import { CalculatorForPieceComponent } from 'app/modules/shared/components/calculator/modal/for-piece/calculator.component';
import { MatDialog } from '@angular/material';
import { AlertComponent } from '../popup/alert/alert.component';
import { ShipmentcontrolService } from '../../services/shipmentcontrol.service';
import { map, mergeMap, finalize, catchError } from 'rxjs/operators';

@ComponentHandlers()
@Component({
  selector: 'app-task',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css']
})
export class TaskComponent implements OnInit, OnDestroy {

  @ViewChild(CalculatorForPieceComponent)
  pieceCalc: CalculatorForPieceComponent;

  statuses = TaskStatus;
  handleMessage: MessageHandler;
  deleteMode: boolean = false;

  activeTask: TaskShipmentControl;
  activePallet: string;
  activeBox: string;

  activeTask$: Observable<TaskShipmentControl>;
  activePallet$: Observable<string>;
  
  subscriptions: Subscription[] = [];
  subsDateManufacture: Subscription;
  
  constructor(
    private store: ShipmentControlStore,
    private localService: ShipmentcontrolService,
    private route: ActivatedRoute,
    private router: Router,
    private barcodeService: BarcodeService,
    private dialog: MatDialog
  ) { }

  get tasksLength() {
    return this.store.tasksLen;
  }

  ngOnInit() {
    if (this.store.activeTask) {
      this.store.request(
        () => this.localService.getWares(this.store.activeTask.guid),
        (wares: Ware[]) => this.activeTask.addWares(wares)
      );
      this.activeTask$ = fromMobx(() => this.store.activeTask);
      this.activePallet$ = fromMobx(() => this.store.activePallet);

      this.subscriptions = [
        this.activeTask$.subscribe(task => task && (this.activeTask = task) && console.log("changed task", task)),
        this.activePallet$.subscribe(box => this.activePallet = box),
      ];
    }
    else {
      this.router.navigate(['docs'], {relativeTo: this.route.parent});
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe());
    this.subsDateManufacture && this.subsDateManufacture.unsubscribe();
    this.store.rmActiveTask();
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

  showConfirm(message: string): Observable<boolean> {
    return this.dialog.open(AlertComponent, {data: {
      buttonYes: true,
      buttonNo: true,
      title: "Подтвердите действие",
      content: message
    }})
    .afterClosed();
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
      mergeMap(() => {
        loadingOff = this.store.loadingOn();
        return this.localService.getDocForComplete(this.activeTask.guid)
      }),
      mergeMap(docs => {
        loadingOff();
        if (docs.length && (_docs = docs)) {
          return this.showConfirm(
            `Есть не завершенные документы:\n
            ${_docs.reduce((dd, d) => dd + "\n" + d.name + ",", "")}
            завершить документы?`
          )
        }
        return of(true);
      }),
      mergeMap(ans => {
        if (ans) {
          if (_docs.length) {
            loadingOff = this.store.loadingOn(); 
            return this.localService.completeDocs(_docs.map(({ guid }) => guid))
          }
        }
        return of(true);
      }),
      mergeMap(() => {
        loadingOff();
        if (_docs.length) {
          return this.showConfirm('Напечатать расхождения?');
        }
        return of(false);
      }),
      map(
        ans => ans && _docs.length && this.store.prindDifference(_docs.map(({ guid }) => guid))
      ),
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

  deletePosition(ware: Ware) {
    this.showConfirm(
      `Удалить весь принятый товар [${ware.waresCode}] ${ware.waresName}?`
    )
    .subscribe(
      ans => ans && this.store.deleteWarePosition(ware)
    )
  }

  onScan = (value) => {
    this.changeOn({ value });
  }

  changeOn({ value }) {
    if (value && !this.store.loading) {
      this.store.request(
        () => this.barcodeService.identifyBarcode(value),
        (ans: Object) => this.handlerBarcodeInfo(ans)
      )
    }
  }

  /**
   * Проверить товар на готовность и отправить/удалить
   */
  checkCompleteWare() {
    if(this.activeTask.activeWare.complete) {
      this.deleteMode ? this.store.deleteWare() : this.store.sendWare();
    }
  }

  taskToggleStatus() {
    this.store.taskToggleStatus();
  }

  handlerBarcodeInfo(ans: Object) {
    if ((ans["error"] || ans["errorCode"]) && ans["errorCode"] !== 200) {
      throw Error(ans["mes"]);
    }
    if (this.store.activeTask.status === TaskStatus.suspended) {
      throw new ShipmentControlError(typesError.ERROR_TASK_START);
    }
    if (!this.store.activePallet && ans['barcodetype'] !== NewBarcodeTypes.pallet) {
      throw new ShipmentControlError(typesError.ERROR_NOT_PALLET);
    }
    switch(ans['barcodetype']) {
      case NewBarcodeTypes.pallet:
        if (ans["errorCode"] === 200) {
          // Если код 200, значит паллет еще не создан
          // и нужно отправить запрос на создание
          this.showConfirm("Паллет отсутсвует, создать?")
          .subscribe(answ => answ && this.store.createPallet(ans["barcode"]));
        }
        else {
          this.store.setActivePallet(ans["barcode"]);
        }
        break;
      case NewBarcodeTypes.box:
        if (this.deleteMode) {
          throw new ShipmentControlError(typesError.ERROR_MUST_NOT_DEL_BOX);
        }
        if (ans["data"] && !ans["data"].length) {
          throw new ShipmentControlError(typesError.ERROR_NOT_WARES_IN_BOX);
        }
        let barcode = ans["barcode"];
        this.showConfirm(
          `
          В коробке находится 
          ${ans["data"].reduce((sum, { count }) => sum + count, 0)} 
          товаров, добавить?
          `
        ).subscribe(ans => ans && this.store.addAlcoWareFromBox(barcode));
        break;

      case NewBarcodeTypes.mark2018:
      case NewBarcodeTypes.mark_2018:
        if (!this.activeTask.activeWare) {
          throw new ShipmentControlError(typesError.ERROR_NOT_ACTIVE_WARE)
        }
        let data = ans['data'];
        if (data["code"]) {
          try {
            this.activeTask.activeWare.addOrUpdateAlcomark(
              new AlcoMark({
                confirm: true,
                type: "mark2018",
                serialNumber: data["serialNumber"],
                mark: ans["barcode"],
                waresCode: data["code"],
                dateOfManufacture: data["dateOfManufacture"],
              })
            );
            this.checkCompleteWare();
            break;
          }
          catch (e) {
            if (e instanceof ReferenceError) {
              throw Error(
                `
                  Ошибка добавления марки!
                  Товар [${ans['data']['waresCode']} ${ans['data']['waresName']},
                  не соответсвует активному товару:
                  [${this.activeTask.activeWare.waresCode}] ${this.activeTask.activeWare.waresName}
                `
              )
            }
            throw e;
          }
        }
        break

      case NewBarcodeTypes.mark:
        if (!this.activeTask.activeWare) {
          throw new ShipmentControlError(typesError.ERROR_NOT_ACTIVE_WARE)
        }
        let { activeAlcoMark } = this.activeTask.activeWare;

        if(!activeAlcoMark) {
          throw new ShipmentControlError(typesError.ERROR_SCAN_SERIAL_NUMBER);
        }
        
        if (!this.activeTask.activeWare.findWare(ans["data"]["code"])) {
          let { code, name } = ans["data"];
          throw Error(`
            Ошибка добавления марки!
            Товар [${code}] ${name},
            не соответсвует активному товару:
            [${this.activeTask.activeWare.waresCode}] ${this.activeTask.activeWare.waresName}
          `)
        }

        activeAlcoMark.mark = ans["barcode"];
        activeAlcoMark.confirm = true;
        this.checkCompleteWare();
        break;
      case NewBarcodeTypes.markAM:
      case NewBarcodeTypes.markEM:
      case NewBarcodeTypes.markFSM:
        if (!this.activeTask.activeWare) {
          throw new ShipmentControlError(typesError.ERROR_NOT_ACTIVE_WARE)
        }
        let { dateOfManufacture, waresCode, serialNumber } = ans['data'];
        if (waresCode) {
          try {
            this.activeTask.activeWare.addOrUpdateAlcomark(
              new AlcoMark({
                type: "mark",
                serialNumber,
                mark: '',
                waresCode,
                dateOfManufacture,
              })
            );
            console.log(this.activeTask.activeWare)
            this.handleMessage("Отсканируйте марку", "info");
          }
          catch (e) {
            if (e instanceof ReferenceError) {
              throw Error(
                `
                  Ошибка добавления серийного номера!
                  Товар [${ans['data']['waresCode']} ${ans['data']['waresName']},
                  не соответсвует активному товару:
                  [${this.activeTask.activeWare.waresCode}] ${this.activeTask.activeWare.waresName}
                `
              )
            }
            throw e;
          }
        }
        else {
          this.store.getAlcomarkMarkOnSerialNumber(ans['data'])
          .subscribe(
            () => this.handleMessage("Отсканируйте марку", "info"),
            e => {
              this.handleMessage(e)
              console.error(e);
            }
          );
        }
        break;
      
      case NewBarcodeTypes.wares:
        let ware = this.activeTask.getWareAndUpdate(ans["data"]);
        this.activeTask.setActiveWare(ware);
        if(this.activeTask.activeWare.alcohol) {
          this.handleMessage('Отсканируйте марку2018 или серийный номер', "info");
        }
        else {
          this.store.getDateOfManufactueWare();
          this.showCalculator();
        }
        break;    
      default:
        throw new ShipmentControlError(typesError.ERROR_BARCODE_TYPE);
    }
  }

}
