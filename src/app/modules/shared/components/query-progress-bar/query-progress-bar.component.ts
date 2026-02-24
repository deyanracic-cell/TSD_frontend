import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-query-progress-bar',
  templateUrl: './query-progress-bar.component.html',
  styleUrls: ['./query-progress-bar.component.css']
})
export class QueryProgressBarComponent implements OnInit {

  showProgressBar: boolean;

  constructor() { }

  ngOnInit() {
    this.showProgressBar = false;
  }

  showBar(): void {
    this.showProgressBar = true;
    this.hideFindElements();
  }

  hideBar(): void {
    this.showProgressBar = false;
    this.showFindElements();
  }

  private hideFindElements(): void {
    const findArray: HTMLCollectionOf<Element> = document.getElementsByTagName('find');

    if (findArray.length > 0) {
      for (let idx = 0; idx < findArray.length; idx++) {
        findArray[idx]['hidden'] = true;
      }
    }
  }

  private showFindElements(): void {
    const findArray: HTMLCollectionOf<Element> = document.getElementsByTagName('find');

    if (findArray.length > 0) {
      for (let idx = 0; idx < findArray.length; idx++) {
        findArray[idx]['hidden'] = false;
      }
    }
  }

}
