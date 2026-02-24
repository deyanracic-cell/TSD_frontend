import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute, ParamMap } from '@angular/router';
import 'rxjs/add/operator/switchMap'
import { Location } from '@angular/common'

import { CartService } from '../../services/cart.service'

@Component({
  selector: 'app-barcode-screen',
  templateUrl: './barcode-screen.component.html',
  styleUrls: ['./barcode-screen.component.css']
})
export class BarcodeScreenComponent implements OnInit {

  barcode: string

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public cartService: CartService,
    private location: Location
  ) { }

  ngOnInit() {
    this.barcode = ''

    this.route.paramMap.switchMap(
      (params: ParamMap) => {
        return params.get('barcode')
      }
    ).subscribe(
      (res: string) => this.barcode += res
    )
  }

  return(): void {
    // this.router.navigate(['check-list'], {relativeTo: this.route.parent})
    this.location.back()
  }

}
