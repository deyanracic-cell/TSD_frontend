import { Component, Input } from "@angular/core";

@Component({
    selector: 'preloader',
    templateUrl: './preloader.html'
})
export class PreloaderComponent {
    @Input() maxcnt: any;
}
