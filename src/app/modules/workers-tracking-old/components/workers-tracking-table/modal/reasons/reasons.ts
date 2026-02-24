import {Component, OnInit, Output, EventEmitter} from '@angular/core';
import { TableService } from '../../../../services/table.service';

@Component({
  selector: 'app-reasons-modal',
  templateUrl: './reasons.html'
})
export class ReasonsModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _showWindow: boolean;
    private _reason: string;
     _reasonsList: any;

    ngOnInit(): void {
        this._showWindow = false;
        this._reasonsList = [];
    }

    constructor(
        private _tableService: TableService
    ) {}

    cancel() {
        this._showWindow = false;
    }

    setReason(): void {
        this._showWindow = false;
    }

    public open() {
        this._showWindow = true;
    }
}
