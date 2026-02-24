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

export interface ICompoundWare {
  code: string;
  count: number;
  name: string;
  alcoMarks?: IAlcoMark[];
}

export class CompoundWare implements ICompoundWare {
  
  code: string;
  count: number;
  name: string;
  /**
   * Алкомарки
   */
  alcoMarks: IAlcoMark[] = [];
  seleted: boolean = false;

  constructor({ code, count, name, alcoMarks }: ICompoundWare) {
    [this.code, this.name] = [code, name];
    this.alcoMarks = alcoMarks || [];
    this.alcoMarks.forEach(m => m.wareCode = this.code)
    this.count = count || alcoMarks.length;
  }

}

export class Ware {
  /**
   * количество товара ожидающего приемки по обрабатываемым документам;
   */
  expectedCount: number;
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
  alcoMarks: IAlcoMark[] = [];
  /**
   * Состав составного алкоголя
   */
  compound: CompoundWare[] = [];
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

  /**
   * Информация в какой коробке сколько лежит
   */
  boxInfo: {barcode: string, count: number}[] = [];

  /**
   * Пересканирование товара(массив алкомарок)
   */
  rescan: IAlcoMark[] = [];

  constructor(
    { expectedCount, recheck, 
      unitCount, unitName, waresCode, waresName }
  ) {
    [
      this.expectedCount,
      this.recheck, 
      this.unitCount,
      this.unitName,
      this.waresCode,
      this.waresName
    ] = [
      expectedCount,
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
    let alcoMark = this.alcoMarks.find(m => m.mark === mark);
    if(!alcoMark) {
      for (let cware of this.compound) {
        alcoMark = cware.alcoMarks.find(m => m.mark === mark);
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
    this.alcoMarks = this.alcoMarks.filter(({ mark }) => mark !== alcoMark.mark);
    this.alcoMarks.push(alcoMark);
  }

  delBoxAlcomark(alcoMark: IAlcoMark) {
    this.alcoMarks = this.alcoMarks.filter(({ mark }) => mark !== alcoMark.mark);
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

  updateInfo({compoundAlcohol, compound, alcohol}) {
    compoundAlcohol && (compound = compound.map((w: ICompoundWare) => new CompoundWare(w)));
    [
      this.compoundAlcohol, this.alcohol
    ] = [
      compoundAlcohol, alcohol
    ];
    this.compound = compound || [];
  }

  /**
   * Установить алкомарки из 1с
   * @param alcoMarks алкомарки из 1с
   */
  setAlcoMarks(alcoMarks: IAlcoMark[]) {
    alcoMarks.forEach(a => a.wareCode = this.waresCode);
    let marks = alcoMarks.map(({ mark }) => mark);
    this.alcoMarks = this.alcoMarks.filter(({ mark }) => marks.indexOf(mark) === -1);
    this.alcoMarks = this.alcoMarks.concat(alcoMarks);
  }
}