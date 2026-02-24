import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { AlcoholInventoryLocalService } from '../../services/local.service';
import { TaskService } from '../../../shared/services/task.service';
import { NewTaskTypes } from '../../../../models/task-types.model';

@Component({
    selector: 'alcohol-inventory-start',
    templateUrl: './start.component.html'
})
export class AlcoholInventoryStartComponent {

    _errorMsg: string;
    private _commonUrl = 'alcoinventory';

    constructor(
        private _localService: AlcoholInventoryLocalService,
        private _taskService: TaskService,
        private _router: Router
    ) {}

    startInventory(): void {
        this._taskService
            .createTask(NewTaskTypes.alcoholInventory)
            .subscribe(
                (res: any) => {
                    this._errorMsg = '';
                    if (res.error === false) {
                        this._localService.taskid = res.taskid;
                        this._localService.tasknumber = res.tasknumber;
                        this._router.navigate(['/' + this._commonUrl + '/scanner']);
                    } else {
                        this._errorMsg = res.mes;
                    }
                },
                (err: any) => {
                    this._errorMsg = err;
                }
            );
    }
}
