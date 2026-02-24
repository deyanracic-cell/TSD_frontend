import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { TaskService } from '../../shared/services/task.service';
import { NewTaskTypes } from '../../../models/task-types.model';
import { PickingService } from '../services/picking.service';
import { QueryProgressBarComponent } from '../../shared/components/query-progress-bar/query-progress-bar.component';

@Component({
    templateUrl: './picking-goods.component.html',
})
export class PickingGoodsComponent implements OnInit {

    @ViewChild(QueryProgressBarComponent)
    qpb: QueryProgressBarComponent;

    errorMsg: string;

    constructor(
        private taskService: TaskService,
        private pickingService: PickingService,
        private router: Router,
        private route: ActivatedRoute
    ) {}

    ngOnInit(): void {
        this.errorMsg = '';
        this.taskService.typecode = NewTaskTypes.picking;
        this.pickingService.initService();
        this.pickingService.setDefaultMap();

        this.getVirtualPallet();
    }

    private getVirtualPallet(): void {
        this.qpb.showBar();

        this.pickingService
            .getVirtualPallet()
            .subscribe(
                (res: any) => this.handleGetVirtualPalletAnswer(res),
                (err: any) => this.setErrorMsg(err)
            );
    }

    private handleGetVirtualPalletAnswer(ans: any): void {
        if (ans.error === false) {
            this.pickingService.virtualPallet = {
                code: ans.palletCode,
                barcode: ans.palletBarcode
            };
            this.getOrderCode();
        } else {
            this.errorMsg = ans.mes;
            this.qpb.hideBar();
        }
    }

    private getOrderCode(): void {
        this.pickingService
            .getActiveOrder()
            .subscribe(
                (res: any) => this.handleGetOrderCodeAnswer(res),
                (err: any) => this.setErrorMsg(err)
            );
    }

    private handleGetOrderCodeAnswer(ans: any): void {
        if (ans.error === false) {
            this.pickingService.documentOrder = ans.data[0].Number;
            this.pickingService.barcodePA = ans.data[0].palletBarcode;
            this.pickingService.codePA = ans.data[0].palletCode;
            this.router.navigate(['create-route'], {relativeTo: this.route.parent});
        } else {
            this.router.navigate(['qr'], {relativeTo: this.route.parent});
        }
    }

    private setErrorMsg(err: string): void {
        this.errorMsg = err;
        this.qpb.hideBar();
    }
}
