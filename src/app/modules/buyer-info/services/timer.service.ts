import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Rx';

@Injectable()
export class TimerService {

  tic = 0;
  private timer: any;

  startTimer() {
    this.timer = Observable.timer(2000, 1000);
  }

  resetTimer() {
    this.timer.cancel();
  }

  getTimer() {
    return this.timer;
  }
}
