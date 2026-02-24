import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../../shared/services/task.service';
import { WaresService } from '../../../shared/services/wares.service';
import { AreYouSureComponent } from '../../../shared/components/are-you-sure/are-you-sure.component';
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';

@Component({
    selector: 'inventory-list',
    templateUrl: './list.component.html'
})
export class InventoryListComponent implements OnInit {

    @ViewChild(AreYouSureComponent)
    areYouSureModalComponent: AreYouSureComponent;

    _errorMsg: string;
    _successMsg: string;
    _returnButtonText: string;
    private _header: string;
    _waresSet: any;
    private _tempWares: any;

    public ngOnInit(): void {
        this._errorMsg = '';
        this._returnButtonText = 'вернуться к сканированию';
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
        private rbs: RequestBlockScreenService,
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
        this._router.navigate(['scanner'], {relativeTo: this._route.parent});
    }

    private _getWaresSet(clearSuccessMsg = true): void {
        if (clearSuccessMsg === false) {
          this._errorMsg = '';
        } else {
          this.clearMsg();
        }

        this.rbs.setDownloadScreen();

        this._waresService
            .getList(this._taskService.taskid)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._waresSet = res.data;
                        this.rbs.finalScreen();
                    } else {
                        this._errorMsg = res.mes;
                        this.rbs.finalScreen();
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

    /**
     * Метод удаляет полностью номенклатуру из списка товаров в задании.
     */
    removeWaresFromTask(wares: any): void {
        this.clearMsg();
        this._tempWares = wares;
        this.areYouSureModalComponent.open(
            '',
            'Вы уверены, что хотите удалить позицию ' + wares.waresname + ' из списка?',
            wares.waresname );
    }

    private completeTask(): void {
        this.rbs.setDownloadScreen();

        this._taskService
            .completeTask(this._taskService.taskid)
            .subscribe(
                (res: any) => {
                    this._errorMsg = '';
                    if (res.error === false) {
                        this._router.navigate(['menu'], {relativeTo: this._route.root});
                    } else {
                        this._errorMsg = res.mes;
                        this.rbs.finalScreen();
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

    private deleteElementFromTable(): void {
      this._waresService.delFromTable(
          this._taskService.taskid,
          this._tempWares.waresid )
          .subscribe(
              (res: any) => {
                  if (res.error === false) {
                      this._successMsg = 'Позиция ' + this._tempWares.waresname + ' была удалена из списка';
                      this._getWaresSet(false);
                  } else {
                      this.handleError(res.mes);
                  }
              },
              (err: any) => this.handleError(err)
          );
    }

    tryToCompleteTask(): void {
      this.areYouSureModalComponent
          .open('',
                'Вы уверены, что хотите завершить задание?',
                '',
                'completeTask');
    }

    changeOn(event: any): void {
      if (event.value === true) {
        if (event.modificator === 'completeTask') {
            this.completeTask();
        } else {
            this.deleteElementFromTable();
        }
      }
    }
}
