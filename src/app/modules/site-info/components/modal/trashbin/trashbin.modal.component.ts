import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { SiteInfoService } from '../../../../shared/services/site-info.service';

@Component({
    selector: 'trashbin-modal',
    templateUrl: './trashbin.modal.component.html',
    styleUrls: ['./trashbin.modal.component.css']
})
export class TrashbinModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    public showWindow: boolean;
    _pallets: string[];
    _isEmpty: boolean;

    constructor(
        private _mpInfoResource: SiteInfoService
    ) {}

    ngOnInit(): any {
        this.showWindow = false;
        this._pallets = [];

        this.getListPalletsInTrashbin();
        this.checkEmpty();
    }

    private getListPalletsInTrashbin(): void {
        this._mpInfoResource
            .getTrashbin()
            .subscribe(
                (res: any) => this.handleTrashbin(res),
                (err: any) => console.error(err)
            );
    }

    private handleTrashbin(result: any): void {
        if (result.error === true) {
            this.changeOn.emit({
                value: result.mes
            });
        } else {
            this._pallets = result.pallets;
        }

        this.checkEmpty();
    }

    private checkEmpty(): void {
        if (this._pallets.length === 0) {
            this._isEmpty = true;
        } else {
            this._isEmpty = false;
        }
    }

    public open(): void {
        this.getListPalletsInTrashbin();
        this.showWindow = true;
    }

    close(): void {
        this.showWindow = false;
    }
}
