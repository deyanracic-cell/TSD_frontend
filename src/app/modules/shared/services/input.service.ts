import { Injectable } from '@angular/core';
import { Subject } from 'rxjs/Subject';
import { RequestBlockScreenService } from './request-block-screen.service';
import { CalculatorService } from './calculator.service';

@Injectable()
export class InputService {
  private _buffer = '';
  private _isWriting: boolean;
  private _obs$: Subject<string>;
  private clbListener: Function;
  public isScanner: boolean;
  private hiddenInput: any;
  public deviceInfo: {SDK: number, brand: string, model: string, UID: string}
  public unsubscribe: Function = Function();
  private devices = ['SHT3X-4G', 'PM75', 'TC21'];
  private brands = ['SUPOIN', ];
  private isInputEv: boolean;

  constructor(
    private rbs: RequestBlockScreenService,
    private calculatorService: CalculatorService,
  ) {
    this.isScanner = false;
    this._obs$ = <Subject<string>>new Subject();

    if (window['Android']) {
      this.deviceInfo = JSON.parse((window["Android"].getDeviceModel()));
      console.log("deviceInfo", this.deviceInfo);

      this.isInputEv = (
        this.deviceInfo.SDK > 24
        || this.devices.includes(this.deviceInfo.model)
        || this.brands.includes(this.deviceInfo.brand)
      )

      if (this.isInputEv) {
        this.createInput();
      }
    }
    document.addEventListener("keyup", event => (
      event.keyCode === 13
      && document.activeElement["blur"]
      && document.activeElement["blur"]()
    ));
  }

  private get block(): boolean {
    return !this.rbs.showScreen && !this.calculatorService.opened;
  }

  public subscribe(clb: Function) {
    if (window['Android']) {
      this.clbListener = clb;
      let eventName = "keypress";
      let listener = this.sendInput.bind(this);
      let obj = document;

      if (this.isInputEv) {
        eventName = "input";
        obj = this.hiddenInput;
        listener = (e: any) => {
          if (this.block) {
            let { data: barcode } = e;
            console.log("barcode", this.hiddenInput.value)
            barcode = barcode || this.hiddenInput.value;
            this.hiddenInput.value = "";

            // Для терминала PM75 при установке режима Clipboard (KEYCODE_PASTE) необходимо очищать преффикс.
            if (e && e.inputType === 'insertFromPaste' && barcode.slice(0, 1) === '!') {
              barcode = barcode.slice(1);
            }

            this.clbListener(barcode);
          }
        }
      }
      obj.addEventListener(eventName, listener);
      this.unsubscribe = () => obj.removeEventListener(eventName, listener);
    }
    else {
      setTimeout(() => {
        let fnd: any = document.getElementsByClassName('scan-event-input');
        fnd = fnd[fnd.length - 1];
        const listener = (event) => {
          if (event.target !== fnd && !~["number", "text", "date", "input"].indexOf(event.target.type)) {
            fnd && fnd.focus();
          }
        };
        window.addEventListener('keypress', listener);
        this.unsubscribe = () => window.removeEventListener('keypress', listener);
      }, 1000);

    }
  }

  public sendInput(event: KeyboardEvent): void {
    if (this.block) {
      // Посимвольный ввод
      if (this._isWriting === false) {
        this._buffer = '';
      }

      if (this._isWriting) {
        event.preventDefault();
      }

      if (event.keyCode === 33) {
        this._isWriting = true;
        this.isScanner = true;
      }
      else if (this._isWriting === true && event.keyCode !== 13) {
        if (event.key === undefined) {
          this._buffer += String.fromCharCode(event.keyCode);
        }
        else {
          this._buffer += event.key;
        }
      }
      else if (event.keyCode === 13 && this._buffer.length > 0) {
        this._isWriting = false;
        this.clbListener(this._buffer);
      }
    }
  }

  public createInput() {
    this.hiddenInput = <HTMLInputElement> document.createElement('input');
    this.hiddenInput.type = 'checkbox';
    this.hiddenInput.setAttribute('style', 'position: absolute; left: -9000px;');
    this.hiddenInput.setAttribute('id', 'hiddenInput')
    document.body.appendChild(this.hiddenInput);

    const onKeyDown = (e: any) => {
      if (["input", "text", "number"].includes((<any>document.activeElement).type)) {
        return;
      }

      this.hiddenInput.focus();
      this.hiddenInput.type = 'text';

    }
    const onKeyUp = (e: any) => {
      this.hiddenInput.blur();
      this.hiddenInput.type = 'checkbox';
    }

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
  }
}
