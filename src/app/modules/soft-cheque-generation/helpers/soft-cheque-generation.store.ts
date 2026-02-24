import { Injectable } from '@angular/core';
import { action, observable, computed } from 'mobx';
import {Interface, InterfaceWare, Unit, User} from './soft-cheque-generation.models';
import { SoftChequeGenerationService } from '../services/soft-cheque-generation.service';
import {SoftChequeGenerationErrors} from './soft-cheque-generation.errors';
import {finalize} from 'rxjs/operators';

@Injectable()
export class SoftChequeGenerationStore {

  @observable interfaces: Interface[];
  @observable interface: Interface;
  @observable loading = false;
  @observable message: {text: string, type: MessageType};

  constructor(
    private service: SoftChequeGenerationService,
  ) {
  }

  @action getInterfaces() {
    this.loading = true;
    this.service.getInterfaces()
      .pipe(finalize(() => this.loading = false))
      .subscribe(
        res => this.interfaces = res.result.map(i => new Interface(i)),
        err => this.handleError(err)
      );
  }

  @action createInterface(name: string) {
    this.loading = true;
    this.service.createInterface(name)
      .pipe(finalize(() => this.loading = false))
      .subscribe(
        res => this.interfaces.push(new Interface(res.result)),
        err => this.handleError(err)
      );
    }

  @action deleteInterface(ifc: Interface) {
    this.loading = true;
    this.service.deleteInterface({interface: ifc.id})
      .pipe(finalize(() => this.loading = false)).subscribe(
        res => this.interfaces = this.interfaces.filter(i => i.id !== ifc.id),
        err => this.handleError(err)
      );
  }

  @action getInterface(getPictures = false) {
    if (!this.interface) {
      this.handleError(SoftChequeGenerationErrors.interfaceNotChoosen);
    } else {
      this.loading = true;
      this.service.getInterface({interface: this.interface.id})
        .pipe(finalize(() => this.loading = false))
        .subscribe(
          res => {
            this.setInterface(new Interface(res.result));
            if (getPictures) {
              this.getInterfaceWaresPicture();
            }
          },
              err => this.handleError(err)
        );
    }
  }

  @action setInterface(ifc: Interface) {
    if (!ifc) {
      this.interface = null;
    } else {
      const index = this.interfaces.findIndex(i => i.id === ifc.id);
      if (index < 0) {
        this.handleError(SoftChequeGenerationErrors.absentInterface);
      } else {
        this.interfaces[index] = ifc;
        this.interface = this.interfaces[index];
      }
    }
  }

  @action putInterfaceUser(barcode: string) {
    if (!this.interface) {
      this.handleError(SoftChequeGenerationErrors.interfaceNotChoosen);
    } else {
      this.loading = true;
      this.service.putInterfaceUser({interface: this.interface.id, barcode: barcode})
        .pipe(finalize(() => this.loading = false))
        .subscribe(
          res => this.interface.users.push(new User(res.result)),
          err => this.handleError(err)
        );
    }
  }

  @action deleteInterfaceUser(user: User) {
    if (!this.interface) {
      this.handleError(SoftChequeGenerationErrors.interfaceNotChoosen);
    } else {
      this.loading = true;
      this.service.deleteInterfaceUser({interface: this.interface.id, barcode: user.barcode})
        .pipe(finalize(() => this.loading = false))
        .subscribe(
          res =>
            res.result &&
            (this.interface.users =
                this.interface.users.filter(u => u.barcode === user.barcode)
            ),
          err => this.handleError(err)
        );
    }
  }

  @action putInterfaceWare(code: string) {
    if (!this.interface) {
      this.handleError(SoftChequeGenerationErrors.interfaceNotChoosen);
    } else {
      this.loading = true;
      this.service.putInterfaceWare(this.interface.id, code)
        .pipe(finalize(() => this.loading = false))
        .subscribe(
          res => this.interface.wares.push(new InterfaceWare(res.result)),
          err => this.handleError(err)
        );
    }
  }

  @action deleteInterfaceWare(interfaceWare: InterfaceWare) {
    if (!this.interface) {
      this.handleError(SoftChequeGenerationErrors.interfaceNotChoosen);
    } else {
      this.loading = true;
      this.service.deleteInterfaceWare(this.interface.id, interfaceWare.ware.code)
        .pipe(finalize(() => this.loading = false))
        .subscribe(
          res =>
            this.interface.wares = this.interface.wares
              .filter(iWare => iWare.ware.code !== interfaceWare.ware.code),
          err => this.handleError(err)
        );
    }
  }

  @action setInterfaceWareUnit(interfaceWare: InterfaceWare, unit: Unit) {
    if (!this.interface) {
      this.handleError(SoftChequeGenerationErrors.interfaceNotChoosen);
    } else {
      this.loading = true;
      let params: any = {interface: this.interface.id, code: interfaceWare.ware.code};
      params = unit.id ?
        {...params, unit: unit.id} :
        {...params, unit_name: unit.name, unit_ratio: unit.ratio};
      this.service.postInterfaceWareUnit(params)
        .pipe(finalize(() => this.loading = false))
        .subscribe(
        res => interfaceWare.unit = new Unit(res.result),
        err => this.handleError(err)
      );
    }
  }

  @action getInterfaceWaresPicture() {
    if (!this.interface) {
      this.handleError(SoftChequeGenerationErrors.interfaceNotChoosen);
    } else {
      this.loading = true;
      this.service.getPicturesUrls(this.interface.wares
        .map(ware => ware.ware.clearCode)
        .filter(code => code !== null)
      ).pipe(finalize(() => this.loading = false))
        .subscribe(
          res => this.interface.wares.forEach(
            ware =>
              res[parseInt(ware.ware.clearCode)] &&
              (ware.pictureUrl = res[parseInt(ware.ware.clearCode)])
          )
        );
    }
  }

  private handleError(text: string, type: MessageType = 'warn'): void {
    this.message = {text: text, type: type};
  }

  @computed get loading$() {
    return this.loading;
  }
  @computed get message$() {
    return this.message;
  }

  @computed get interfaces$() {
    return this.interfaces;
  }

  @computed get interface$() {
    return this.interface;
  }
}
