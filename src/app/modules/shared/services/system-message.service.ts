import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material';
import { SystemMessageFormationComponent } from '../components/system-message-formation/system-message-formation.component';

@Injectable()
export class SystemMessageService {
  duration = 10000;

  private _systemErrorMessage: string;
  get systemErrorMessage(): string      { return this._systemErrorMessage; }
  set systemErrorMessage(value: string) {
    const audio = new Audio('../../../assets/sounds/error_sound.mp3');
    audio.load();
    audio.play();
    window.navigator.vibrate([
      100, 30, 100, 30, 100, 200, 200, 30, 200, 30, 200, 200, 100, 30, 100, 30, 100
    ]);
    if (value.length > 0) {
      this.snackBar.open(value, 'Ок', {
        verticalPosition: 'top',
        duration: this.duration,
        panelClass: 'custom-mat-background-warn',
      });
    }
  }

  set systemErrorMessageKegs(value: string) {
    const audio = new Audio('../../../assets/sounds/error_sound.mp3');
    audio.load();
    audio.play();
    window.navigator.vibrate([
      100, 30, 100, 30, 100, 200, 200, 30, 200, 30, 200, 200, 100, 30, 100, 30, 100
    ]);
    if (value.length > 0) {
      value = value.replace(/¶/g, '<br>');
      this.snackBar.openFromComponent(SystemMessageFormationComponent, {
        data: { message: value },
        verticalPosition: 'top',
        duration: this.duration,
        panelClass: 'custom-mat-background-warn'
      });
    }
  }

  private _systemErrorMessageWares: string;
  get systemErrorMessageWares(): string      {
    const audio = new Audio('../../../assets/sounds/error_sound.mp3');
    audio.load();
    audio.play();
    window.navigator.vibrate([
      100, 30, 100, 30, 100, 200, 200, 30, 200, 30, 200, 200, 100, 30, 100, 30, 100
    ]);
    this.snackBar.open("Колличество товара в документе равно нулю", 'Ок', {
      verticalPosition: 'top',
      duration: this.duration,
      panelClass: 'custom-mat-background-warn',
    });
    return this._systemErrorMessageWares;
  }

  private _systemSuccessMessage: string;
  get systemSuccessMessage(): string      { return this._systemSuccessMessage; }
  set systemSuccessMessage(value: string) {
    if (value.length > 0) {
      this.snackBar.open(value, 'Ок', {
        verticalPosition: 'top',
        duration: this.duration,
        panelClass: 'custom-mat-background-accent',
      });
    }
  }

  private _systemInfoMessage: string;
  get systemInfoMessage(): string      { return this._systemInfoMessage; }
  set systemInfoMessage(value: string) {
    if (value.length > 0) {
      this.snackBar.open(value, 'Ок', {
        verticalPosition: 'top',
        duration: this.duration,
      });
    }
  }

  private _systemWarningMessage: string;
  get systemWarningMessage(): string      { return this._systemWarningMessage; }
  set systemWarningMessage(value: string) {
    if (value.length > 0) {
      this.snackBar.open(value, 'Ок', {
        verticalPosition: 'top',
        duration: this.duration,
        panelClass: 'custom-mat-background-orange',
      });
    }
  }

  constructor(
    public snackBar: MatSnackBar,
  ) {
    this.clearMessages();
  }

  clearMessages(): void {
    this.snackBar.dismiss();
  }

  /**
   * Method define error is in sending answer -> error msg output.
   * @param ans answer from server
   */
  isError(ans: any): boolean {
    if (ans['error'] === true) {
      this.systemErrorMessage = ans['mes'];
      return true;
    } else if (ans['errMsg'] !== null && ans['errMsg'] !== '' && ans['errMsg'] !== undefined) {
      this.systemErrorMessage = ans['errMsg'];
      return true;
    } else if (ans['error'] === false) {
      this.systemSuccessMessage = ans['mes'];
      return false;
    }
  }

}
