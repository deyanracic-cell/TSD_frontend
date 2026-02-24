export class Shop {

    readonly email: string
    readonly id: number
    readonly name: string
    readonly olapCode: number
    readonly openDate: Date
    readonly scudRestTime: number

    constructor(
        private shop: Object
    ) {
        this.email = shop['email']
        this.id = shop['id']
        this.name = shop['name']
        this.olapCode = shop['olapcode']
        this.openDate = new Date(shop['date'])
        this.scudRestTime = shop['scudRestTime']
    }
}
