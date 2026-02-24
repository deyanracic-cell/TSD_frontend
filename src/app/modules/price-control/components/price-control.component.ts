import { Component, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../shared/services/task.service';
import { NewTaskTypes } from '../../../models/task-types.model';
import { QueryProgressBarComponent } from '../../shared/components/query-progress-bar/query-progress-bar.component';
import {PriceControlLocalService} from "../services/price-control.service";

@Component({
    selector: 'app-price-control',
    templateUrl: './price-control.component.html'
})
export class PriceControlComponent implements OnInit {

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    errorMsg = '';

    constructor(
        private _router: Router,
        private _route: ActivatedRoute,
        private _taskService: TaskService,
        private _localService: PriceControlLocalService,
    ) {}

    private handleError(msg: string): void {
        this.errorMsg = msg;
        this.qpb.hideBar();
    }

    ngOnInit(): void {
        this.errorMsg = '';
        this.qpb.showBar();

        this._taskService
            .getExistingTask(NewTaskTypes.priceControl)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        this._taskService.taskid = res.taskid;
                        this._taskService.site = res.site;
                        if (!this._localService.selectedPrinter) {
                            this._router.navigate(['printer-selector'], {relativeTo: this._route.parent})
                        } else {
                            if (this._taskService.site.barcode === '') {
                                this._router.navigate(['site'], {relativeTo: this._route.parent});
                            } else {
                                this._router.navigate(['scanner'], {relativeTo: this._route.parent});
                            }
                        }
                    } else {
                        this._router.navigate(['start'], {relativeTo: this._route.parent});
                    }
                },
                (err: any) => this.handleError(err)
            );
    }
}
