export class Cashbox {
    constructor(
        public state: boolean,
        public number: string,
        public amount: string,
        public isWorking: boolean,
        public active: boolean,
        public code: number
    ) {}
}