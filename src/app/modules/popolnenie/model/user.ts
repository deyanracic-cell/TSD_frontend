/**
 * Created by golushko.p on 01.02.2018.
 */
let instance = null;
export class User {

  public task_guid: string;
  public id: string;
  public mainstream: Object = {};
  public pickedPallets: Array<Object> = [];
  private _all_tasks: Array<Object>;
  public picked_goods: Array<Object>;
  public route: Array<Object>;
  public formattedTasks: Array<Object> = [];

  constructor(data: Object, getAllTasks=()=>[]) {
    if (!instance) {
      instance = this;
      this.mainstream = data['mainstream'];
      Object.defineProperty(this, '_all_tasks', {
        get: () => getAllTasks()
      });
      return this
    } else {
      return instance
    }
  }
  public kill_user() {
    instance = null;
  }

  public countData() {
    this.pickedPallets = [];
    this.picked_goods = [];
    this.formattedTasks = [];

    for (let p_i = 0; p_i < this._all_tasks.length; p_i++) {
      // Перебераем все задания (паллеты)
      let pallet = Object.assign({}, this._all_tasks[p_i]);
      const _pallet_barcode = pallet['object']['palletBarcode'];
      this.formattedTasks.push(Object.assign({}, pallet));
      this.formattedTasks[this.formattedTasks.length - 1]['wares'] = [];
      this.formattedTasks[this.formattedTasks.length - 1]['object']['total_wares_count'] = 0;
      this.formattedTasks[this.formattedTasks.length - 1]['object']['active_wares_count'] = 0;
      // Если паллет выбран - добавлем его к выбранным
      if (pallet['object']['select']) {
        this.pickedPallets.push(pallet);
      }
      for (let w_i = 0; w_i < pallet['wares'].length; w_i++) {
        // Перебераем все товары на паллете
        let ware = pallet['wares'][w_i];
        ware['palletBarcode'] = _pallet_barcode;
        ware['date'] = [{'date': ware['data'], 'rest': ware['rest'], 'palletBarcode': ware['palletBarcode']}];
        this.formattedTasks[this.formattedTasks.length - 1]['object']['total_wares_count']+=1;
        this.formattedTasks[this.formattedTasks.length - 1]['object']['active_wares_count'] = ware['emergency'] ?
          pallet['object']['active_wares_count'] + 1 : pallet['object']['active_wares_count'];
        // Проверяем есть встречали ли мы уже такой товар на этой паллете
        const _ware_ind = this.formattedTasks[this.formattedTasks.length - 1]['wares'].findIndex(x=>(x['code'] === ware['code']));
        let new_ware = {};
        if (_ware_ind > -1) {
          // Если встречали - добавляем к уже существующему новую дату производства с остатком
          this.formattedTasks[this.formattedTasks.length - 1]['wares'][_ware_ind]['date'].push(ware['date'][0]);
          new_ware = this.formattedTasks[this.formattedTasks.length - 1]['wares'][_ware_ind];
        } else {
          // Если не встречали -
          this.formattedTasks[this.formattedTasks.length - 1]['wares'].push(ware);
          new_ware = ware
        }
        if (pallet['object']['select'] && ware.select) {
          // Смотрим добавлен ли уже такой товар
          let ind = this.picked_goods.findIndex(x => (x['code'] === ware['code']));
          if (ind > -1) {
            //  Значит добавлен уже, добавляем только дату с остатком
            this.picked_goods[ind]['date'].push(ware['date'][0])
          } else {
            // Иначе добавляем товар к выбранным
            this.picked_goods.push(new_ware);
          }
        }
      }
    }
    console.log(this)
  }




    // (x=>{
      // Если паллет выбран
    //   if (x['object']['select']) {
    //     // Добавляем его к выбранным паллетам
    //     this.pickedPallets.push(x);
    //   }
    //   palletsWares[x['object']['palletBarcode']] = {};
    //   let wareIndex = 0;
    //   x['wares'].forEach(ware=>{
    //     ware['palletBarcode'] = x['object']['palletBarcode'];
    //     ware['date'] = [{'date': ware['data'], 'rest': ware['rest'], 'palletBarcode': ware['palletBarcode']}];
    //
    //     if (!palletsWares[x['object']['palletBarcode']][ware['code']]) {
    //       palletsWares[x['object']['palletBarcode']][ware['code']] = {palletIndex: palletIndex, wareIndex: wareIndex}
    //     } else {
    //       const _palletNumb = x['object']['palletBarcode'][ware['code']]['palletIndex'];
    //       const _wareNumb = x['object']['palletBarcode'][ware['code']]['wares'];
    //       this._all_tasks[_palletNumb]['wares'][_wareNumb]['date'].push(ware['date'][0])
    //     }
    //     if (x['object']['select'] && ware.select) {
    //       // Смотрим добавлен ли уже такой товар
    //       let ind = this.picked_goods.map(x=>x['code']).indexOf(ware['code']);
    //       if (ind > -1) {
    //       //  Значит добавлен уже, добавляем только дату с остатком
    //         this.picked_goods[ind]['date'].push(ware['date'][0])
    //       } else {
    //         // Иначе добавляем товар к выбранным
    //         this.picked_goods.push(ware);
    //       }
    //     }
    //     wareIndex++;
    //   // });
    //   palletIndex++;
    // });
    // console.log(this);

  public setRoute(route) {
    this.route = [];
    route.forEach(_route => {
      let position_index = this.route.findIndex(x=>x['position'] === _route['object']['position']);
      let good_ind = this.picked_goods.findIndex(x=>x['code'] === _route['wares']['code']);
      // this.picked_goods[ind]['position'] = _route['object']['position'];
      // Если нет еще такой позиции в списке маршрута - добавить
      if (position_index === -1) {
        this.route.push({'position': _route['object']['position'], 'wares': [this.picked_goods[good_ind]]});
      } else {
        this.route[position_index]['wares'].push(this.picked_goods[good_ind])
      }

    });
    console.log(this)
  }

  public get() {
    return this
  }
}
