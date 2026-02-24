export class BoxManagementMessage {
  public static WrongBarcodeType = 'Не верный тип штрихкода';
  public static WrongMark = 'Не верная марка';
  public static NoBox = 'Отсутсвует коробка';
  public static NoWare = 'Не просканирован товар';
  public static NeedMarkForAlcohol = 'Отсканируйте марку';
  public static CompoundNeedMark = 'Для составного алкоголя сканируйте марки';
  public static NoDateOfManufacture = 'Отсутсвует дата производства';
  public static AlreadyHaveCompound = 'Сначала завершите работу с текущим';
  public static CompoundPartWrong = 'Не подходящий товар';
  public static AddWareSuccess = 'Товар добавлен в коробку';
  public static BoxDeleted = 'Коробка удалена';
  public static PrintSuccess = 'Задание отправлено на печать';
  public static ScanSerialNumber = 'Отсканируйте серийный номер';
  public static NotWareInBox = 'Товар отсутсвует в коробке';
  public static WareNotAlcohol = 'Не является алкогольным';
  public static WrongMarkStatus = 'Реализованный алкоголь не должен попадать в коробку';
}

export interface IAlcoMark {
  mark: string;
  serialNumber: string;
  wareCode: string;
  dateOfManufacture?: string;
  type: "mark" | "mark2018"
}

export class AlcoMark implements IAlcoMark {
  mark: string;
  serialNumber: string;
  wareCode: string;
  dateOfManufacture: string;
  selected: boolean = false;
  type: "mark" | "mark2018"
  
  /**
   * Подтверждение
   * Установить в True еси была
   * отсканированна марка и серийный номер
   */
  confirmed: boolean = false;
  get complete(): boolean {
    return Boolean(this.mark && this.serialNumber)
  }

  constructor(alcomark:IAlcoMark) {
    Object.entries(alcomark).forEach(([k, v]) => this[k] = v);
  }
}

export interface CompoundWareInterface {
  code: string;
  name: string;
  count: number;
  alcoMarks: AlcoMark[];
}

export class CompoundWare implements CompoundWareInterface {
  code: string;
  name: string;
  count: number;
  alcoMarks: AlcoMark[] = [];

  constructor(compoundWare: CompoundWareInterface) {
    Object.keys(compoundWare).forEach(key => this[key] = compoundWare[key]);
  }

  get complete(): boolean {
    return this.alcoMarks.length === this.count && this.alcoMarks.every(({ confirmed }) => confirmed)
  }

  get selected(): boolean {
    return !!this.alcoMarks.find(({ selected }) => selected);
  }
}

export interface BoxManagementWareInterface {
  code: string;
  name: string;
  count: number;
  alcohol: boolean;
  compound: Array<CompoundWareInterface>;
}

export class BoxManagementWare implements BoxManagementWareInterface {
  /**
   * Код товара
   */
  code: string;
  /**
   * Наименование
   */
  name: string;
  /**
   * Количество в коробке
   */
  count: number = 0;
  /**
   * Является ли алкогольным
   */
  alcohol: boolean;
  /**
   * Дата розлива
   */
  dateOfManufacture: string;
  /**
   * Алкомарки
   */
  alcoMarks: AlcoMark[] = [];
  /**
   * Состав
   */
  compound: CompoundWare[] = [];
  /**
   * Марка с которой сейчас идет работа
   */
  activeAlcoMark: AlcoMark;

  constructor(ware: BoxManagementWareInterface) {
    Object.keys(ware).forEach(key => {
      if (key === 'compound') {
        this.compound = ware.compound.map(w => {
          let ware = new CompoundWare(w);
          return ware;
        });
      } else {
        this[key] = ware[key];
      }
    });
  }

  get complete() {
    return (!this.compoundWare && this.alcoMarks.length)
    || this.compoundWare && this.compound.every(({ complete }) => complete);
  }

  clearData() {
    this.compoundWare ? this.compound.forEach(w => w.alcoMarks = []) : this.alcoMarks = []
  }

  setSerialNumber(serialNumber: string) {
    this.activeAlcoMark.serialNumber = serialNumber;
    this.activeAlcoMark.confirmed = true;
  }

  getAlcomarks(): { serialNumber, mark }[] {
    return (
      this.compoundWare ? this.compoundAlcoMarks: this.alcoMarks
    )
    .map(({ serialNumber, mark }) => ({ serialNumber, mark }));
  }

  addOrUpdateAlcomark(alcoMark: AlcoMark) {
    if (this.compoundWare) {
      // Если составной алкоголь, то обновляем/добавляем алкомарку
      // у найденной по коду товара из марки позиции
      let ware = this.compound.filter(({ code }) => code === alcoMark.wareCode)[0];
      if (ware) {
        let cmarks = ware.alcoMarks.filter(
          ({ mark, serialNumber }) => mark !== alcoMark.mark && serialNumber
        );
        cmarks.length === ware.count && cmarks.shift();
        cmarks.push(alcoMark);
        ware.alcoMarks = cmarks;
        this.compound = [].concat(this.compound);
      }
      else {
        throw ReferenceError(`compound ware ${alcoMark.wareCode}, not found`);
      }
    }
    else {
      // Иначе обновляем/добавляем Алкомарку у самого товара
      if (alcoMark.wareCode !== this.code) {
        throw ReferenceError(`compound ware ${alcoMark.wareCode}, not found`);
      }
      this.alcoMarks = [alcoMark];
    }
    this.activeAlcoMark && (this.activeAlcoMark.selected = false);
    alcoMark.selected = true;
    this.activeAlcoMark = alcoMark;
  }

  get compoundWare(): boolean {
    return !!(this.compound && this.compound.length);
  }

  get alcoholWare(): boolean {
    return !!(this.alcoMarks && this.alcoMarks.length || this.compound);
  }

  get compoundAlcoMarks(): AlcoMark[] {
    let result = [];
    this.compound.forEach(ware => {
      result = result.concat(ware.alcoMarks);
    });
    return result;
  }
}

export interface BoxManagementBoxInterface {
  barcode: string;
  wares: BoxManagementWareInterface[];
}

export class BoxManagementBox implements BoxManagementBoxInterface {
  barcode: string;
  wares: BoxManagementWare[];

  constructor(box: BoxManagementBoxInterface) {
    this.barcode = box.barcode;
    this.wares = box.wares.map(ware => new BoxManagementWare(ware));
  }

  get waresCount(): number {
    let count = 0
    if (this.wares) {
      count = this.wares.reduce((sum, {count}) => sum + count, 0)
    }
    return count
  }

  addWare(ware: BoxManagementWare) {
    let _ware = this.wares.find(({ code }) => code == ware.code);
    _ware && (_ware.count += 1);
  }
}
