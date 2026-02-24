import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../shared/services/task.service';
import { NewTaskTypes } from '../../../models/task-types.model';
import { AlcoholInventoryLocalService } from '../services/local.service';

@Component({
    selector: 'app-alcohol-inventory',
    templateUrl: './alcohol-inventory.component.html'
})
export class AlcoholInventoryComponent implements OnInit {

    errorMsg: string;

    constructor(
        private _taskService: TaskService,
        private _router: Router,
        private route: ActivatedRoute,
        private _localService: AlcoholInventoryLocalService
    ) {}

    public ngOnInit(): void {
        this.errorMsg = '';

        this.getExistingTask();
    }

    private getExistingTask(): void {
        this._taskService
            .getExistingTask(NewTaskTypes.alcoholInventory)
            .subscribe(
                (res: any) => this.handleGetExistingTask(res),
                (err: any) => this.errorMsg = err
            );
    }

    private handleGetExistingTask(ans: Object): void {
        this.errorMsg = '';
        if (ans['error'] === true) {
            this._router.navigate(['start'], {relativeTo: this.route.parent});
        } else {
            this._localService.taskid = ans['taskid'];
            this._localService.tasknumber = ans['tasknumber'];
            this._router.navigate(['scanner'], {relativeTo: this.route.parent});
        }
    }
}
