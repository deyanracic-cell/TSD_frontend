import {Location} from '@angular/common';
import {Injectable} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';

@Injectable()
export class NavigatorService {

  constructor(
    private location: Location,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  public goBack() {
      this.location.back();
  }

  public goBackToSelectDoc(): void {
    this.router.navigate(["/productionrelease"], {
      relativeTo: this.route,
    });
  }

  public backToMenu(): void {
    this.router.navigate(["/menu"], {
      relativeTo: this.route,
    });
  }
}
