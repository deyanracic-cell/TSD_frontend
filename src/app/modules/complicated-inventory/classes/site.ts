export class Site {

  name: string
  siteBarcode: string
  palletBarcode: string

  constructor(name: string, siteBarcode: string, palletBarcode) {
    this.name = name
    this.siteBarcode = siteBarcode
    this.palletBarcode = palletBarcode
  }

}
