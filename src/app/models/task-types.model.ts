import { Injectable } from '@angular/core';

@Injectable()
/**
 * Типы заданий в 1С.
 * Констроллер для урла newApiTasks.
 */
export class NewTaskTypes {
    public static alcoholInventory                      = 'ALCOINVENTORY';                      // Инвентаризация алкоголя
    public static setPrice                              = 'PRFILL';                             // Установка ценников
    public static universalDoc                          = 'UDOC';                               // Универсальный документ
    public static writeOff                              = 'WRITEOFF';                           // Списание
    public static rotation                              = 'ROTARY';                             // Ротация
    public static workWithPallet                        = 'PALL';                               // Работа с паллетами
    public static checkCashbox                          = 'CASHBOXCHECK';                       // Проверка состояния касс
    public static refillTask                            = 'REFILL';                             // Пополнение
    public static productTransfer                       = 'PTRANSFER';                          // Передача продукции в зал
    public static __invent                              = 'INVENT';                             // Первичный пересчет
    public static priceControl                          = 'DISPRICES';                          // Контроль цен реализации
    public static inventory                             = 'INVENTORY';                          // Инвентаризация
    public static promoCheck                            = 'PROMOCHECK';                         // Проверка акций
    public static picking                               = 'PICKING';                            // Отборка товара
    public static freePallet                            = 'FREEPALLET';                         // Приемка товара
    public static palletInventory                       = 'PALLETINVENTORY';                    // Инвентаризация паллет
    public static messageSPVS                           = 'MESSAGESPVS';                        // Сообщение СПВС
    public static shipmentControl                       = 'SHIPMENTCONTROL';                    // Контроль отгрузки
    public static receipt                               = 'RECEIPT';                            // Алкоприемка
    public static reconciliation                        = 'RECONCILIATION';                     // Выверка состава паллет
    public static extractshipmetncontrol                = 'EXTRACTSHIPMENTCONTROL';             // Извлечение из коробки
    public static reconciliationextractedpositions      = 'RECONCILIATIONEXTRACTEDPOSITIONS';   // Выверка извлеченных позиций
    public static stagingKegs                           = 'CONNECTTAP'                          // Постановке кеги на кран
    public static draftBeerLabelPrint                   = 'DRAFTBEERSALE'                       // Печать этикеток драфтового
    public static simpleInventory                       = 'SIMPLEINVENTORY'                     // Инвентаризация простая
    public static simpleInventoryBasedBalance           = 'SIMPLEINVENTORYOFOPERBAL'
    public static receiptRecalculation                  = 'RECEIPTRECALCULATION'                // Выверка принятой паллеты РЦ

    public static controllers: any = {
        active:   'active',
        create:   'create',
        complete: 'close',
        site:     'site',
        alcomark: 'alcomark'
    };
}
