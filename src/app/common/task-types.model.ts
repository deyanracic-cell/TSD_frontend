import { Injectable } from '@angular/core';

@Injectable()
export class TaskTypes {
    public alcoholInventory         = 'ALCOINVENTORY';          // Инвентаризация алкоголя
    public setPrice                 = 'PRFILL';                 // Установка ценников
    public universalDoc             = 'UDOC';                   // Универсальный документ
    public writeOff                 = 'WRITEOFF';               // Списание
    public rotation                 = 'ROTARY';                 // Ротация
    public workWithPallet           = 'PALL';                   // Работа с паллетами
    public checkCashbox             = 'CASHBOXCHECK';           // Проверка состояния касс
    public refillTask               = 'REFILL';                 // Пополнение
    public productTransfer          = 'PTRANSFER';              // Передача продукции в зал
    public __invent                 = 'INVENT';                 // Первичный пересчет
    public priceControl             = 'DISPRICES';              // Контроль цен реализации
    public inventory                = 'INVENTORY';              // Инвентаризация
    public extractshipmetncontrol   = 'EXTRACTSHIPMENTCONTROL'  // Извлечение из коробки

    public controllers: any = {
        active: 'active',
        create: 'create',
        complete: 'complete'
    };
}
