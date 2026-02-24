import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-default',
  templateUrl: './default.component.html',
  styleUrls: ['./default.component.css']
})
export class DefaultComponent implements OnInit {

  errorMsg: string;

  constructor(
    private _router: Router,
    private _route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.errorMsg = '';

    this._route
        .queryParams
        .subscribe(
          (params: any) => this.moveToLogin(params),
          (err: any) => {
            this.errorMsg = err}
        );
  }

  private moveToLogin(params: Object = {}): void {
    if (params['qrcode'] !== undefined) {
      this._router.navigate(['login', params], {relativeTo: this._route.root});
    } else {
      this._router.navigate(['login'], {relativeTo: this._route.root});
    }
  }

}
