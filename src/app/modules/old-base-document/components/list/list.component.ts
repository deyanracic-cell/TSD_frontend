import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { TaskService } from '../../../shared/services/task.service';
import { WaresService } from '../../../shared/services/wares.service';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { DefaultService } from '../../../shared/services/default.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';
import { FilterScanedListWaresService } from "../../../shared/services/filter-scanned-list-wares.service";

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

    _errorMsg: string;
    _successMsg: string;
    _returnButtonText: string;
    private _header: string;
    _waresSet: any;
    private _tempWares: any;

    public ngOnInit(): void {
        this._errorMsg = '';
        this._returnButtonText = 'Вернуться к сканированию';
        this._header = 'Список отсканированных позиций';
        this._waresSet = [];
        this._tempWares = {};
        this._getWaresSet();
    }

    constructor(
        private _router: Router,
        private _taskService: TaskService,
        private _waresService: WaresService,
        private _route: ActivatedRoute,
        private _localService: DefaultService,
        private filterListWares: FilterScanedListWaresService
    ) {}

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
            this._tempWares.waresid,
            this._tempWares.shelfLife)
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
            .completeTask(this._taskService.taskid)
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
