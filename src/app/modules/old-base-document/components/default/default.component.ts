import { Component, ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { DefaultService } from '../../../shared/services/default.service';
import { TaskService } from '../../../shared/services/task.service';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

@Component({
    selector: 'app-default',
    templateUrl: './default.component.html'
})
export class BaseComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    private _errorMsg = '';

    constructor(
        private _router: Router,
        private route: ActivatedRoute,
        private _taskService: TaskService,
        private _localService: DefaultService
    ) {}

    ngOnInit(): void {
        this._errorMsg = '';
        this.getExistingTask(this._localService.tasktype);
    }

    private handleError(msg: string): void {
        this._errorMsg = msg;
        this.rbs.finalScreen();
    }

    /**
     * Метод проверяет, существует ли уже задание определенного тасктайпа.
     * @param {string} tasktype - тип задания из TaskTypes
     */
    protected getExistingTask(tasktype: string): void {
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
            this._taskService.taskid = ans['taskid'];
            this._taskService.site = ans['site'];
            this._taskService.tasknumber = ans['tasknumber'];
            this._localService.tasktype = tasktype;
            if (this._taskService.site.barcode == null) {
                this._router.navigate(['site'], {relativeTo: this.route.parent});
            } else {
                if (this._localService.tasktype === 'PROMOCHECK') {
                    this._router.navigate(['scanner-check'], {relativeTo: this.route.parent});
                } else {
                    this._router.navigate(['scanner'], {relativeTo: this.route.parent});
                }
            }
        } else {
            this._router.navigate(['start'], {relativeTo: this.route.parent});
        }
    }

    protected initComponent(textStartBtn: string): void {
      this._localService.textStartBtn = textStartBtn;
    }
}
