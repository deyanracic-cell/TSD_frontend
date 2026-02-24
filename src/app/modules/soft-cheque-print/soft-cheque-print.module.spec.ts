import { SoftChequePrintModule } from './soft-cheque-print.module';

describe('SoftChequePrintModule', () => {
  let softChequePrintModule: SoftChequePrintModule;

  beforeEach(() => {
    softChequePrintModule = new SoftChequePrintModule();
  });

  it('should create an instance', () => {
    expect(softChequePrintModule).toBeTruthy();
  });
});
