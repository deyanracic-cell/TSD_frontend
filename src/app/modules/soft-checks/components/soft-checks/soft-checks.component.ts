import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-soft-checks',
  templateUrl: './soft-checks.component.html',
  styleUrls: ['./soft-checks.component.css']
})
export class SoftChecksComponent implements OnInit {

  constructor(
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.router.navigate(['check-list'], {relativeTo: this.route.parent});
    }

  ngOnInit() {
  }

}
