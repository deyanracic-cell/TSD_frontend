/**
 * Created by golushko.p on 25.01.2018.
 */
let instance = null;
export class Product{
  // wares
  public waresCode: string;
  public manufacture_date: string = '';
  public compound_marks: Array<any> = [];
  public alco_marks: Array<any> = [];
  public serial_number: string = '';
  public current_mark: string = '';
  public current_datamatrix: string = '';
  public delete_mark: string = '';
  public message: string = 'ДатаМатрикс';

  // general product
  public waresName: string;
  public scanned_amount: number;
  public quantity: number;
  public alcohol: boolean;
  public weightbarcode: boolean;
  public unit: Object;
  public task = {};
  public compound: Array<Object>;
  public pallets: Array<Object>;

  // counted
  public wares_in_list: boolean;
  public compoundAlcohol: boolean;
  public active_pallet_count: number;
  public expected_count: number;
  public first_scan: boolean = true;
  public data_matrix_required: boolean = true;

  constructor(product={}, get_pallet_callback= () => '', task={}){
    if (instance) {
      return instance
    } else {
      instance = this;
      Object.defineProperty(this, 'pallet_barcode', {
        get: () => get_pallet_callback()
      });
      this.task = task;
      this.waresCode = product['code'];
      this.waresName = product['name'];
      this.alcohol = product['alcohol'];
      this.compoundAlcohol = product['compoundAlcohol'];
      this.quantity = product['quantity'];
      this.unit = product['unit'];
      this.weightbarcode = product['weightbarcode'];
      this.compound = product['compound'];
      this.wares_in_list = this.product_in_scan_list();
      if (this.compoundAlcohol === false && this.wares_in_list) {
        this.count_scanned();
      }
      return this
    }
  }
  private product_in_scan_list(): boolean {
    let ind: number;
    if (this.compoundAlcohol) {
      if (this.compound.length > 1) {
        for (let ware of this.task['products_to_scan']) {
          ind = this.compound.map(x => x['code']).indexOf(ware['waresCode']);
          if (ind > -1) {
            this.count_amount(ware);
            break
          }
        }
      } else {
      //  Если в составном алкоголе только 1 бутылка
        for (let ware of this.task['products_to_scan']) {
          if (ware['waresCode'] === this.waresCode) {
            this.count_amount(ware);
            ind = 0;
            break;
          }
        }
      }
    } else {
      ind = this.task['products_to_scan'].map(x => x['waresCode']).indexOf(this.waresCode);
      // return ind > -1
    }

    return ind > -1;
  }

  public count_scanned() {
    const ind = this.task['products_to_scan'].map(x => x['waresCode']).indexOf(this.waresCode);
    this.count_amount(this.task['products_to_scan'][ind])
  }
  private count_amount(ware) {
    this.scanned_amount = ware['unitCount'];
    this.active_pallet_count = ware['unitCount'];
    this.pallets = ware['pallets'];
    this.expected_count = ware['expectedCount'];
  }

  public pushMarks() {
    /*if (this.data_matrix_required || this.first_scan) {
      this.alco_marks = [{
          serialNumber: this.current_datamatrix,
          mark: this.current_mark
        }]
    } else {
      this.alco_marks = [{
        mark: this.current_mark
      }]
    }*/
    this.alco_marks = [{
      serialNumber: this.current_datamatrix,
      mark: this.current_mark
    }]
    this.message = 'Марка'
  }

  public all_compound_is_scanned(what_scanned = 'data_matrix_scanned'): boolean {
    let expected = null;
    let scanned = null;
    this.compound.forEach(x => {
      expected += x['count'];
      scanned += x[what_scanned]
    });
    return expected === scanned;
  }

  public add_compound_datamatrix_scan(res) {
    this.compound_marks.push(this.alco_marks[0]);
    this.alco_marks = [];
    const mark = this.current_mark;
    this.message = 'Марка';
    this.first_scan = false;
    this.part_of_compound_is_scanned(res.data['waresCode'], 'data_matrix_scanned', mark)
  }

  public add_compound_mark_scan(res) {
    this.first_scan = false;
    this.message = 'ДатаМатрикс';
    this.current_mark = res['barcode'];
    this.part_of_compound_is_scanned(res.data['code'], 'mark_scanned', res['barcode']);
  }

  public add_first_time_compound_mark_scan(res) {
    this.first_scan = false;
    this.alco_marks.push({serialNumber: this.current_datamatrix, mark: this.current_mark});
    this.compound_marks.push(this.alco_marks[0]);
    this.alco_marks = [];
    this.current_mark = '';
    this.current_datamatrix = '';
    this.part_of_compound_is_scanned(res.data['code'], 'mark_scanned')
  }

  public part_of_compound_is_scanned(waresCode, kind_of_mark, mark=null) {
    for (let comp of this.compound) {
      if (waresCode) {
        if (comp['code'] === waresCode) {
          comp[kind_of_mark] = comp[kind_of_mark] ? comp[kind_of_mark] + 1 : 1;
          if (mark && waresCode) {
            comp['alco_mark'] = mark
          }
          break
        }
      } else if (!waresCode) {
        if (comp['alco_mark'] === mark) {
          comp[kind_of_mark] = comp[kind_of_mark] ? comp[kind_of_mark] + 1 : 1;
        }
      }
    }
  }

  public compound_to_delete_scan(res) {
    this.compound_marks.push(this.alco_marks[0]);
    this.alco_marks = [];
    this.current_mark = '';
    this.part_of_compound_is_scanned(res.data['code'], 'delete_mark_scanned')
  }

  public clear() {
    this.current_mark = '';
    this.data_matrix_required = this.compoundAlcohol;
    this.current_datamatrix = '';
    this.compound_marks = [];
    this.alco_marks = [];
    if (this.compoundAlcohol) {
      this.compound.forEach(x => {
        x['mark_scanned'] = 0;
        x['data_matrix_scanned'] = 0
      })
    }
  }

  public kill() {
    instance = null
  }

}
