import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-alcohol-trust-acceptance',
  templateUrl: './trust-acceptance.component.html',
  styleUrls: ['./trust-acceptance.component.css'],
})
export class TrustAcceptanceComponent implements OnInit {

  constructor(private router: Router,
              private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.router.navigate(['active'], {relativeTo: this.route.parent})
  }

}
