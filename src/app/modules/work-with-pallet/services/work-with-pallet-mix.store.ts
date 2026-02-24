import { Injectable } from '@angular/core';
import { WorkWithPalletService } from './work-with-pallet.service';
import { action, computed, observable } from 'mobx';
import {
  DirectionsStatusEnum,
  MixPalletDirectionModel,
  MixPalletModel,
  MixPalletSplitData, MixPalletWareModel
} from '../models/mix-pallet.model';
import { catchError, exhaustMap, finalize, map, switchMap, takeUntil, tap } from 'rxjs/operators';
import { forkJoin, of, Subject, timer } from 'rxjs';
import { SystemMessageService } from '../../shared/services/system-message.service';

@Injectable()
export class WorkWithPalletMixStore {

  @observable private pallets: {[key: string]: MixPalletModel} = {};
  @observable private palletsLoading = false;
  @observable private direction: MixPalletDirectionModel = null;
  @observable private directions: {[key: string]: MixPalletDirectionModel} = {};
  @observable private splitPallets: {[key: string]: MixPalletModel} = {};
  @observable private splitPallet: MixPalletModel = null;
  @observable private loading = false;
  @observable private waresChangeAfterSplit: {[barcode: string]: boolean} = {};
  @observable private haveSplitPallets = false;
  private splitData: {[key: string]: MixPalletSplitData[]} = null;

  get mixPalletSplitPermissions() {
    return this.service.permissions['mixPalletSplit'];
  }

  @computed get pallets$() {
    return Object.keys(this.pallets).reduce((acc, key) => {
      const pallet = this.pallets[key];
      if (!this.direction || pallet.palletDirections[this.direction.code]) {
        acc.push(pallet);
      }
      return acc;
    }, []).sort((a: MixPalletModel, b: MixPalletModel) => {
      if (b.splited) return 1;
      if (a.splited) return -1;
      if (b.placeName === 'Зона приемки') return 1;
      if (a.placeName === 'Зона приемки') return -1;
      if (b.placeName < a.placeName) return 1;
      if (b.placeName > a.placeName) return -1;
      return 0;
    });
  }

  pallet$(barcode: string) {
    return this.pallets[barcode];
  };

  @computed get palletsObj$() {
    return this.pallets;
  }

  @computed get splitPallets$() {
    return Object.keys(this.splitPallets).map(key => this.splitPallets[key]);
  }

  @computed get directions$() {
    return Object.keys(this.directions).map(key => this.directions[key]);
  }

  @computed get direction$() {
    return this.direction;
  }

  @computed get palletsLoading$() {
    return this.palletsLoading;
  }

  @computed get loading$() {
    return this.loading;
  }

  @computed get splitPallet$() {
    return this.splitPallet;
  }

  waresChangeAfterSplit$(barcode?: string) {
    return !!this.waresChangeAfterSplit[barcode || this.splitPallet.palletBarcode];
  }

  @computed get haveSplitPallets$() {
    return this.haveSplitPallets;
  }

  constructor(
    private service: WorkWithPalletService,
    private messenger: SystemMessageService,
  ) {}

  @action getPallets(schedule = 0, until$: Subject<any> = new Subject()) {
    if (!this.palletsLoading) {
      timer(0, schedule || null)
        .pipe(
          exhaustMap(() => {
            this.palletsLoading = true;
            return this.service.getMixPallets({userId: true})
              .pipe(finalize(() => this.palletsLoading = false))
          }),
          takeUntil(until$),
        )
        .subscribe(
          pallets => this.handlePallets(pallets),
          err => this.messenger.systemErrorMessage = err['message'] || err,
        );
    }
  }

  @action pickDirection(direction: MixPalletDirectionModel) {
    this.direction = direction;
  }

  @action getPalletWares(p: MixPalletModel) {
    if (this.pallets[p.palletBarcode]) {
      const pallet = this.pallets[p.palletBarcode];
      pallet.directionsStatus = DirectionsStatusEnum.LOADING;
      this.service.getMixPallet(pallet.palletBarcode)
        .pipe(finalize(() => pallet.directionsStatus = DirectionsStatusEnum.LOADED))
        .subscribe(({directions, wares, waresChangeAfterSplit}) => {
          this.waresChangeAfterSplit[pallet.palletBarcode] = waresChangeAfterSplit;
          this.handleGetPalletWares(pallet, directions, wares);
        });
    }
  }

  @action setSplitPallets(palletsBarcode: string[]) {
    this.splitPallets = palletsBarcode.reduce((acc, p) => {
      acc[p] = this.pallets[p];
      return acc;
    }, {});
    this.splitData = null;
  }

  @action cancelSplitPallets(palletsBarcode: string[]) {
    if (palletsBarcode.length) {
      this.palletsLoading = true;
      forkJoin(
        palletsBarcode.reduce((acc, barcode) => {
          const pallet = this.pallets[barcode];
          if (pallet && pallet.splited)
            acc.push(
              this.service.deleteMixPalletSplit(barcode)
                .pipe(tap(() => pallet.splited = false))
            );
          return acc;
        }, [])
      ).pipe(finalize(() => this.palletsLoading = false))
        .subscribe(
          () => this.pallets = {...this.pallets},
          err => this.messenger.systemErrorMessage = err['message'] || err,
        );
    }
  }

  @action printAndSplitPallets(printerGuid: string): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const palletsKey = Object.keys(this.splitPallets);
      if (palletsKey.length) {
        this.loading = true;
        forkJoin(
          palletsKey.map(key => {
            return this.splitData ?
              this.service.getMixPalletSplit(this.splitPallets[key].palletBarcode) :
              this.service.postMixPalletSplit(this.splitPallets[key].palletBarcode);
          })
        ).pipe(
          switchMap(data => {
            return forkJoin(palletsKey.map(key => this.service.postMixPalletDirectionPrint({
              printer: printerGuid,
              mixPallet: this.splitPallets[key].palletBarcode,
            }))).pipe(
              map(() => ({data, print: true})),
              catchError(err => of({data, print: false})),
            );
          }),
          finalize(() => {
            this.loading = false;
            resolve();
          }),
        ).subscribe(
          ({data, print}) => {
            let message = '';
            if (data) {
              this.splitData = data.reduce((acc, d, i) => {
                acc[palletsKey[i]] = d;
                return acc;
              }, {});
              message = 'Разделение паллет инициировано';
            }
            message += '. ' + (print ? 'Пакинг-лист отправлен на печать' : 'Не удалось отправить пакинг-лист на печать');
            this.messenger.systemInfoMessage = message;
          },
          err => this.messenger.systemErrorMessage = err['message'] || err,
        );
      }
    });
  }

  @action printPallets(palletBarcodes: string[], printerGuid: string): void {
    this.loading = true;
    forkJoin(palletBarcodes.map(barcode => this.service.postMixPalletDirectionPrint({
      printer: printerGuid,
      mixPallet: barcode,
    }))).pipe(finalize(() => this.loading = false))
      .subscribe(
        () => this.messenger.systemSuccessMessage = 'Пакинг-лист отправлен на печать',
        err => this.messenger.systemErrorMessage = err['message'] || err,
      );
  }

  @action printDirectionPallets(directionPalletsBarcodes: string[], printerGuid: string): void {
    this.loading = true;
    this.service.postMixPalletDirectionPrint({
      printer: printerGuid,
      mixPallet: this.splitPallet.palletBarcode,
      directionPallet: directionPalletsBarcodes,
    }).pipe(finalize(() => this.loading = false))
      .subscribe(
        () => this.messenger.systemSuccessMessage = 'Пакинг-лист отправлен на печать',
        err => this.messenger.systemErrorMessage = err['message'] || err,
      );
  }

  @action setSplitPallet(p: MixPalletModel) {
    this.splitPallet = p;
    if (this.splitPallet) {
      this.loading = true;
      // this.service.getMixPalletSplit(p.palletBarcode)
      //   .pipe(finalize(() => this.loading = false))
      //   .subscribe(data => {
      //     data.forEach(d => {
      //       if (this.splitPallet.palletDirections[d.directionCode]) {
      //         this.splitPallet.palletDirections[d.directionCode].activation = d.activation;
      //         this.splitPallet.palletDirections[d.directionCode].directionPallet = d.directionPallet;
      //       }
      //     })
      //   });
      forkJoin([
        this.service.getMixPalletSplit(p.palletBarcode),
        this.service.getMixPallet(p.palletBarcode),
      ]).pipe(finalize(() => this.loading = false))
        .subscribe(([data, {directions, wares}]) => {
          this.handleGetPalletWares(this.splitPallet, directions, wares);
          data.forEach(d => {
            if (this.splitPallet.palletDirections[d.directionCode]) {
              this.splitPallet.palletDirections[d.directionCode].activation = d.activation;
              this.splitPallet.palletDirections[d.directionCode].directionPallet = d.directionPallet;
            }
          });
        })
    }
  }

  @action activateDirectionPallet(directionPalletBarcode: string) {
    if (this.splitPallet) {
      const directionPallet = this.splitPallet.directions.find(d => d.directionPallet === directionPalletBarcode);
      if (directionPallet) {
        this.loading = true;
        this.service.postDirectionPalletActivation(this.splitPallet.palletBarcode, directionPalletBarcode)
          .pipe(
            finalize(() => this.loading = false)
          ).subscribe(
          () => directionPallet.activation = true,
          err => this.messenger.systemErrorMessage = err['message'] || err,
        );
        return;
      }
    }
    this.messenger.systemErrorMessage = 'Данного паллета нет в списке';
  }

  private handleGetPalletWares(pallet: MixPalletModel, directions: MixPalletDirectionModel[], wares: MixPalletWareModel[]): void {
    const directionWares = wares.reduce((acc, ware) => {
      if (!acc[ware.directionCode])
        acc[ware.directionCode] = [ware];
      else
        acc[ware.directionCode].push(ware);
      return acc;
    }, {});
    directions.forEach(direction => {
      if (pallet.palletDirections[direction.code]) {
        pallet.palletDirections[direction.code].waresCount = direction.waresCount;
        pallet.palletDirections[direction.code].wares = directionWares[direction.code] || [];
      }
    });
  }

  private handlePallets(pallets): void {
    const directions = {};
    let splitPallets = false;
    this.pallets = pallets.reduce((acc, pallet) => {
      if (!splitPallets && pallet.splited) splitPallets = true;
      pallet.palletDirections = pallet.directions.reduce((pdAcc, d) => {
        directions[d.code] = d;
        pdAcc[d.code] = d;
        return pdAcc;
      }, {});
      acc[pallet.palletBarcode] = pallet;
      return acc;
    }, {});
    this.directions = directions;
    this.haveSplitPallets = splitPallets;
  }
}
