import { Component, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { DefaultService } from '../../../shared/services/default.service';
import { TaskService } from '../../../shared/services/task.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

@Component({
    selector: 'app-default-start',
    templateUrl: './start.component.html'
})
export class DefaultStartComponent {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    errorMsg: string;
    _textBtn: string;

    constructor(
        private _router: Router,
        private _localService: DefaultService,
        private _taskService: TaskService,
        private _route: ActivatedRoute
    ) {
        this.errorMsg = '';
        this._textBtn = 'Начать выполнение задания';
    }

    private handleError(msg: string): void {
        this.errorMsg = msg;
        this.rbs.finalScreen();
    }

    startNewTask(): void {
        this.errorMsg = '';
        this.rbs.setDownloadScreen();

        this._taskService
            .createTask(this._localService.tasktype)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._taskService.taskid = res.taskid;
                        this._taskService.tasknumber = res.tasknumber;
                        this._router.navigate(['site'], { relativeTo: this._route.parent});
                    } else {
                        this.errorMsg = res.mes;
                        this.rbs.finalScreen();
                    }
                },
                (err: any) => this.handleError(err)
            );
    }
}
