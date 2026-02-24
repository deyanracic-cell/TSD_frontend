import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../../shared/services/task.service';
import { NewTaskTypes } from '../../../../models/task-types.model';
import { Subscription } from 'rxjs/Subscription'
import { SystemMessageService } from '../../../shared/services/system-message.service'
import { RequestBlockScreenService } from '../../../shared/services/request-block-screen.service';

@Component({
    selector: 'inventory-start',
    templateUrl: './start.component.html'
})
export class InventoryStartComponent implements OnInit, OnDestroy {

    private _subIds: Array<Subscription>

    constructor(
        private _taskService: TaskService,
        private _router: Router,
        private route: ActivatedRoute,
        private msgService: SystemMessageService,
        private rbs: RequestBlockScreenService
    ) {}

    private handleError(errMes: string): void {
        this.msgService.systemErrorMessage = errMes
        this.rbs.finalScreen()
    }

    public ngOnInit(): void {
        this._subIds = []
        this.msgService.clearMessages();
    }

    ngOnDestroy(): void {
        for (const id of this._subIds) {
            id.unsubscribe()
        }
        this._subIds = []
    }

    startInventory(): void {
        this.msgService.clearMessages()
        this.rbs.setDownloadScreen();

        const id = this._taskService
            .createTask(NewTaskTypes.inventory)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._taskService.taskid = res.taskid;
                        this._taskService.tasknumber = res.tasknumber;
                        this._router.navigate(['site'], {relativeTo: this.route.parent});
                    } else {
                        this.handleError(res.mes)
                        this._taskService.taskid = 12345;
                        this._router.navigate(['inventory'], {relativeTo: this.route.root});
                    }
                },
                (err: any) => this.handleError(err)
            );

        this._subIds.push(id)
    }
}
