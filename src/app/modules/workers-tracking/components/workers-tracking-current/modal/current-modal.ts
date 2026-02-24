import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { ProxyService } from '../../../services/proxy.service';

@Component({
    selector: 'current-modal',
    templateUrl: './current-modal.html'
})
export class CurrentModalComponent implements OnInit {

    @Output()
    changeOn = new EventEmitter();

    _proxy = '';
    _showWindow: boolean;
    _user: any;
    private _code: string;

    constructor(
        private _proxyService: ProxyService
    ) {}

    ngOnInit(): any {
        this._showWindow = false;
    }

    addToProxy(x: string): void {
        this._proxy   += x.toString();
        this._code = this._proxy;
    }

    clearProxy(): void {
        this._proxy = '';
    }

    cancel() {
        this.clearProxy();
        this._showWindow = false;
    }

    public openWindow(x: any) {
        this._user = x;
        this._showWindow = true;
    }

    addProxy(): void {
        this._proxyService
            .addProxy(
                this._user.userId,
                this._code )
            .subscribe(
                (res: any) => {
                     this.changeOn.next({
                        code: this._user.userId,
                        proxy: this._proxy
                    });
                },
                (err: any) => {
                    console.error(err);
                }
            );
        this._showWindow = false;
    }
}
