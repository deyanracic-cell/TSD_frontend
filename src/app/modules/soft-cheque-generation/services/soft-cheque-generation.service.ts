import { Injectable } from '@angular/core';
import { RestService } from '../../shared/services/rest.service';
import { UrlModels } from '../../../models/urls.model';
import { Observable } from 'rxjs';
import {
  ApiResponse,
  BoolResponse,
  InterfaceResponse,
  InterfacesResponse,
  InterfaceWareResponse, SoftChequeResponse,
  UnitResponse,
  UnitsResponse,
  UserResponse
} from '../helpers/soft-cheque-generation.response';
import { map } from 'rxjs/operators';
import {SoftChequeWareInterface, Ware} from '../helpers/soft-cheque-generation.models';
import {Presets} from '../../../common/presets';
import {HttpHeaders} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class SoftChequeGenerationService {

  constructor(
    private restService: RestService
  ) { }

  get userId() {
    return this.restService.auth.id;
  }
  get userIdParams() {
    return {user_id: this.userId};
  }

  getInterfaces(): Observable<InterfacesResponse> {
    return this.restService
      .get(UrlModels.apiSoftChequeGenerationInterfaces, {barcode: this.restService.auth['barcode'], ...this.userIdParams})
      .pipe(
        map(this.handleError)
      );
  }

  getInterface(params: {interface: string}): Observable<InterfaceResponse> {
    return this.restService
      .post(
        UrlModels.apiSoftChequeGenerationInterfaceAction,
        {...params, ...this.userIdParams}
        )
      .pipe(map(this.handleError));
  }

  createInterface(name: string): Observable<InterfaceResponse> {
    return this.restService
      .post(UrlModels.apiSoftChequeGenerationInterface, {name: name, ...this.userIdParams})
      .pipe(map(this.handleError));
  }

  deleteInterface(params: {interface: string}): Observable<BoolResponse> {
    return this.restService
      .delete(UrlModels.apiSoftChequeGenerationInterfaceAction,
        {...params, ...this.userIdParams})
      .pipe(map(this.handleError));
  }

  putInterfaceUser(params: {interface: string, barcode: string}): Observable<UserResponse> {
    return this.restService
      .put(
        UrlModels.apiSoftChequeGenerationInterfaceUser,
        {...params, ...this.userIdParams}
        )
      .pipe(map(this.handleError));
  }

  deleteInterfaceUser(params: {interface: string, barcode: string}): Observable<BoolResponse> {
    return this.restService
      .delete(UrlModels.apiSoftChequeGenerationInterfaceUser, {...params, ...this.userIdParams})
      .pipe(map(this.handleError));
  }

  putInterfaceWare(interface_id: string, ware_code: string): Observable<InterfaceWareResponse> {
    return this.restService.put(UrlModels.apiSoftChequeGenerationInterfaceWare, {
      interface: interface_id,
      code: ware_code,
      ...this.userIdParams
    }).pipe(map(this.handleError));
  }

  deleteInterfaceWare(interface_id: string, ware_code: string): Observable<BoolResponse> {
    return this.restService.delete(UrlModels.apiSoftChequeGenerationInterfaceWare, {
      interface: interface_id,
      code: ware_code,
      ...this.userIdParams
    }).pipe(map(this.handleError));
  }

  getUnits(): Observable<UnitsResponse> {
    return this.restService.get(UrlModels.apiSoftChequeGenerationUnits).pipe(map(this.handleError));
  }

  postInterfaceWareUnit(params: {
    interface: string,
    code: string,
    unit: string,
  }|{
    interface: string,
    code: string,
    unit_name: string,
    unit_ratio: string,
  }): Observable<UnitResponse> {
    return this.restService.post(
      UrlModels.apiSoftChequeGenerationInterfaceWareUnit,
      {...params, ...this.userIdParams}
    ).pipe(map(this.handleError));
  }

  postInterfaceCheque(
    interface_id: string,
    wares: SoftChequeWareInterface[]): Observable<SoftChequeResponse> {
    return this.restService.post(
      UrlModels.apiSoftChequeGenerationInterfaceCheque,
      {
        interface: interface_id,
        wares: wares,
        ...this.userIdParams
      }).pipe(map(this.handleError));
  }

  getPicturesUrls(codes: string[]): Observable<{[code: string]: string}> {
    return this.restService
      .post('/shop-samberi/local/ajax/getImagesUrlByIds.php',{ids: codes})
      .pipe(map(response => {
        if (!response || response === 'null') {
          throw new Error('Не удалось получить картинки')
        }
        return response;
      }));
  }

  private handleError(response: ApiResponse): ApiResponse|never {
    if (response.error) {
      throw new Error(response.message);
    }
    return response;
  }
}
