import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { TaskService } from '../../../shared/services/task.service';
import { WaresService } from '../../../shared/services/wares.service';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { DefaultService } from '../../../shared/services/default.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { SystemMessageService } from "../../../shared/services/system-message.service";
import { DocumentsService } from "../../../shared/services/documents.service";
import { SetDateModuleComponent } from '../../../shared/components/set-date-module/set-date-module.component';
import { forwardRef } from '@angular/core';
import {FilterScanedListWaresService} from "../../../shared/services/filter-scanned-list-wares.service";

@Component({
    selector: 'default-list',
    templateUrl: './list.component.html',
    styleUrls: ['./list.component.scss']
})
export class DefaultListComponent implements OnInit {

    @ViewChild(AreYouSureComponent)
    areYouSureModalComponent: AreYouSureComponent;

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    @ViewChild(forwardRef(() => SetDateModuleComponent))
    setDateComponent: SetDateModuleComponent;

    _errorMsg: string;
    _successMsg: string;
    _returnButtonText: string;
    _setDateButtonText: string;
    private _header: string;
    _waresSet: any;
    private _tempWares: any;
    finalTime: string;
    dateEdit: any;
    UTCdate: number;
    flagEdit: boolean;

    public ngOnInit(): void {
        this._errorMsg = '';
        this._returnButtonText = 'Вернуться к сканированию';
        this._setDateButtonText = 'Задать время документу';
        this._header = 'Список отсканированных позиций';
        this.document.currentTime = "Время не заданно   "
        this._waresSet = [];
        this._tempWares = {};
        this._getWaresSet();
        this.dateEdit = new Date();
        if (this._route.snapshot['_routerState']['url'] === '/mbcorrection/list') {
          this.getDateTask('MBCORRECTION');
        } else if (this._route.snapshot['_routerState']['url'] === '/ebcorrection/list') {
          this.getDateTask('EBCORRECTION');
        } else {
          this.sms.systemErrorMessage = "Нету доступного типа задания"
        }
        this.flagEdit = false;
    }

    constructor(
        private _router: Router,
        private _taskService: TaskService,
        private _waresService: WaresService,
        private _route: ActivatedRoute,
        private _localService: DefaultService,
        private sms: SystemMessageService,
        public document: DocumentsService,
        private filterListWares: FilterScanedListWaresService,
    ) {}

  protected getDateTask(tasktype: string): void {
    this.rbs.setDownloadScreen();
    this._taskService
      .getExistingTask(tasktype)
      .subscribe(
        (res: any) => this.handleGetExistingTaskAnswer(res, tasktype),
        (err: any) => this.handleError(err)
      );
  }

  private handleGetExistingTaskAnswer(ans: Object, tasktype: string): void {
    if (ans['error'] === false) {
      this._taskService.endTime = ans["endtime"];
      this._taskService.createTime = ans["createtime"];
      if (this._taskService.endTime.split("T")[1] === "00:00:00") {
        this.document.currentDate = this._taskService.createTime.split("T")[0];
        this.document.currentTime = this._taskService.createTime.split("T")[1];
        this.finalTime = this._taskService.createTime.split("T")[1];
      } else {
        this.document.currentDate = this._taskService.endTime.split("T")[0];
        this.document.currentTime = this._taskService.endTime.split("T")[1];
        this.finalTime = this._taskService.endTime.split("T")[1];
      }
      this.rbs.finalScreen();
    }
  }

  private handleError(msg: string): void {
        this._errorMsg = msg;
        this.rbs.finalScreen();
    }

  private clearMsg(): void {
        this._successMsg = '';
        this._errorMsg = '';
    }

    goToScan(): void {
        if (this._localService.tasktype === 'PROMOCHECK') {
            this._router.navigate(['scanner-check'], {relativeTo: this._route.parent});
        } else {
            this._router.navigate(['scanner'], { relativeTo: this._route.parent});
        }
    }

    private _getWaresSet(clearSuccessMsg = true): void {
        if (clearSuccessMsg === false) {
          this._errorMsg = '';
        } else {
          this.clearMsg();
        }
        this.getList();
    }

    private getList(): void {
        this.rbs.setDownloadScreen();

        this._waresService
            .getList(this._taskService.taskid)
            .subscribe(
                (res: any) => {
                    if (!res.error) {
                        this._waresSet = res.data.sort((a, b) => {
                            if (a.waresname > b.waresname) {
                                return 1;
                            }
                            if (a.waresname < b.waresname) {
                                return -1;
                            }
                            return 0;
                        });
                      if (this._waresSet.length > 0 && this.filterListWares.waresCodesList.length > 0) {
                        this._waresSet = this.filterListWares.filterWaresList(this._waresSet, this.filterListWares.waresCodesList)
                      }
                    } else {
                        this._errorMsg = res.mes;
                    }
                    this.rbs.finalScreen();
                },
                (err: any) => this.handleError(err)
            );
    }

    /**
     * Метод удаляет полностью номенклатуру из списка товаров в задании.
     */
    private removeWaresFromTask(wares: any): void {
        this.clearMsg();
        this._tempWares = wares;
        this.areYouSureModalComponent.open(
          '',
          '',
          wares.waresname,
          'removeFromTask' );
    }

    tryToCompleteTask(): void {
      this.areYouSureModalComponent.open(
        '',
        'Вы уверены, что хотите завершить задание?', '',
        'completeTask' );
    }

    private removeFromTask(): void {
        this.rbs.setDownloadScreen();

        this._waresService.delFromTable(
            this._taskService.taskid,
            this._tempWares.waresid)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._successMsg =
                            'Позиция ' +
                            this._tempWares.waresname +
                            ' была удалена из списка';
                        this.filterListWares.delCodeWare(this._tempWares.waresid)
                        this._getWaresSet(false);
                    } else {
                        this._errorMsg = res.mes;
                        this.rbs.finalScreen();
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

    private completeTask(): void {
        this.rbs.setDownloadScreen();
        this._taskService
            .completeTask(this._taskService.taskid, this.document.currentDate + "T" + this.document.currentTime)
            .subscribe(
                (res: any) => {
                    this._errorMsg = '';
                    if (res.error === false) {
                        this.filterListWares.waresCodesList = []
                        this._router.navigate(['menu'], {relativeTo: this._route.root});
                    } else {
                        this._errorMsg = res.mes;
                        this.rbs.finalScreen();
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

  openWindowSetDate() {
    this.setDateComponent.openSetDate();
  }

    changeOn(event: any): void {
      if (event.modificator === 'removeFromTask') {
        if (event.value === true) {
            this.removeFromTask();
        }
      } else if (event.modificator === 'completeTask') {
        if (event.value === true) {
            this.completeTask();
        }
      }
    }
}
