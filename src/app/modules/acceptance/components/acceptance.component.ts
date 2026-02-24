import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
    templateUrl: './acceptance.component.html'
})
export class AcceptanceComponent {

    constructor(
        private router: Router,
        private route: ActivatedRoute
    ) {
        this.router.navigate(['scanner'], {relativeTo: this.route.parent});
    }
}
