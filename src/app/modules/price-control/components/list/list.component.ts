import { Component, ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PriceControlLocalService } from '../../services/price-control.service';
import { WaresService } from '../../../shared/services/wares.service';
import { TaskService } from '../../../shared/services/task.service';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';

@Component({
    selector: 'price-control-list',
    templateUrl: './list.component.html'
})
export class PriceControlListComponent implements OnInit {

    @ViewChild(AreYouSureComponent)
    areYouSureModalComponent: AreYouSureComponent;

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    _errorMsg: string;
    _successMsg: string;
    _header: string;
    _textBtn: string;
    _waresSet: any;

    constructor(
        private _router: Router,
        private _localService: PriceControlLocalService,
        private _waresService: WaresService,
        private _taskService: TaskService,
        private _route: ActivatedRoute
    ) {}

    private handleError(msg: string): void {
        this._errorMsg = msg;
        this.qpb.hideBar();
        this.rbs.finalScreen();
    }

    ngOnInit(): void {
        this.clearAlerts();
        this._header = 'Список отсканированного товара';
        this._textBtn = 'Вернуться к сканированию';
        this.takeWaresListFromServer();
    }

    private clearAlerts(): void {
      this._errorMsg = '';
      this._successMsg = '';
    }

    moveToScanComponent(): void {
        this._router.navigate(['scanner'], {relativeTo: this._route.parent});
    }

    private takeWaresListFromServer(): void {
      this.clearAlerts();
      this.qpb.showBar();

      this._waresService
          .getList(this._taskService.taskid)
          .subscribe(
              (res: any) => {
                  if (res.error === false) {
                      this._waresSet = res.data;
                  } else {
                      this._errorMsg = res.mes;
                  }
                  this.qpb.hideBar();
              },
              (err: any) => this.handleError(err)
          );
    }

    tryToCompliteInventory(): void {
        this.areYouSureModalComponent.open(
          '',
          'Вы хотите завершить задание?', '', '');
    }

    changeOn(event: any): void {
      if (event.value === true) {
        this.completeTask();
      }
    }

    private completeTask(): void {
        this.rbs.setDownloadScreen();

        this._taskService
            .completeTask(this._taskService.taskid)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._router.navigate(['menu'], {relativeTo: this._route.root});
                    } else {
                        this.handleError(res.mes);
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

    private removeWaresFromSet(wares: any): void {
        this._errorMsg = '';
        this.qpb.showBar();

        this._localService
            .removeWaresFromSet(wares)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._successMsg = res.mes;
                    } else {
                        this._errorMsg = res.mes;
                    }
                    this.qpb.hideBar();
                },
                (err: any) => this.handleError(err)
            );
    }
}
