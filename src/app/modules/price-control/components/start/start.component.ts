import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { PriceControlLocalService } from '../../services/price-control.service';
import { TaskService } from '../../../shared/services/task.service';
import { NewTaskTypes } from '../../../../models/task-types.model';
import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

@Component({
    selector: 'price-control-start',
    templateUrl: './start.component.html'
})
export class PriceControlStartComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    _errorMsg: string;
    _textBtn: string;

    constructor(
        private _router: Router,
        private route: ActivatedRoute,
        private _localService: PriceControlLocalService,
        private _taskService: TaskService
    ) {}

    private handleError(msg: string): void {
        this._errorMsg = msg;
        this.rbs.finalScreen();
    }

    ngOnInit(): void {
        this._errorMsg = '';
        this._textBtn = 'Начать контроль цен и выкладки';
    }

    startNewTask(): void {
        this._errorMsg = '';
        this.rbs.setDownloadScreen();

        this._taskService
            .createTask(NewTaskTypes.priceControl)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._localService.taskid = res.taskid;
                        this._taskService.taskid = res.taskid;
                        this._router.navigate(['site'], {relativeTo: this.route.parent});
                    } else {
                        this.handleError(res.mes);
                    }
                },
                (err: any) => this.handleError(err)
            );
    }
}
