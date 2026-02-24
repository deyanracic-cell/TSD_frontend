import { Component, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../../shared/services/task.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { DefaultService } from '../../../shared/services/default.service';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';

@Component({
    selector: 'default-site',
    templateUrl: './site.component.html'
})
export class DefaultSiteComponent {

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    _errorMsg: string;
    _header: string;

    constructor(
        private _taskService: TaskService,
        private _router: Router,
        private _barcodeService: BarcodeService,
        private _route: ActivatedRoute,
        private _localService: DefaultService
    ) {
        this._errorMsg = '';
        this._header = 'Отсканируйте ШК местоположения';
    }

    private handleError(msg: string): void {
        this._errorMsg = msg;
        this.qpb.hideBar();
    }

    changeOn(event: any): void {
        this._errorMsg = '';
        this.qpb.showBar();

        this._barcodeService
            .identifyBarcode(event.value)
            .subscribe(
                (res: any) => {
                    if (res.error === false && res.barcodetype === NewBarcodeTypes.site) {
                        this.setMp(res.barcode);
                        this._taskService.name = res.data.sitename;
                        this._taskService.barcode = res.barcode;
                    } else {
                        this._errorMsg = 'Неверный тип штрихкода';
                        this.qpb.hideBar();
                    }
                },
                (err: any) => this.handleError(err)
            );
    }

    onScan(value) {
      this.changeOn({value})
    }

    private setMp(mp: string): void {
        this._taskService
            .setMp(mp, this._taskService.taskid)
            .subscribe(
                (res: any) => {
                    if (res.error === false) {
                        if (this._localService.tasktype === 'PROMOCHECK') {
                            this._router.navigate(['scanner-check'], {relativeTo: this._route.parent});
                        } else {
                            this._router.navigate(['scanner'], {relativeTo: this._route.parent});
                        }
                    } else {
                        this._errorMsg = res.mes;
                        this.qpb.hideBar();
                    }
                },
                (err: any) => this.handleError(err)
            );
    }
}
