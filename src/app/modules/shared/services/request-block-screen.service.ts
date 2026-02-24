import { Injectable } from '@angular/core';
import { Router, Event, NavigationEnd } from '@angular/router';
import { from, Observable } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable()
export class RequestBlockScreenService {

  private _showScreen = false;
  delay = 3000;
  private _showMessage = false;
  private timeout;
  private _counter: number;
  get counter(): number { return this._counter; }
  set counter(value: number) { this._counter = value; }

  private _maxCounter: number;
  get maxCounter(): number { return this._maxCounter; }
  set maxCounter(value: number) { this._maxCounter = value; }

  get showScreen() {
    return this._showScreen;
  }
  get showMessage() {
    return this._showMessage;
  }
  set showScreen(value) {
    this._showScreen = value;
    if (value) {
      this.timeout = setTimeout(() => this._showMessage = true, this.delay);
    } else {
      clearTimeout(this.timeout);
    }
  }

  constructor(
    private router: Router
  ) {
    this._counter = 0;
    this._maxCounter = 0;
    this.router.events.subscribe(
      (event: Event) => {
        if (event instanceof NavigationEnd) {
          this.showScreen = false;
        }
      }
    );
  }

  defaultSettings(): void {
    this._counter = 0;
    this._maxCounter = 0;
  }

  setDownloadScreen(delayMessage?): void {
    if (delayMessage) {
      this.delay = delayMessage;
    }
    this.showScreen = true;
  }

  finalScreen(): void {
    this.showScreen = false;
  }
}
