import {Component, OnInit, ViewChild} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {ActivatedRoute} from '@angular/router';
import {RequestBlockScreenComponent} from 'app/modules/shared/components/request-block-screen/request-block-screen.component';
import {RestService} from 'app/modules/shared/services/rest.service';
import {SystemMessageService} from 'app/modules/shared/services/system-message.service';
import {filter, map} from 'rxjs/operators';
import {ApiReceiptService} from '../../services/api-receipt.service';

import {CommonReceiptService} from '../../services/common.service';
import {StoreReceiptService} from '../../store/store-receipt.service';
import {TransitionModalComponent} from '../common/complete-modal/transition-modal.component';
import {JobStatus, JobType} from "../../../../models/jobs";


@Component({
  selector: 'start-menu',
  templateUrl: './start-menu.component.html',
  styleUrls: ['./start-menu.component.css']
})
export class StartMenuComponent implements OnInit {


  @ViewChild(RequestBlockScreenComponent)
  rbs: RequestBlockScreenComponent;

  constructor(
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private _rest: RestService,
    private sms: SystemMessageService,
    public store: StoreReceiptService,
    public apiServices: ApiReceiptService,
    public commonServices: CommonReceiptService
  ) {
  }

  ngOnInit() {
    this.getUserTasks();
    this.checkReceiptStatus()
  }

  flowError(error) {
    this.rbs.finalScreen();
    this.sms.systemErrorMessage = error.message || error;
  }

  subscribeGetUserTasks(res) {

    if (res.RECEIPTWARES && res.RECEIPTWARES.tasks[0]) {
      this.store.userTask = res.RECEIPTWARES.tasks[0]

      if (res.RECEIPTWARES.tasks[0].status === 'PERFORMED') {
        this.rbs.finalScreen();
        this.commonServices.redirect('order-confirmation-list', this.route)
      }
    }
    this.rbs.finalScreen();
  }

  getUserTasks() {
    this.rbs.setDownloadScreen()
    this.apiServices.getUserTasks(this._rest.auth.id)
      .pipe(filter((res) => this.commonServices.isReturnGeneralError(res)))
      .subscribe(
        (res) => this.subscribeGetUserTasks(res),
        (err) => this.flowError(err))
  }

  redirectToArrival(path: string) {
    this.commonServices.redirect(path, this.route)
  }

  startDialogForRedirect(path: string) {
    const dialogRef = this.dialog.open(TransitionModalComponent, {
      data: {
        message: "Вы уверены что хотите начать задание?",
        cancel: "Закрыть",
        submit: "Начать"
      },
    })
    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        res.submit === "Начать" ? this.commonServices.redirect(path, this.route) :
          this.commonServices.redirect(path, this.route)
      }
    })
  }

  public redirectToErrors() {
    this.commonServices.redirect('error-tasks', this.route)
  }

  private checkReceiptStatus(): void {
    this.apiServices
      .checkTaskStatus(this._rest.auth.id, JobType.receiptEnding, JobStatus.done)
      .pipe(
        map(res => {
          return res.data.filter(task => task.status === JobStatus.error)
        })
      )
      .subscribe(
        res => this.store.errorTasks = res,
        (error) => this.flowError(error)
      )
  }

}
