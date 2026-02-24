import * as _ from "lodash";
import { TaskStatus } from "app/models/task-status";
import { ShipmentControlError, typesError } from "./shipmentcontrol.exceptions";


export class AlcoMark {

  type: "mark" | "mark2018"
  /**
   * Марка
   */
  mark: string;
  /**
   * Серийный номер
   */
  serialNumber: string;
  /**
   * Подтвержденно
   */
  confirm: boolean = false;
  /**
   * Проверка на наличие всех данных
   */
  get complete() {
    return Boolean(
      this.confirm 
      && this.mark 
      && (this.type === "mark2018" || !!this.serialNumber)
    );
  }
  /**
   * Код товара
   */
  waresCode: string;
  /**
   * Дата розлива
   */
  dateOfManufacture: string;

  /**
   * Выбранная алкомарка
   */
  selected: boolean = false;

  constructor({
    confirm,
    mark, 
    serialNumber, 
    dateOfManufacture, 
    waresCode, 
    type }:{
      confirm?:boolean,
      mark,
      serialNumber,
      dateOfManufacture,
      waresCode,
      type?
    }) 
  {
    [
      this.mark, this.serialNumber, 
      this.dateOfManufacture, this.waresCode, 
      this.type, this.confirm
    ] = [
      mark, serialNumber, 
      dateOfManufacture, waresCode,
      type || "mark", confirm || false
    ];
  }
}


export interface IDocs {
  num: string;
  date: Date;
  type: "shipment"|"order";
  guid: string;
  partnerName: string;
  ttnDate: Date;
  ttnNum: string;
}

/**
 * Документы для завершения
 */
export interface IDocsForComplete {
  name:string; 
  guid:string;
}

/**
 * Документы отгрузки
 */
export class Docs implements IDocs {

  /**
   * Номер документа
   */
  num: string;
  /**
   * Дата создания
   */
  date: Date;
  /**
   * Тип документа
   */
  type: "shipment"|"order";
  /**
   * Идентификатор
   */
  guid: string;
  partnerName: string
  ttnDate: Date
  ttnNum: string
  selected: boolean = false;

  toggle() {
    this.selected = !this.selected;
  }

  constructor({ num, date, type, guid, partnerName, ttnDate, ttnNum }) {
    [
      this.num, 
      this.date, 
      this.type, 
      this.guid,
      this.partnerName,
      this.ttnDate,
      this.ttnNum
    ] = [
      num, 
      new Date(date),
      type,
      guid,
      partnerName,
      new Date(ttnDate),
      ttnNum
    ];
  }
}


export interface IParther {
  name: string;
  code: string;
  docsCount: number;
}


/**
 * Контрагент 
 */
export class Parther implements IParther {
  /**
   * наименование контрагента
   */
  name: string;
  /**
   * код контрагента
   */
  code: string;
  /**
   * количество документов поставщика, ожидающих обработки
   */
  docsCount: number;

  constructor({ name, code, docsCount }:IParther) {
    [this.name, this.code, this.docsCount] = [name, code, docsCount];
  }
}


/**
 * Паллета
 */
export interface IPallet {
  /**
   * штрих-код палеты
   */
  barcode: string;
  /**
   * название единицы принятого на палету товара
   */
  unitName: string;
  /**
   * кол-во единиц товара на палете
   */
  unitCount: number;
}


/**
 * Тип принимаемаемого товара из 1c
 */
export interface IWare {
  expectedCount: number;
  recheck: boolean;
  unitCount: number;
  unitName: string; 
  waresCode: string;
  waresName: string;
  pallets: IPallet[]
}

/**
 * Составной алкоголь из 1с
 */
export interface ICompoundWare {
  code: string;
  count: number;
  name: string;
}

/**
 * Составной алкоголь
 */
export class CompoundWare implements ICompoundWare {
  
  code: string;
  count: number;
  name: string;
  alcoMarks: AlcoMark[] = [];
  seleted: boolean = false;

  constructor({ code, count, name }: ICompoundWare) {
    [this.code, this.count, this.name] = [code, count, name];
  }

  get complete() {
    return this.alcoMarks.filter(({ complete }) => complete).length === this.count;
  }

}

/**
 * Принимаемые товары
 */
export class Ware implements IWare {

  /**
   * количество товара ожидающего приемки по обрабатываемым документам;
   */
  expectedCount: number;
  /**
   * Паллеты
   */
  pallets: IPallet[];
  /**
   * флаг повторной приемки товара, если данный флаг установлен в значение true, 
   * то по товару требуется проводить приемку со сканированием серийного номера (DataMatrix);
   */
  recheck: boolean;  
  /**
   * количество принятого товара в базовых единицах
   */
  unitCount: number;
  /**
   * Алкомарки
   */
  alcoMarks: AlcoMark[] = [];
  /**
   * Состав составного алкоголя
   */
  private compound: CompoundWare[] = [];

  getCompound(): { 
    code: string, name: string, 
    dateOfManufacture: Date, selected: boolean, complete: boolean 
  }[] {
    let compound = [];
    this.compound.forEach(w => {
      for(let i = 0; i < w.count; i++) {
        compound.push(
          { 
            code: w.code,
            name: w.name,
            dateOfManufacture: w.alcoMarks[i] && new Date(w.alcoMarks[i].dateOfManufacture),
            seleted: w.alcoMarks[i] && w.alcoMarks[i].selected,
            complete: w.alcoMarks[i] && w.alcoMarks[i].complete
          }
        )
      }
    });
    return compound;
  }
  
  /**
   * Обрабатываемая алкомарка
   */
  activeAlcoMark: AlcoMark;
  /**
   * Название единицы товара 
   */
  unitName: string;
  /**
   * Код товара
   */
  waresCode: string;
  /**
   * Наименование товара
   */
  waresName: string;
  /**
   * Является ли алкогольным товаром
   */
  alcohol: boolean;
  /**
   * Является ли составным
   */
  compoundAlcohol: boolean;

  /**
   * Дата производства
   */
  dateOfManufacture: string;

  getDateManufacture(): string {
    let dateOfManufacture = this.dateOfManufacture;
    if (this.activeAlcoMark && this.alcohol) {
      if (this.compound.length) {
        dateOfManufacture = _.min(
          _.flatMap(this.compound, ({alcoMarks}) => alcoMarks.map(({dateOfManufacture}) => dateOfManufacture))
        )
      }
      else if (this.alcoMarks.length) {
        dateOfManufacture = this.alcoMarks[0].dateOfManufacture;
      }
    }
    return dateOfManufacture || '0001-01-01T00:00:00'
  }

  getDate(): Date {
    const dateOfManufacture = this.getDateManufacture()
    if (dateOfManufacture === '0001-01-01T00:00:00') {
      return null
    }
    return new Date(this.getDateManufacture())
  }


  constructor(
    { expectedCount, pallets, recheck, 
      unitCount, unitName, waresCode, waresName }:IWare
  ) {
    [
      this.expectedCount, 
      this.pallets,
      this.recheck, 
      this.unitCount,
      this.unitName,
      this.waresCode,
      this.waresName
    ] = [
      expectedCount, 
      pallets || [],
      recheck,
      unitCount,
      unitName,
      waresCode,
      waresName
    ];
  }

  /**
   * Установить дату производства
   * @param date Дата
   */
  setDateOfManufacture(date: string) {
    this.dateOfManufacture = date;
  }

  /**
   * Установить количество
   * @param value increment - увеличить, decrement - уменьшить, count - присвоить
   */
  setUnitCount(
    {increment, decrement, count}
    :{increment?:number, decrement?:number, count?:number}
  ): number {
    if (increment !== undefined) {
      this.unitCount += increment;
    }
    else if (decrement !== undefined) {
      this.unitCount -= decrement;
    }
    else {
      this.unitCount = count;
    }
    this.unitCount = (
      this.unitCount < 0 
      ? 0 
      : this.unitCount > this.expectedCount
      ? this.expectedCount
      : this.unitCount
    );
    return this.unitCount;
  }

  /**
   * Получить алкомарки
   */
  getAlcomarks() {
    let _alcoMarks = [];
    if(this.compoundAlcohol) {
      this.compound.forEach(
        ({ alcoMarks }) => alcoMarks.forEach(({serialNumber, mark}) => _alcoMarks.push({serialNumber, mark}))
      );
    }
    else if (this.alcohol) {
      _alcoMarks = this.alcoMarks.map(({serialNumber, mark}) => ({serialNumber, mark}));
    }
    return _.uniqBy(_alcoMarks, ({mark, serialNumber}) => mark || serialNumber);
  }

  /**
   * Очистить проверяемые данные
   */
  clearWare() {
    this.activeAlcoMark = null;
    this.alcoMarks = [];
    this.dateOfManufacture = null;
    this.compound && this.compound.forEach(cw => (cw.alcoMarks = []) && (cw.seleted = false))
  }

  /**
   * Готовность к отправке
   */
  get complete(): boolean {
    return Boolean(
      (!this.alcohol && this.unitCount > 0)
      || !this.compoundAlcohol && this.alcoMarks.length && this.alcoMarks.every(({ complete }) => complete)
      || this.compoundAlcohol && this.compound.length && this.compound.every(({ complete }) => complete)
    );
  }
  
  /**
   * Расхождения
   */
  get difference(): boolean {
    return this.unitCount < this.expectedCount;
  }

  /**
   * Дополнить информацию
   */
  updateInfo({compoundAlcohol, compound, alcohol}) {
    compoundAlcohol && (compound = compound.map((w: ICompoundWare) => new CompoundWare(w)));
    [
      this.compoundAlcohol, this.alcohol
    ] = [
      compoundAlcohol, alcohol
    ];
    this.compound = compound || []
  }

  /**
   * Добавить или обновить Алкомарку
   * @param alcoMark Алкомарка
   */
  addOrUpdateAlcomark(alcoMark: AlcoMark) {
    if (this.compoundAlcohol && this.waresCode !== alcoMark.waresCode) {
      // Если составной алкоголь, то обновляем/добавляем алкомарку
      // у найденной по коду товара из марки позиции
      let ware = this.compound.filter((w) => {
        if(w.code === alcoMark.waresCode) 
          return (w.seleted = true) && (alcoMark.selected = true);
        return w.alcoMarks.map(a => a.selected = false) && (w.seleted = false);
      })[0];

      if (ware) {
        let cmarks = ware.alcoMarks.filter(
          ({ mark, serialNumber }) => (
            (!!mark && mark !== alcoMark.mark) 
            || (!!serialNumber && !!mark && serialNumber !== alcoMark.serialNumber)
          )
        );
        cmarks.length === ware.count && cmarks.shift();
        cmarks.push(alcoMark);
        ware.alcoMarks = cmarks;
      }
      else {
        throw ReferenceError(`compound ware ${alcoMark.waresCode}, not found`);
      }
    }
    else if(this.compoundAlcohol 
      && this.waresCode === alcoMark.waresCode && this.compound.length === 1) {
        // Костыль из 1с, если составной акгоголь и его количество == 1, 
        // значит обновляем/добавляем эту алкомарку к единственной позиции составного алкоголя
        this.compound[0].alcoMarks = this.compound[0].alcoMarks.filter(
          (a) => {
            a.selected = false
            return (
              (!!a.mark && a.mark !== alcoMark.mark) 
              || (!!a.serialNumber && !!a.mark && a.serialNumber !== alcoMark.serialNumber)
            )
          }
        )
        this.compound[0].alcoMarks.push(alcoMark);
        this.compound[0].seleted = true;
        alcoMark.selected = true;
    }
    else if(!this.compoundAlcohol) {
      // Иначе обновляем/добавляем Алкомарку у самого товара
      if (alcoMark.waresCode !== this.waresCode) {
        throw ReferenceError(`compound ware ${alcoMark.waresCode}, not found`);
      }
      let _alcoMarks = this.alcoMarks.filter(
        ({ mark, serialNumber }) =>(
          (!!mark && mark !== alcoMark.mark) 
          || (!!serialNumber && !!mark && serialNumber !== alcoMark.serialNumber)
        )
      );
      _alcoMarks.length === this.unitCount && _alcoMarks.shift();
      _alcoMarks.push(alcoMark);
      this.alcoMarks = _alcoMarks;
    }
    this.activeAlcoMark = alcoMark;
  }

  findWare(wareCode) {
    if (wareCode === this.waresCode) return this;
    return this.compoundAlcohol && this.compound.find(({ code }) => code === wareCode);
  }

  /**
   * Добавить или обновить паллет
   * @param pallet Паллет
   */
  addOrUpdatePallet(pallet: IPallet) {
    let _pallets = this.pallets.filter(({ barcode }) => barcode === pallet.barcode);
    _pallets.push(pallet);
    this.pallets = _pallets;
  }
}


export interface ITaskShipmentControl {
  guid: string;
  date: Date;
  name: string;
  num: string;
  status: string;                  
}


/**
 * Задача контроля отгрузки
 */
export class TaskShipmentControl implements ITaskShipmentControl {
  
  /**
   * ID Задачи
   */
  guid: string;
  /**
   * Дата создания
   */
  date: Date;
  /**
   * Наименование
   */
  name: string;
  /**
   * Номер задачи
   */
  num: string;
  /**
   * Контрагент
   */
  partner: Parther
  /**
   *  Статус задания
   */
  status: TaskStatus;
  /**
   * Товары ожидающие приемки
   */
  wares: Ware[] = [];
  /**
   * Обрабатываемый товар
   */
  activeWare: Ware;

  /**
   * Назначить активный товар
   * @param ware товар
   */
  setActiveWare(ware: Ware) {
      this.activeWare = ware;
  }

  /**
   * Убрать активный товар
   */
  rmActiveWare() {
    this.activeWare = null;
  }

  addWares(wares: Ware[]) {
    this.wares = wares;
  }

  /**
   * Получить и обновить товар в задании
   * или создать если в задании есть товары которые должны быть в упаковке,
   * но по какой-то причине они там не там
   * @param data Информация о товаре
   */
  getWareAndUpdate(data: Object): Ware {
    let ware;
    if (!data["compoundAlcohol"]) {
      ware = this.wares.find(({ waresCode }) => waresCode === data["code"]);
    }
    else {
      let waresCode = data["compound"].map(({ code }) => code);
      let wares = this.wares.filter(ware => 
        (!ware.compoundAlcohol && waresCode.indexOf(ware.waresCode) > -1)
        || ware.waresCode === data["code"]
      );
      if (wares.length === 1 && wares[0].compoundAlcohol) {
        ware = wares[0];
      }
      if (wares.length) {
        ware =  new Ware({
          expectedCount: 1,
          recheck: false,
          unitCount: data["quantity"],
          unitName: data["unit"]["name"],
          waresCode: data["code"],
          waresName: data["name"],
          pallets: []
        });
      }
    }

    if (ware) {
      ware.updateInfo({
        compoundAlcohol: data["compoundAlcohol"],
        compound: data["compound"] || [],
        alcohol: data["alcohol"]
      });
      return ware;
    }

    throw new ShipmentControlError(typesError.ERROR_ABSENTS_WARE_IN_DOC)
  }

  /**
   * Есть ли расхождения
   */
  isDifference() {
    if(!this.wares.length) return false;
    return this.wares.filter(({ difference }) => difference).length > 0;
  }

  setStatus(status: string) {
    try {
      let [_status, name] = Object.entries(TaskStatus).find(([k, v]) => v === status.toUpperCase())
      this.status = TaskStatus[_status];
    }
    catch (e) {
      throw ReferenceError(`Статус ${status}, не найден!`);
    }
  }

  constructor({ guid, status, date, name, num }) {
    this.setStatus(status);
    [
      this.guid,
      this.date,
      this.name,
      this.num
    ] = [
      guid,
      new Date(date),
      name,
      num
    ];
  }

}
