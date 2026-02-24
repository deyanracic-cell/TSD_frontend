

// для pallet-consist-check.component
export function addNewFields(arr: Array<any>) {
  
  let new_set = {};

  arr.forEach(_x => {
    let x = Object.assign({}, _x)

    if(new_set[x['code']]){
      if(!new_set[x['code']]['elements']) {
        new_set[x['code']]['repeated'] = true;
        new_set[x['code']]['elements'] = [];

        new_set[x['code']].elements.push({
          'bestBeforeDate':  new_set[x['code']]['bestBeforeDate'],
          'supposed': new_set[x['code']]['supposed'],
        });
      }
      new_set[x['code']].elements.push({
        'bestBeforeDate': x['bestBeforeDate'],
        'supposed': x['supposed']
      });
      new_set[x['code']]['supposed'] += x['supposed'];
    } else {
      new_set[x['code']] = x;
    }
  });

  
  return new_set;
}