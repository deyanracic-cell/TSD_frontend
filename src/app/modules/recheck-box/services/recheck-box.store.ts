import { Box, Ware } from "../models/recheck-box.models";
import { Injectable, Type } from "@angular/core";
import { observable, action, runInAction } from "mobx";
import { Observable } from "rxjs";

@Injectable()
export class RecheckBoxStore {
  @observable activeScreen: Type<any>
  @observable box: Box
  @observable message: {text: string, type: MessageType}
  @observable recheckBoxWares: boolean = false
  @observable loading: boolean = false
  private _loadingMap = new Map()

  @action setRecheckBoxWares(value: boolean) {
    this.recheckBoxWares = value
  }

  @action setActiveScreen(screen: Type<any>) {
    this.activeScreen = screen
  }

  @action loadingOn(name: string = Math.random().toString()): () => void {
    this._loadingMap.set(name, true)
    const loadingOff = () => {
      this._loadingMap.delete(name)
      runInAction(() => this.loading = !!this._loadingMap.size)
    }
    setTimeout(loadingOff, 15000)
    this.loading = !!this._loadingMap.size
    return loadingOff
  }

  @action clearLoading() {
    this._loadingMap = new Map()
    this.loading = false
  }

  @action setActiveBox(barcode: string, wares: Object[]) {

    if(this.box && this.box.barcode !== barcode) {
      this.setRecheckBoxWares(false);
    }
    
    let _wares: Ware[] = []
    wares.forEach(bware => {
      let _ware = new Ware({
        expectedCount: 0,
        unitCount: bware["count"],
        waresCode: bware["code"],
        waresName: bware["name"],
        recheck: false,
        unitName: "шт",
      });
      let compound = bware["compound"]
      let compoundAlcohol = !!(compound && compound.length)
      if (compoundAlcohol) {
        compound.forEach(
          cware => cware.count = (cware.count || cware.alcoMarks.length) / _ware.unitCount
        )
      }
      _ware.updateInfo({
        compound,
        compoundAlcohol,
        alcohol: true,
      });
      _ware.boxInfo.push({
        barcode,
        count: bware["count"],
      });
      if (!_ware.compoundAlcohol) {
        _ware.setAlcoMarks(bware["alcoMarks"]);
      }
      _wares.push(_ware);
    });
    this.box = new Box(barcode, _wares);
    console.log("activeBox", this.box);
  }

  @action clearBox() {
    this.box = null
  }

  request<T>(fn: () => Observable<T>, clbAction:(ans: Object) => void, clbErr:(err: Error) => void = null) {
    const loadingOff = this.loadingOn();
    const clbActionWrapper = (x: Object) => {
      try {
        clbAction(x);
      }
      catch(e) {
        this.handleMessage(e);
        clbErr && clbErr(e);
      }
    }

    fn().subscribe(
      clbActionWrapper,
      e => {
        clbErr && clbErr(e);
        this.handleMessage(e);
        loadingOff();
      },
      () => loadingOff()
    )
  }

  @action handleMessage(error: string|Error, type: MessageType = 'warn') {
    this.message = {
      text: error instanceof Error ? error.message : error,
      type: type
    };
    if(type === 'warn') {
      console.error(error)
    }
    else {
      console.info(this.message.text)
    }
  }

  
}