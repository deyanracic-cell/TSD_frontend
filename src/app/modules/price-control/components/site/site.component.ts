import { Component, ViewChild, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { TaskService } from '../../../shared/services/task.service';
import { BarcodeService } from '../../../shared/services/barcode.service';
import { NewBarcodeTypes } from '../../../../models/barcode-types.model';
import { QueryProgressBarComponent } from '../../../shared/components/query-progress-bar/query-progress-bar.component';

@Component({
    selector: 'price-control-mp',
    templateUrl: './site.component.html'
})
export class PriceControlSiteComponent implements OnInit {

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    _errorMsg: string;
    _header: string;

    constructor(
        private _taskService: TaskService,
        private _router: Router,
        private route: ActivatedRoute,
        private _barcodeService: BarcodeService
    ) {}

    private handleError(msg: string): void {
        this._errorMsg = msg;
        this.qpb.hideBar();
    }

    ngOnInit(): void {
        this._errorMsg = '';
        this._header = 'Отсканируйте ШК местоположения';
    }

    changeOn(event: any): void {
        this._errorMsg = '';
        this.qpb.showBar();

        this._barcodeService
            .identifyBarcode(event.value)
            .subscribe(
                (res: any) => this.handleChangeOnAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    onScan(value) {
      this.changeOn({value})
    }

    private handleChangeOnAnswer(ans: Object): void {
        if (ans['error'] === false && ans['barcodetype'] === NewBarcodeTypes.site) {
            this.setMp(ans['barcode']);
            this._taskService.name = ans['data'].sitecode;
            this._taskService.barcode = ans['barcode'];
        } else {
            this.handleError('Неверный тип штрихкода');
        }
    }

    private setMp(mp: string): void {
        this._taskService
            .setMp(mp, this._taskService.taskid)
            .subscribe(
                (res: any) => this.handleSetMpAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleSetMpAnswer(ans: Object): void {
        if (ans['error'] === false) {
            this._router.navigate(['printer-selector'], {relativeTo: this.route.parent});
        } else {
            this.handleError(ans['mes']);
        }
    }
}
