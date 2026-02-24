import {ChangeDetectorRef, Component, OnInit} from '@angular/core';

import { RequestBlockScreenService } from '../../services/request-block-screen.service';

@Component({
  selector: 'app-request-block-screen',
  templateUrl: './request-block-screen.component.html',
  styleUrls: ['./request-block-screen.component.css']
})
export class RequestBlockScreenComponent implements OnInit {

  showScreen: boolean;

  constructor(
    public localService: RequestBlockScreenService,
    private changeDetector: ChangeDetectorRef
  ) {
    this.showScreen = false;
  }

  ngOnInit() {
  }

  setDownloadScreen(): void {
    this.showScreen = true;
    this.localService.counter = 0;
    this.localService.maxCounter = 0;
    this.hideFindElement();
  }

  finalScreen(): void {
    this.showScreen = false;
    this.showFindElement();
  }

  get status(): boolean {
    return this.showScreen
  }

  private hideFindElement(): void {
    const findArray: HTMLCollectionOf<Element> = document.getElementsByTagName('find');

    if (findArray.length > 0) {
      for (let idx = 0; idx < findArray.length; idx++) {
        findArray[idx]['hidden'] = true;
      }
    }
  }

  private showFindElement(): void {
    const findArray: HTMLCollectionOf<Element> = document.getElementsByTagName('find');

    if (findArray.length > 0) {
      for (let idx = 0; idx < findArray.length; idx++) {
        findArray[idx]['hidden'] = false;
      }
    }
  }
  // get counter(): number { return this.localService.counter; }
  // set counter(value: number) { this.localService.counter = value; }
  //
  // get maxCounter(): number { return this.localService.maxCounter; }
  // set maxCounter(value: number) { this.localService.maxCounter = value; }

}
