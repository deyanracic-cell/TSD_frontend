import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

import { MenuService } from '../../../shared/services/menu.service';
import { UniversalDocService } from '../../../shared/services/universal-doc.service';
import { DefaultService } from '../../../shared/services/default.service';

@Component({
  selector: 'app-alternative-menu',
  templateUrl: './alternative-menu.component.html',
  styleUrls: ['./alternative-menu.component.css']
})
export class AlternativeMenuComponent implements OnInit {

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public menuService: MenuService,
    private defaultService: DefaultService
  ) { }

  ngOnInit() {
    if (!this.menuService.isExists) {
      this.router.navigate(['menu'], {relativeTo: this.route.root});
    }
  }

  openMenuItem(typecode: string, name: string) {
    this.menuService.lastTypecode = typecode.toUpperCase();

    if (UniversalDocService.isDesignedForDefault(typecode.toUpperCase())) {
      this.defaultService.tasktype = typecode.toUpperCase();
      this.router
          .navigate(['default'])
          .then(
            (res: any) => {
              try {
                window['Android'].executeMethod('setActionBarTitle', '', name, '');
              } catch (e) { }
            }
          );
    } else {
      this.router
          .navigate([typecode.toLowerCase()], { relativeTo: this.route.root})
          .then(
            (res: any) => {
              try {
                window['Android'].executeMethod('setActionBarTitle', '', name, '');
              } catch (e) { }
            })
          .catch(
            (err: any) => console.error(err)
          );
    }
  }

  swipe(event: any): void {
    this.menuService.alternativeUsage = false;
    this.router.navigate(['menu'], {relativeTo: this.route.root});
  }

}
