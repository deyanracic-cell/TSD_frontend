import { SoftChequeGenerationModule } from './soft-cheque-generation.module';

describe('SoftChequeGenerationModule', () => {
  let softChequeGenerationModule: SoftChequeGenerationModule;

  beforeEach(() => {
    softChequeGenerationModule = new SoftChequeGenerationModule();
  });

  it('should create an instance', () => {
    expect(softChequeGenerationModule).toBeTruthy();
  });
});
