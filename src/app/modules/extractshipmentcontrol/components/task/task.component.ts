import { Component, OnInit, Type, OnDestroy } from '@angular/core';
import { Screen } from '../../models/screen.model'
import { ExtractShpmentControlStore } from '../../services/store';
import { BarcodeService } from 'app/modules/shared/services/barcode.service';
import { Observable, Subscription } from 'rxjs';
import { fromMobx } from 'app/helpers/from-mobx';
import { Task } from '../../models/task.model';
import { map } from 'rxjs/operators';
import { hmsResponseHandler } from 'app/helpers/hmsHandler';
import { NewBarcodeTypes } from 'app/models/barcode-types.model';
import { MatDialog } from '@angular/material';
import { AlertComponent } from '../popup/alert/alert.component';
import { InputComponent } from '../popup/input/input.component';

@Component({
  selector: 'app-extractshipmentcontrol-task',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css']
})
export class TaskComponent implements OnInit, OnDestroy, Screen  {

  task$: Observable<Task>
  task: Task
  private subscriptions: Subscription[]
  private flagOpenModal: boolean = false

  goBack: () => void
  setScreen: (screen: Type<any>) => void

  constructor(
    private store: ExtractShpmentControlStore,
    private barcodeService: BarcodeService,
    private dialog: MatDialog,
  ) {
    this.task$ = fromMobx(() => store.activeTask)
    this.subscriptions = [
      this.task$.subscribe(task => this.task = task)
    ]
  }

  ngOnDestroy() {
    this.subscriptions.forEach(s => s.unsubscribe())
  }

  ngOnInit() {
  }

  closeTask() {
    this.store.closeTask()
  }

  showConfirm(message: string): Observable<boolean> {
    return this.dialog.open(AlertComponent, {data: {
      buttonYes: "Да",
      buttonNo: "Отмена",
      title: "Подтвердите действие",
      content: message
    }})
    .afterClosed();
  }

  showInput(count: number = null): Observable<number> {
    return this.dialog.open(InputComponent, {data: {
      buttonYes: "Да",
      buttonNo: "Отмена",
      title: "Введите количество",
      prepare: (value: number|string) => {
        value = value.toString().replace(/[^\d]/g, '')
        if (value) {
          value = parseInt(value)
          return value > count ? count : value
        }
        return value
      },
      default: count
    }})
    .afterClosed();
  }

  onScan = (value) => {
    this.changeOn({ value });
  }

  changeOn({ value }) {
    if (value && !this.flagOpenModal && !this.store.loading) {
      this.store.request(
        () => this.barcodeService.identifyBarcode(value).pipe(map(hmsResponseHandler)),
        (ans: Object) => this.handlerBarcodeInfo(ans)
      )
    }
  }

  handlerBarcodeInfo(ans: Object) {
    switch(ans["barcodetype"]) {
      case NewBarcodeTypes.wares:
        const ware = this.task.wares.find(({ waresCode }) => waresCode === ans["data"]["code"])
        const noBox = ware && ware.rows.find(({ boxBarcode }) => !boxBarcode)
        const count = noBox && noBox.count - noBox.removedCount
        this.showInput(count).subscribe((count1: number) => count1 && this.store.removeWare(ans["barcode"], count1))
        break
      case NewBarcodeTypes.box:
        this.store.removeBox(ans["barcode"])
        break
      default:
        throw Error("Неверный штрих-код")
    }
  }

}
