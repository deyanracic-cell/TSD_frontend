import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-workers-tracking',
    templateUrl: './workers-tracking.component.html'
})

export class WorkersTrackingComponent implements OnInit {
    _today: any;
    _yesterday: any;

    private dateToString(date: any) {
        const d = date.getDate();
        const m = date.getMonth() + 1;
        const y = date.getFullYear();

        return (d < 10 ? '0' : '') + d + '.' + (m < 10 ? '0' : '') + m + '.' + y;
    }

    constructor(
        private _router: Router,
        private route: ActivatedRoute
    ) {}

    public ngOnInit(): void {
        const curDate = new Date();
        this._today = this.dateToString(curDate);
        const prevDate =  new Date(curDate.valueOf() - 24 * 60 * 60 * 1000);
        this._yesterday = this.dateToString(prevDate);
    }

    goToCurrentStateComponent(): void {
        this._router.navigate(['current'], { relativeTo: this.route });
    }
    goToTableStateComponent(): void {
        this._router.navigate(['table'], { relativeTo: this.route });
    }
    goToPlanStateComponent(): void {
        this._router.navigate(['plan'], { relativeTo: this.route });
    }
}
