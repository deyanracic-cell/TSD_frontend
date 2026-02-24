import { Injectable } from '@angular/core';
import { Order, OrderWare, Picking } from '../interfaces/picking.interface';
import { AvailableOrder } from '../interfaces/available-order';
import { RouteOrders } from '../interfaces/route-orders.interface';
import { RouteItem } from '../interfaces/route-item.interface';
import { WareStatuses } from '../components/ware-statuses';
import { PickingZone } from '../interfaces/picking-zone.interface';
import { RouteRack } from '../interfaces/route-rack.interface';
import { RouteRackWare } from '../interfaces/route-rack-ware.interface';
import {RouterOrderAnalog} from "../interfaces/router-order-analog.interface";

@Injectable()
export class IShopStoreService {

  public picking: Picking;
  private _pickingRoute: RouteItem[];
  public pickingZones: PickingZone[];
  public availableOrders: AvailableOrder[];
  public selectedRack: RouteRack;
  public selectedZone: RouteItem;
  public noSiteWares: RouteRack;

  // Последнее просканированное значение, используется для сохранения исходной марки с GS1 символом, т.к. barcodeinfo в 1С его вырезает.
  lastScannedValue: string;

  get pickingRoute(): RouteItem[] {
    return this._pickingRoute;
  }

  set pickingRoute(route: RouteItem[]) {
    this._pickingRoute = route;
    // this.handleWareWithoutZones();

    // Обновляем данные выбранной зоны из данных маршрута.
    if (this.selectedZone) {
      this.selectedZone = this.pickingRoute.find(routeItem => routeItem.id === this.selectedZone.id)
    }

    // Обновляем данные выбранного стеллажа зоны.
    if (this.selectedZone && this.selectedRack) {
      this.selectedRack = this.selectedZone.racks.find(rack => rack.name === this.selectedRack.name)
    }
  }

  constructor() { }

  fillRouteData(routeData: RouteOrders): void {
    const noSiteRackName = 'Вне зон';

    this.pickingRoute = routeData.route;
    this.noSiteWares = {
      name: noSiteRackName,
      wares: routeData.noSite,
    }

    if (this.selectedRack && this.selectedRack.name === noSiteRackName) {
      this.selectedRack = this.noSiteWares;
    }
  }


  getCollectedWaresByOrder(order: Order): OrderWare[] {
    return order.orderWares.filter(ware => ware.status === WareStatuses.collected.code);
  }

  getAbsentWaresByOrder(order: Order): OrderWare[] {
    return order.orderWares.filter(ware => ware.status === WareStatuses.absent.code);
  }

   /**
   * Проверяет, являются ли стеллаж "отобранным".
   *
   * @param {RouteRack} rack - проверяемый стеллаж.
   * @returns {boolean} - возвращает true, если все товары на стеллажах отобраны, иначе false.
   */
   isRackCollected(rack: RouteRack): boolean {
    return this.getNotCollectedRackWares(rack).length === 0;
  }

  isRouteItemCollected(routeItem: RouteItem): boolean {
    return routeItem.racks.filter(rack => !this.isRackCollected(rack)).length === 0
  }

  getNotCollectedRackWares(rack: RouteRack): RouteRackWare[] {
    return rack.wares.filter(rackWare => rackWare.ware.status !== WareStatuses.collected.code);
  }

  getNoteCollectedRouteItemWares(routeItem: RouteItem) {
    return routeItem.racks.reduce((wares, rack) => [...wares, ...this.getNotCollectedRackWares(rack)], []);
  }

  getRouteItemWares(routeItem: RouteItem): RouteRackWare[] {
     return routeItem.racks.reduce((wares, rack) => [...wares, ...rack.wares], []);
  }

  getPickingByOrderId(orderId: string) {
    return this.picking.orders.filter(order => order.id === orderId).pop();
  }

  /**
   * Хардкодный костыль для получения ссылки на изображения ИМ.
   * @param ware данные товара для которого требуется изображение
   * @returns {string} ссылка на картинку
   */
  getImageUrl(ware: RouteRackWare|RouterOrderAnalog) {
      if (!ware.ware || !ware.ware.picture) {
        return ''
      }

      if (ware.ware.picture.startsWith('http')) {
        return ware.ware.picture;
      }

      return `https://shop.samberi.com${ware.ware.picture}`
  }

}
