import * as _ from "lodash";
import { TaskStatus } from "../../../models/task-status";
import { AlcoholAcceptanceError, typesError } from "./alcohol-acceptance.exceptions";
import { observable, action } from "mobx";


export interface IAlcoMark {
  /**
   * Марка
   */
  mark: string,
  /**
   * Серийный номер
   */
  serialNumber: string,
  /**
   * Код товара
   */
  wareCode :string
  /**
   * тип марки
   */
  type: "mark" | "mark2018"
}


export class Box {

  wares: Ware[];
  barcode: string;

  constructor(barcode, wares: Ware[] = []) {
    this.barcode = barcode;
    this.wares = wares;
  }

  get waresCount() {
    return this.wares.reduce(
      (sum, ware) => sum + ware.boxInfo.find(
        ({ barcode }) => barcode === this.barcode
      ).count, 0)
  }

  clearRescan() {
    this.wares.forEach(w => w.clearRescan());
    this.deployReScanWares();
  } 

  /**
   * Найдет товар по коду или по коду вложенных товаров
   * @param wareCode Код товара
   */
  findWare(wareCode): Ware {
    return this.wares.find(ware => {
      return ware.waresCode === wareCode || !!ware.compound.find(({code}) => wareCode === code)
    });
  }

  addWare(ware: Ware) {
    let index = this.wares.findIndex(({ waresCode }) => waresCode === ware.waresCode);
    if (~index) {
      this.wares[index] = ware;
    }
    else {
      this.wares.push(ware);
    }
    this.deployReScanWares();
  }

  deleteWare(ware) {
    this.wares = this.wares.filter(({ waresCode }) => waresCode === ware.waresCode);
    this.deployReScanWares();
  }

  deployedWares: {
    name: string,
    code: string,
    rescan: boolean,
    num: number,
    compound: {
      name: string,
      code: string,
      rescan: boolean
    }[]
  }[] = [];

  /**
   * Развертка товаров для проверки набора коробки
   * Развертка нужна для отображения товаров по штучно(по марочно)
   * Изначально товары предствленны в свернутом виде(count = 2)
   */
  deployReScanWares() {
    let num = 1;
    this.deployedWares = [];
    this.wares.forEach(ware => {
      let boxInfo = ware.boxInfo.find(({ barcode }) => barcode === this.barcode);
      if (boxInfo) {
        for (let i = 0; i < boxInfo.count; i++) {
          let isRescan = false;

          if (!ware.compoundAlcohol && i + 1 <= ware.rescan.length) {
            isRescan = !!ware.rescan.length;
          }

          let _ware = {
            num,
            name: ware.waresName,
            code: ware.waresCode,
            rescan: isRescan,
            compound: []
          }

          this.deployedWares.push(_ware);

          ware.compound && ware.compound.forEach(cware => {
            for(let j = 0; j < cware.count; j++) {
              isRescan = false;
              if (i + 1 <= ware.rescan.length) {
                isRescan = !!ware.rescan.length && !!ware.rescan.find(({ wareCode }) => wareCode === cware.code);
              }
              _ware.compound.push({
                name: cware.name,
                code: cware.code,
                rescan: isRescan
              });
            }
          });
          num++;
        }
      }
    });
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
  count?: number;
  name: string;
  alcoMarks?: IAlcoMark[];
}

/**
 * Составной алкоголь
 */
export class CompoundWare implements ICompoundWare {
  
  code: string;
  count: number;
  name: string;
  /**
   * Алкомарки добавленные юзером
   */
  alcoMarks: IAlcoMark[] = [];
  /**
   * Алкомарки из 1с
   */
  _alcoMarks: IAlcoMark[] = [];
  seleted: boolean = false;

  constructor({ code, count, name, alcoMarks }: ICompoundWare) {
    [this.code, this.name] = [code, name];
    this._alcoMarks = alcoMarks || [];
    this._alcoMarks.forEach(m => m.wareCode = this.code)
    this.count = count || this._alcoMarks.length;
  }

  get complete() {
    return this.alcoMarks.filter(({ serialNumber, type }) => type === "mark2018" || serialNumber).length === this.count;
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
   * Алкомарки добавленные юзером
   */
  alcoMarks: IAlcoMark[] = [];
  /**
   * Алкомарки из 1с
   */
  _alcoMarks: IAlcoMark[] = [];
  /**
   * Состав составного алкоголя
   */
  compound: CompoundWare[] = [];
  /**
   * Обрабатываемая алкомарка
   */
  activeAlcoMark: IAlcoMark;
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
  @observable dateOfManufacture: string;

  /**
   * Информация в какой коробке сколько лежит
   */
  boxInfo: {barcode: string, count: number}[] = [];

  /**
   * Пересканирование товара(массив алкомарок)
   */
  rescan: IAlcoMark[] = [];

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

  clearRescan() {
    this.rescan = [];
  }

  setBoxInfo(boxInfo: {barcode: string, count: number}[]) {
    this.boxInfo = boxInfo;
  }

  setRescan(alcoMarks: IAlcoMark[]) {
    this.rescan = alcoMarks;
  }

  /**
   * Найдет алкомарку
   * @param mark марка
   */
  findAlcoMark(mark): IAlcoMark {
    let alcoMark = this._alcoMarks.find(m => m.mark === mark);
    if(!alcoMark) {
      for (let cware of this.compound) {
        alcoMark = cware._alcoMarks.find(m => m.mark === mark);
        if(alcoMark) break;
      }
    }
    return alcoMark;
  }

  addRescan(alcoMark: IAlcoMark) {
    this.rescan = this.rescan.filter(({ mark }) => mark !== alcoMark.mark);
    this.rescan.push(alcoMark);
  }

  addBoxAlcomark(alcoMark: IAlcoMark) {
    this._alcoMarks = this._alcoMarks.filter(({ mark }) => mark !== alcoMark.mark);
    this._alcoMarks.push(alcoMark);
  }

  delBoxAlcomark(alcoMark: IAlcoMark) {
    this._alcoMarks = this._alcoMarks.filter(({ mark }) => mark !== alcoMark.mark);
  }

  completeRescan(boxBarcode: string) {
    if (this.compoundAlcohol) {
      let countCompound = this.compound.reduce((sum, { count }) => count + sum, 0);
      return this.rescan.length === countCompound;
    }
    else {
      return this.boxInfo.find(box => box.barcode === boxBarcode).count === this.rescan.length;
    }
  }

  @action setDataManufacture(date: string) {
    this.dateOfManufacture = date;
  }

  setUnitCount(value:{increment?:number, decrement?:number, count?:number}): number {
    if (value.increment !== undefined) {
      this.unitCount += value.increment;
    }
    else if (value.decrement !== undefined) {
      this.unitCount -= value.decrement;
    }
    else {
      this.unitCount = value.count;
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

  getAlcomarks(): IAlcoMark[] {
    let _alcoMarks = [];
    if(this.compoundAlcohol) {
      
      this.compound.forEach(
        ({ alcoMarks }) => alcoMarks.forEach(mark => _alcoMarks.push(mark))
      );
    }
    else if (this.alcohol) {
      _alcoMarks = this.alcoMarks;
    }
    return _.uniqBy(_alcoMarks, ({mark, serialNumber}) => mark || serialNumber);;
  }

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
      || !this.compoundAlcohol && this.alcoMarks.length && this.alcoMarks.every(({ serialNumber, type }) => type === "mark2018" || !!serialNumber)
      || this.compoundAlcohol && this.compound.length && this.compound.every(({ complete }) => complete)
    );
  }
  
  /**
   * Расхождения
   */
  get difference(): boolean {
    return this.unitCount !== this.expectedCount;
  }

  updateInfo({compoundAlcohol, compound, alcohol}) {
    compoundAlcohol && (compound = compound.map((w: ICompoundWare) => new CompoundWare(w)));
    [
      this.compoundAlcohol, this.alcohol
    ] = [
      compoundAlcohol, alcohol
    ];
    this.compound = compound || [];
  }

  addOrUpdateAlcomark(alcoMark: IAlcoMark) {
    if (this.waresCode !== alcoMark.wareCode && this.compoundAlcohol) {
      let ware = this.compound.filter((w) => {
        if(w.code === alcoMark.wareCode)
          return w.seleted = true;
        return w.seleted = false;
      })[0];

      if (ware) {
        let cmarks = ware.alcoMarks.filter(
          ({ mark, serialNumber }) => (
            (!!mark && mark !== alcoMark.mark)
            || (!!serialNumber && mark && serialNumber !== serialNumber)
          )
        );
        cmarks.length === ware.count && cmarks.shift();
        cmarks.push(alcoMark);
        ware.alcoMarks = cmarks;
      }
      else {
        throw ReferenceError(`Compound ware ${alcoMark.wareCode}, not found`);
      }
    }
    else {
      if (alcoMark.wareCode !== this.waresCode) {
        throw ReferenceError(`Ware ${alcoMark.wareCode}, not found`);
      }

      let _alcoMarks = this.alcoMarks.filter(
        ({ mark, serialNumber }) => (
          (!!mark && mark !== alcoMark.mark) 
          || (!!serialNumber && mark && serialNumber !== serialNumber)
        )
      );
      _alcoMarks.length === this.unitCount && _alcoMarks.shift();
      _alcoMarks.push(alcoMark);
      this.alcoMarks = _alcoMarks;
    }
    this.activeAlcoMark = alcoMark;
  }

  setSerialNumber(serialNumber: string) {
    this.activeAlcoMark && (this.activeAlcoMark.serialNumber = serialNumber)
  }

  setMark(mark: string) {
    this.activeAlcoMark && (this.activeAlcoMark.mark = mark);
  }

  /**
   * Установить алкомарки из 1с
   * @param alcoMarks алкомарки из 1с
   */
  setAlcoMarks(alcoMarks: IAlcoMark[]) {
    alcoMarks.forEach(a => a.wareCode = this.waresCode);
    let marks = alcoMarks.map(({ mark }) => mark);
    this._alcoMarks = this._alcoMarks.filter(({ mark }) => marks.indexOf(mark) === -1);
    this._alcoMarks = this._alcoMarks.concat(alcoMarks);
  }

  addOrUpdatePallet(pallet: IPallet) {
    let _pallets = this.pallets.filter(({ barcode }) => barcode === pallet.barcode);
    _pallets.push(pallet);
    this.pallets = _pallets;
  }

}


export interface ITask {
  guid: string;
  date: Date;
  name: string;
  num: string;
  status: string;                  
}


/**
 * Задача приемки алкоголя
 */
export class Task implements ITask {
  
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
   * @param wareCode Код товара
   */
  setActiveWare(ware: string|Ware) {
    let _ware;
    if (ware instanceof Ware) {
      _ware = ware;
    }
    else {
      _ware = this.wares.find(({ waresCode }) => waresCode === ware);
    }
    if (_ware) {
      this.activeWare = _ware;
    }
    else {
      throw new AlcoholAcceptanceError(typesError.ERROR_ABSENTS_WARE_IN_DOC);
    }
  }

  clearActiveWare() {
    this.activeWare = null;
  }

  /**
   * Убрать активный товар
   */
  rmActiveWare() {
    this.activeWare = null;
  }

  /**
   * Найдет товар по коду или по коду вложенных товаров
   * @param wareCode код товара
   */
  findWare(wareCode): Ware {
    return this.wares.find(ware => {
      return ware.waresCode === wareCode || !!ware.compound.find(({code}) => wareCode === code)
    });
  }

  addWares(wares: Ware[]) {
    this.wares = wares;
  }

  /**
   * Есть ли расхождения
   */
  isDifference() {
    return this.wares.filter(({ difference }) => difference).length > 0;
  }

  setStatus(status: string) {
    try {
      let [_status, name] = Object.entries(TaskStatus).find(([k, v]) => v === status.toUpperCase())
      this.status = TaskStatus[_status];
    }
    catch (e) {
      throw ReferenceError(`status ${status}, not found!`);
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
