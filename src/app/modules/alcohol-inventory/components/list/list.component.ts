import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { DeleteAllMarksOnWaresComponent } from './modal/delete-all-marks-on-wares/delete-all-marks-on-wares.component';
import { CompliteTaskModalComponent } from './modal/complete-task/complete-task.component';
import { AlcoholInventoryLocalService } from '../../services/local.service';
import { NewAlcoholInventoryService } from '../../services/alcohol-inventory.service';
import { TaskService } from '../../../shared/services/task.service';

@Component({
    templateUrl: './list.component.html'
})
export class AlcoholInventoryListComponent implements OnInit {

    @ViewChild(DeleteAllMarksOnWaresComponent)
    deleteAllMarksOnWaresComponent: DeleteAllMarksOnWaresComponent;

    @ViewChild(CompliteTaskModalComponent)
    completeTaskModalComponent: CompliteTaskModalComponent;

    _waresSet: any;
    _header: string;
    _errorMsg: string;
    _successMsg: string;
    private _commonUrl = 'alcoinventory';

    public ngOnInit(): void {
        this._header = 'Список отсканированного алкоголя';
        this._waresSet = [];
        this.clearMsg();
    }

    constructor(
        private _router: Router,
        private _alcInvService: NewAlcoholInventoryService,
        private _localService: AlcoholInventoryLocalService,
        private _taskService: TaskService,
        private _route: ActivatedRoute
    ) {
        _localService.setToDefault();
        this.getWaresSet();
    }

    private clearMsg(): void {
        this._errorMsg = '';
        this._successMsg = '';
    }

    goToScanComponent(): void {
        this._router.navigate(['scanner'], {relativeTo: this._route.parent});
    }

    /**
     * Метод возвращает список отсканированного алкоголя и количество марок
     * на каждой позиции.
     */
    private getWaresSet(): void {
        this.clearMsg();
        this._alcInvService
            .getAllWaresAndMarksInfoFromTask(this._localService.taskid)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._waresSet = res.data;
                    } else {
                        this._errorMsg = res.mes;
                    }
                },
                (err: any) => {
                    this._errorMsg = err;
                }
            );
    }

    openModalDeleteAllMarksComponent(wares: any) {
        this.deleteAllMarksOnWaresComponent.open(wares);
    }

    compliteInventory(): void {
        this.openModalAreYouSure();
    }

    private openModalAreYouSure(): void {
        this.completeTaskModalComponent.open();
    }

    private deleteAllMarksOnThisWares(waresid: number): void {
        this.clearMsg();
        this._alcInvService
            .deleteAllMarksOnWares(
                this._localService.taskid,
                waresid )
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._successMsg = res.mes;
                        this.getWaresSet();
                    } else {
                        this._errorMsg = res.mes;
                    }
                },
                (err: any) => {
                    this._errorMsg = err;
                }
            );
    }

    /**
     * Метод завершает инвентаризацию и перенаправляет роутер
     * в меню.
     */
    private completeInventoryTask(): void {
        this.clearMsg();
        this._taskService
            .completeTask(this._localService.taskid)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this.checkErrorBottles();
                        this._router.navigate(['menu'], {relativeTo: this._route.root});
                    } else {
                        this._errorMsg = res.mes;
                    }
                },
                (err: any) => {
                    this._errorMsg = err;
                }
            );
    }

    /**
     * Метод проверяет есть ли повторяющиеся акцизы в закрываемом задании.
     * Проверка идет по всем созданным заданиям в 1С.
     */
    private checkErrorBottles(): void {
        console.log('method check either or not exist error bottles');
    }

    /**
     * Метод обрабатывает отказ/принятие команды с модального окна
     * на запрос об удалении всех акцизный марок на номенклатуре
     * в задании.
     * @param event
     */
    onDeleteAllMarksOnWares(event: any): void {
        if (event.value === true) {
            this.deleteAllMarksOnThisWares(event.code);
        }
    }

    changeOnAreYouSure(event: any): void {
        if (event.value === true) {
            this.completeInventoryTask();
        }
    }
}
