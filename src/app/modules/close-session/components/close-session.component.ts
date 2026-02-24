import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { MenuService } from '../../shared/services/menu.service';
import { RestService } from 'app/modules/shared/services/rest.service';

@Component({
    selector: 'app-close-session',
    templateUrl: './close-session.component.html',
})
export class CloseSessionComponent {
    constructor(
        private _router: Router,
        private _menuService: MenuService,
        private _activatedRoute: ActivatedRoute,
        private _restService: RestService

    ) {
        // this.clearCookie();
        _menuService.isExists = false;
        _router.navigate(['login'], {relativeTo: this._activatedRoute.root});
    }

    private clearCookie(): void {
      const cookies = document.cookie.split(';');

      for (let i = 0; i < cookies.length; i++) {
          const cookie = cookies[i];
          const eqPos = cookie.indexOf('=');
          const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
          document.cookie = name + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT';
      }

      this._restService.clearAuth();
    }
}
