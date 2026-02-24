import { Component, OnInit, EventEmitter, Output } from '@angular/core';

@Component({
    selector: 'complete-task-modal',
    templateUrl: './complete-task.component.html'
})
export class CompliteTaskModalComponent implements OnInit {

    @Output()
    event = new EventEmitter();

    _showWindow: boolean;

    public ngOnInit(): void {
        this._showWindow = false;
    }

    public open(): void {
        this._showWindow = true;
    }

    public close(): void {
        this._showWindow = false;
    }

    private ok(): void {
        this.event.emit({
                value: true
            });
        this._showWindow = false;
    }

    private cancel(): void {
        this._showWindow = false;
    }
}
