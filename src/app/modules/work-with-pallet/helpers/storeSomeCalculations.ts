
// получить текущее значение totalCount или quantity или 0, если нет значения.
// (для palet-to-site.component и palet-to-palet.component)
export function getTotalCount(valsForCalculator: Object, code: string){
  console.log(valsForCalculator[code] ? valsForCalculator[code] : 0)
  return valsForCalculator[code] ? valsForCalculator[code] : 0;
}

// Заполнение элементов объекта свойствами
// (для palet-to-site.component, palet-to-palet.component, palet-scan.component)
export function modifyWaresSetForView(waresSetForView: Array<any>, valsForCalculator: Object): Object {
  let new_set = {};
  waresSetForView.forEach(_x => {
    let x = Object.assign({}, _x);
    if(new_set[x['waresCode']]) {
      if(!new_set[x['waresCode']]['elements']){
        new_set[x['waresCode']]['totalCount'] = new_set[x['waresCode']]['quantity'];
        new_set[x['waresCode']]['repeated'] = true;
        new_set[x['waresCode']]['elements'] = [];

        new_set[x['waresCode']].elements.push({
          'bestbeforedate': new_set[x['waresCode']]['bestbeforedate'],
          'quantity': new_set[x['waresCode']]['quantity'],
          'refillTask': new_set[x['waresCode']]['refillTask']
        });
      }
      new_set[x['waresCode']].elements.push({
        'bestbeforedate': x['bestbeforedate'],
        'quantity': x['quantity'],
        'refillTask': x['refillTask']
      });

      new_set[x['waresCode']]['totalCount'] += x['quantity']

      valsForCalculator[x['waresCode']] += x['quantity']
    } else {
      new_set[x['waresCode']] = x;
      valsForCalculator[x['waresCode']] = x['quantity']
    }
  });
  // return Object.values(new_set)
  return new_set;
}

// после перемещения с палеты (куда нибудь) нужно пересчитать.
// (для palet-to-site.component и palet-to-palet.component)
export function updateTotalCount(valsForCalculator: Object, waresCode: string, amount: number){

  for (let x of Object.entries(valsForCalculator)){
    let [key, val] = x;
    if (waresCode === key) {

      val = valsForCalculator[key];
      // console.log(val)
      val > 0 && val >= amount ? valsForCalculator[key] -= amount : valsForCalculator[key] = 0;
      // console.log(valsForCalculator)
      return;
    }
  }
}

export function highlightItem(item: Object) {
  // подсвечивание
  const picking = item['picking'];
  const w = 'warning';
  const s = 'success';
  if (item['repeated']) {
    item['totalCount'] === picking ? item['class'] = s : item['class'] = w;
  } else {
    item['quantity'] === picking ? item['class'] = s : item['class'] = w;
  }
}
