import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { RequestBlockScreenComponent } from '../../../shared/components/request-block-screen/request-block-screen.component';

import { PickingService } from '../../services/picking.service';

@Component({
    templateUrl: './create-route.component.html'
})
export class PickingGoodsCreateRouteComponent implements OnInit {

    @ViewChild(RequestBlockScreenComponent)
    rbs: RequestBlockScreenComponent;

    errorMsg: string;

    private firstTrying: boolean;

    constructor(
        private pickingService: PickingService,
        private route: ActivatedRoute,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.errorMsg = '';
        this.firstTrying = true;

        this.getOrderWaresSet();
    }

    private getOrderWaresSet(): void {
        this.rbs.setDownloadScreen();

        this.pickingService
            .get()
            .subscribe(
                (res: any) => this.handleGetOrderWaresSetAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleError(mes: string): void {
        this.errorMsg = mes;
        this.rbs.finalScreen();
    }

    private handleGetOrderWaresSetAnswer(ans: Object): void {
        if (ans['error'] === false) {
            if (ans['Data'].length === 0 && this.firstTrying) {
                this.addOrderTo1S();
            } else if (ans['Data'].length === 0) {
                this.router.navigate(['complete-task'], {relativeTo: this.route.parent});
            } else {
                this.pickingService.createMapper(ans['Data']);
                if (this.pickingService.activeMap === null) {
                    this.router.navigate(['complete-task'], {relativeTo: this.route.parent});
                } else {
                    this.router.navigate(['pallet'], {relativeTo: this.route.parent});
                }
            }
        } else {
            this.handleError(ans['mes']);
        }
    }

    private addOrderTo1S(): void {
        this.pickingService
            .add()
            .subscribe(
                (res: any) => this.handleAddOrderTo1SAnswer(res),
                (err: any) => this.handleError(err)
            );
    }

    private handleAddOrderTo1SAnswer(ans: Object): void {
        this.firstTrying = false;
        if (ans['error'] === false) {
            this.getOrderWaresSet();
        } else {
            this.errorMsg = ans['mes'];
            this.rbs.finalScreen();
        }
    }
}
