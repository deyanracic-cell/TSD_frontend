import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RequestBlockScreenComponent } from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from 'app/modules/shared/services/system-message.service';
import { tap } from 'rxjs/operators';
import { WriteOffMarksApiMockService } from '../../services/write-off-marks-api-mock.service';
import { WriteOffMarksApiService } from '../../services/write-off-marks-api.service';
import { WriteOffMarksStoreService } from '../../services/write-off-marks-store.service';

@Component({
  selector: 'app-delete-mark',
  templateUrl: './delete-mark.component.html',
  styleUrls: ['./delete-mark.component.css'],
  providers: [
    // {provide: WriteOffMarksApiService, useClass: WriteOffMarksApiMockService}
  ]
})
export class DeleteMarkComponent implements OnInit {

  @ViewChild(RequestBlockScreenComponent) rbs: RequestBlockScreenComponent;

  constructor(
    public store: WriteOffMarksStoreService,
    private router: Router,
    private route: ActivatedRoute,
    private sms: SystemMessageService,
    private api: WriteOffMarksApiService
  ) { }

  ngOnInit() {
    if (!this.store.deleteWare) {
      this.back()
    }
  }

  public back(): void {
    this.router.navigate(['../'], {relativeTo: this.route})
  }

  public onScan(value): void {
    this.changeOn({ value })
  }

  /**
   * Обрабатывает введенное пользователем значение марки.
   * @param event данные события
   * @returns
   */
   public changeOn(event: any): void {
    if (!event.value) return

    this.rbs.setDownloadScreen()
    this.api.delMark(this.store.task, this.store.deleteWare, event.value)
      .pipe(
        tap(res => this.throwResponesError(res))
      )
      .subscribe(
        (res) => this.store.wares = res.data.wares,
        (err) => this.flowError(err),
        () => this.rbs.finalScreen()
      )

  }

  public get quantityeMarks(): number {
    return this.store.wares
      .filter(item => item.code === this.store.deleteWare.code)
      .reduce((sum, item) => sum + item.quantity, 0)
  }

  private throwResponesError(res) {
    if (res.error) throw new Error(res.mes);
  }

  private flowError(error): void {
    this.sms.systemErrorMessage = String(error.mes || error);
    this.rbs.finalScreen();
  }

}
