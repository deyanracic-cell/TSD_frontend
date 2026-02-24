import { RecheckBoxModule } from './recheck-box.module';

describe('RecheckBoxModule', () => {
  let recheckBoxModule: RecheckBoxModule;

  beforeEach(() => {
    recheckBoxModule = new RecheckBoxModule();
  });

  it('should create an instance', () => {
    expect(recheckBoxModule).toBeTruthy();
  });
});
