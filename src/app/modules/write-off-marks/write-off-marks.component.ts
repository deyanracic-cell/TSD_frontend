import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material';
import { ActivatedRoute, Router } from '@angular/router';
import { openDialogYesNo } from 'app/helpers/dialogs';
import { TaskStatus } from 'app/models/task-status';
import { map, tap } from 'rxjs/operators';
import { RequestBlockScreenComponent } from '../shared/components/request-block-screen/request-block-screen.component';
import { BarcodeService } from '../shared/services/barcode.service';
import { SystemMessageService } from '../shared/services/system-message.service';
import { DocumentTask, Ware } from './models/write-off-marks.models';
import { WriteOffMarksApiService } from './services/write-off-marks-api.service';
import { WriteOffMarksStoreService } from './services/write-off-marks-store.service';

@Component({
  selector: 'app-write-off-marks',
  templateUrl: './write-off-marks.component.html',
  styleUrls: ['./write-off-marks.component.css']
})
export class WriteOffMarksComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;

  constructor(
    public store: WriteOffMarksStoreService,
    private api: WriteOffMarksApiService,
    private barcodeService: BarcodeService,
    private route: ActivatedRoute,
    private router: Router,
    private sms: SystemMessageService,
    private dialog: MatDialog,
  ) { }

  ngOnInit() {
    this.loadTask()
  }

  private loadTask(): void {
    this.rbs.setDownloadScreen()
    this.api.findTask()
      .pipe(
        tap(res => this.throwResponesError(res)),
        map((res) => res.WRITEOFFMARKS.tasks.shift())
      )
      .subscribe(
        (res) => this.loadTaskWares(res),
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      )
  }

  private loadTaskWares(task: DocumentTask): void {
    if (!task) return

    this.store.task = task
    this.api.getTaskWares(task)
      .pipe(
        tap(res => this.throwResponesError(res)),
      )
      .subscribe(
        (res) => this.store.wares = res.data.wares,
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      )
  }


  /**
   * Создает новое задание списания марок.
   */
   public createTask(): void {
    this.rbs.setDownloadScreen()
    this.api.createTask()
      .pipe(
        tap(res => this.throwResponesError(res)),
      )
      .subscribe(
        (res) => this.loadTaskWares(res.data),
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      )
  }

  /**
   * Возвращает пользователя в главное меню (выбор задания).
   */
  public back(): void {
    if (this.store.task) {
      openDialogYesNo(this.dialog, 'Вернутся в меню?', 'Список марок сохранится, но документ останется открытым.')
      .subscribe(
        (answer) => {
          if (answer === true) this.router.navigate(['menu'])
        }
      )
      return
    }

    this.router.navigate(['menu'])
  }


  public completeTask(): void {
    this.api.setTaskStatus(this.store.task, TaskStatus.done)
      .pipe(
        tap(res => this.throwResponesError(res)),
      )
      .subscribe(
        (res) => this.store.clear(),
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      )
  }

  public onScan(value): void {
    this.changeOn({ value })
  }

  /**
   * Обрабатывает введенное пользователем значение штрихкода.
   * @param event данные события
   * @returns
   */
   public changeOn(event: any): void {
    if (!event.value) return

    this.rbs.setDownloadScreen()
    this.api.addMark(this.store.task, event.value)
    .pipe(
      tap(res => this.throwResponesError(res)),
    )
    .subscribe(
      (res) => this.store.wares = res.data.wares,
      (err) => this.flowError(err),
      () => this.rbs.finalScreen()
    )
  }

  /**
   * Удаляет из списания все марки указанного товара.
   * @param ware товар для удаления.
   */
  public delWare(ware: Ware): void {
    openDialogYesNo(this.dialog, 'Удалить товар?', `Все марки товара (${ware.code} - ${ware.name.trim()}) будут удалены из списания.`)
      .subscribe(
        (answer) => {
          if (!answer) return

          this.rbs.setDownloadScreen()
          this.api.delWare(this.store.task, ware)
            .pipe(
              tap(res => this.throwResponesError(res)),
            )
            .subscribe(
              (res) => this.store.wares = res.data.wares,
              (err) => this.flowError(err),
              () => this.rbs.finalScreen()
            )
        }
      )
  }

  public delMark(ware: Ware): void {
    if (!ware) return
    this.store.deleteWare = ware
    this.router.navigate(['delete-marks'], {relativeTo: this.route})
  }

  private throwResponesError(res) {
    if (res.error) throw new Error(res.mes);
  }

  /**
   * Вспомогательный метод для показа ошибки пользователю.
   * @param error текст ошибки для показа пользователю или объект с полем mes содержащий текст ошибки.
   */
  private flowError(error): void {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }

}
