import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { fromEventPattern } from 'rxjs/observable/fromEventPattern';
import { timer } from 'rxjs/observable/timer';

@Injectable()
export class IdleService {
  private idle: number;
  private timer: any;
  private events: Array<any> = [];
  private listener: any;
  private observer: any;
  private defaultEvents: Array<any> = [
    'keydown',
    'click',
    'contextmenu',
    'touchstart',
    'touchmove',
  ];

  onRefresh: () => void

  constructor() { }

  init(
    idle: number, 
    events: string[] = null, 
    onRefresh: () => void = null,
  ): Observable<any> {
    this.idle = idle * 1000;
    this.events = events || this.defaultEvents;
    this.onRefresh = onRefresh;
    return Observable.create(obs => this.start(obs));
  }

  private start(obs: any): void {
    this.observer = obs;
    if (this.idle > 0) {
      this.listener = fromEventPattern(this.addHandler.bind(this)).subscribe(() => this.refresh());
      this.setTimer();
    } else {
      this.observer.error('Invalid idle timeout');
    }
  }

  private setTimer(): void {
    this.timer = timer(this.idle).subscribe(() => this.end());
  }

  private addHandler(handler): void {
    for (const event of this.events) {
      document.addEventListener(event, handler);
    }
  }

  private refresh(): void {
    this.timer.unsubscribe();
    this.setTimer();
    this.onRefresh && this.onRefresh();
  }

  private end(): void {
    this.destroy();
    this.observer.next();
    this.observer.complete();
  }

  destroy(): void {
    if (this.timer) {
      this.timer.unsubscribe();
    }
    if (this.listener) {
      this.listener.unsubscribe();
    }
  }

}
