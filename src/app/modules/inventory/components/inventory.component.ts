import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../shared/services/task.service';
import { NewTaskTypes } from '../../../models/task-types.model';
import { InventoryLocalService } from '../services/inventory.service';
import { QueryProgressBarComponent } from '../../shared/components/query-progress-bar/query-progress-bar.component';

@Component({
    selector: 'app-inventory',
    templateUrl: './inventory.component.html'
})
export class InventoryComponent implements OnInit {

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    _errorMsg: string;

    public ngOnInit(): void {
        this._errorMsg = '';
        this.getExistingTask();
    }

    constructor(
        private _taskService: TaskService,
        private _router: Router,
        private _inventoryService: InventoryLocalService,
        private route: ActivatedRoute
    ) {}

    private handleError(msg: string): void {
        this._errorMsg = msg;
        this.qpb.hideBar();
    }

    private getExistingTask(): void {
        this.qpb.showBar();

        this._taskService
            .getExistingTask(NewTaskTypes.inventory)
            .subscribe(
                (res: any) => this.handleGetExistingTaskAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleGetExistingTaskAnswer(ans: Object): void {
        this._errorMsg = '';

        if (ans['error'] === true) {
            this._router.navigate(['start'], {relativeTo: this.route.parent});
        } else {
            this._inventoryService.taskid = ans['taskid'];
            this._taskService.taskid = ans['taskid'];
            this._taskService.tasknumber = ans['tasknumber'];
            this._taskService.site = ans['site'];

            if (this._taskService.site.barcode === '') {
                this._router.navigate(['site'], {relativeTo: this.route.parent});
            } else {
                this._router.navigate(['scanner'], {relativeTo: this.route.parent});
            }
        }
    }
}
