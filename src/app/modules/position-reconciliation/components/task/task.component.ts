import { Component, OnInit, Type, OnDestroy } from '@angular/core';
import { Screen } from '../../models/screen.model'
import { PositionReconcliationStore } from '../../services/store';
import { BarcodeService } from 'app/modules/shared/services/barcode.service';
import { Observable, Subscription, NEVER } from 'rxjs';
import { fromMobx } from 'app/helpers/from-mobx';
import { Task } from '../../models/task.model';
import { map, mergeMap, finalize, catchError } from 'rxjs/operators';
import { NewBarcodeTypes } from 'app/models/barcode-types.model';
import { MatDialog, MatSlideToggleChange } from '@angular/material';
import { AlertComponent } from 'app/modules/shared/components/popup/alert/alert.component';
import { TaskStatus } from 'app/models/task-status';
import { Box } from '../../models/box.model';
import { PositionReconcliationService } from '../../services/local.service';

@Component({
  selector: 'app-position-reconciliation-task',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css']
})
export class TaskComponent implements OnInit, OnDestroy, Screen  {

  task$: Observable<Task>
  task: Task
  flagUpdate$: Observable<boolean>
  flagUpdate: boolean
  displayedColumns = ['statusBox', 'boxBarcode', 'palletBarcode', 'statusText', 'layer']
  maxCountBoxInLayer: number = null
  palletBarcode: string
  boxFilter: boolean = false
  private subscriptions: Subscription[]
  private flagOpenConfirm: boolean = false

  goBack: () => void
  setScreen: (screen: Type<any>) => void

  constructor(
    private store: PositionReconcliationStore,
    private barcodeService: BarcodeService,
    private dialog: MatDialog,
    private localService: PositionReconcliationService,
  ) {
    this.task$ = fromMobx(() => store.activeTask)
    this.flagUpdate$ = fromMobx(() => store.flagUpdate)
    this.subscriptions = [
      this.task$.subscribe(task => {
        this.task = task;
        if (!this.palletBarcode && this.task.boxes.length) {
          this.palletBarcode = this.task.boxes[0].palletBarcode
        }

      }),
      this.flagUpdate$.subscribe(flagUpdate => this.flagUpdate = flagUpdate)
    ]
  }

  get countBoxInLayer() {
    const boxes = this.task.boxes.filter(({palletBarcode}) => palletBarcode === this.palletBarcode)
    return Math.ceil((boxes.length + 1) / this.maxCountBoxInLayer)
  }

  get countBoxesInLayer(): number {
    const lengthBox = this.task.boxes.filter(({palletBarcode}) => palletBarcode === this.palletBarcode).length
    if (!lengthBox) {
      return 0
    }
    const countBoxInLayer =  Math.ceil((lengthBox) / this.maxCountBoxInLayer)
    return this.maxCountBoxInLayer + (lengthBox - (this.maxCountBoxInLayer * countBoxInLayer))
  }

  get boxes() {
    let boxes: Box[]
    if (this.boxFilter) {
      boxes = this.task.boxes.filter(({isVerify}) => !isVerify)
    } else {
      boxes = this.task.boxes.$mobx.values
    }
    return boxes.sort((a, b) => {
      if (a.id && b.id) {
        return b.id - a.id
      } else {
        return b.layer - a.layer
      }
    })
  }

  getBoxBarcode(box: Box) {
    return box.boxBarcode.replace("BOX", "")
  }

  getPalletBarcode(box: Box) {
    return box.palletBarcode.slice(box.palletBarcode.length - 3)
  }

  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe())
  }

  ngOnInit() {
  }

  switchBoxFilter(event: MatSlideToggleChange) {
    const { checked } = event;
    this.boxFilter = checked;
  }

  showConfirm(message: string): Observable<boolean> {
    this.flagOpenConfirm = true
    return this.dialog.open(AlertComponent, {data: {
      buttonYes: "Да",
      buttonNo: "Отмена",
      title: "Подтвердите действие",
      content: message
    }})
    .afterClosed().pipe(finalize(() => this.flagOpenConfirm = false));
  }

  onScan = (value) => {
    this.changeOn({ value });
  }

  changeOn({ value }) {
    if (value && !this.flagOpenConfirm && !this.store.loading) {
      this.store.request(
        () => this.barcodeService
        .identifyBarcode(value),
        (ans: Object) => this.handlerBarcodeInfo(ans)
      )
    } else if (this.flagOpenConfirm) {
      this.store.handleMessage("Сначала подтвердите действие!")
    }
  }

  handlerBarcodeInfo(ans: Object) {
    // <!--FIXME Костыль позже удалить
    if (ans["barcodetype"] === NewBarcodeTypes.none && ans["barcode"].match(/^0\d{8}$/)) {
      this.store.loading = false
      return this.changeOn({ value: "KT" +  ans["barcode"]});
    }
    // FIXME -->\
    if ((ans["error"] || ans["errorCode"]) && ans["errorCode"] !== 200) {
      throw Error(ans["mes"]);
    }
    switch (ans["barcodetype"]) {
      case NewBarcodeTypes.pallet:
        if (this.isPreparation()) {
          if (ans["errorCode"] === 200) {
            // Если код 200, значит паллет еще не создан
            // и нужно отправить запрос на создание
            let loadingOff: () => void;
            this.showConfirm("Паллет еще не создан, создать?")
            .pipe(
              mergeMap(answ => {
                if (answ) {
                  loadingOff = this.store.loadingOn()
                  return this.localService.createPallet(ans["barcode"])
                } else {
                  return NEVER
                }
              }),
              map(barcode => this.palletBarcode = <string>barcode),
              catchError(err => {
                this.store.handleMessage(err)
                throw err;
              }),
              finalize(() => loadingOff && loadingOff())
            ).subscribe()
          } else {
            this.palletBarcode = ans["barcode"]
            if (!this.maxCountBoxInLayer) {
              this.store.handleMessage("Введите кол-во коробок на слой", "info")
            } else {
              this.store.handleMessage("Отсканируйте коробку", "info")
            }
          }
        } else {
          throw Error("Неверный штрих-код")
        }
      break
      case NewBarcodeTypes.box:
        if (this.isPreparation()) {
          if (!this.palletBarcode) {
            throw Error("Отсканируйте шк паллеты")
          }
          if (!this.maxCountBoxInLayer) {
            throw Error("Введите кол-во коробок на слой!")
          }
        }
        const box: Box = this.task.boxes.find(({boxBarcode}) => boxBarcode === ans["barcode"])
        if (box && box.isVerify) {
          box.offSelected()
          this.store.handleMessage("Оставить", "success")
          this.successAudio()
          if (!this.task.isProcecced()) {
            this.store.checkStatusERP()
          }
        } else {
          if (this.countBoxesInLayer === this.maxCountBoxInLayer) {
            this.showConfirm("Подтвердите переход на новый слой")
            .subscribe(answ => answ && this.addBox(ans["barcode"], box))
            this.successAudio()
          } else {
            this.addBox(ans["barcode"], box)
          }
        }
        break;
      default:
        throw Error("Неверный штрих-код")
    }
  }

  addBox(barcode: string, box: Box) {
    this.store
    .addOrRemoveBox(barcode, this.palletBarcode, this.countBoxInLayer)
    .subscribe((boxes) => {
        if (box) {
          box.offSelected()
          this.store.handleMessage("Изъять", "warn")
          if (!this.task.isProcecced()) {
            this.store.checkStatusERP()
          }
        } else {
          // TODO сделать обновление одной коробоке
          box = boxes.find((box: Object) => box["boxBarcode"] === barcode)
          if(box) {
            this.task.addBox(box)
          } else {
            this.task.setBoxes(<any[]>boxes)
          }
        }
    })
  }

  successAudio() {
    const audio = new Audio('../../../assets/sounds/success_sound.mp3')
    audio.load();
    audio.play();
    window.navigator.vibrate([
      100, 30, 100, 30, 100,
      200, 200, 30, 200, 30,
    ]);
  }

  handleTask() {
    if (this.task.status === TaskStatus.performed && !this.task.isProcecced() && this.flagUpdate) {
      this.store.setFlagUpdate(false)
      this.store.checkStatusERP()
    } else {
      let status: TaskStatus = TaskStatus.performed
      if (this.task.status === TaskStatus.performed) {
        status = TaskStatus.done;
      }
      this.store
      .taskChangeStatus(status)
      .subscribe(() => this.store.getOrCreateTask(this.task.guid))
    }
  }

  getStatusName(): string {
    switch(this.task.status) {
      case TaskStatus.preparation:
        return "Подготовка"
      case TaskStatus.performed:
        if (!this.task.isProcecced()) {
          return "Проверка..."
        }
        return "Проверенно"
    }
  }

  getStatusBox({isVerify, isSelected, isProcessed}: Box): number {
    let status = 0;
    if (this.store.activeTask.status !== TaskStatus.preparation) {
      if (isVerify && isSelected) {
        status = 1
      } else if(!isProcessed) {
        status = 4
      }else if(!isVerify && isSelected) {
        status = 2
      } else if (!isSelected) {
        status = 3
      }
    }
    return status
  }

  getButtonName(): string {
    let buttonName = "Проверить"
    if (this.store.activeTask.status === TaskStatus.performed) {
      buttonName = "Завершить"
      if (!this.task.isProcecced()) {
        if(this.store.flagUpdate) {
          buttonName = "Обновить"
        } else {
          buttonName = "Ждем ответ из ERP..."
        }
      }
    }
    return buttonName
  }

  isPreparation(): boolean {
    return this.store.activeTask.status === TaskStatus.preparation
  }

  cancelTask() {
    this.showConfirm("Отменить задачу?").subscribe(ans => {
      if (ans) {
        this.store
        .taskChangeStatus(TaskStatus.cancel)
        .subscribe(() => this.store.removeTask())
      }
    })
  }
}
