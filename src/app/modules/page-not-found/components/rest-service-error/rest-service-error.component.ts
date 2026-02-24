import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-rest-service-error',
  templateUrl: './rest-service-error.component.html',
  styleUrls: ['./rest-service-error.component.css']
})
export class RestServiceErrorComponent implements OnInit {

  error: Observable<string>;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.error = this.route.snapshot.queryParams['error'];
  }

  returnToMenu(): void {
    this.router.navigate(['menu'], {relativeTo: this.route.root});
  }

}
