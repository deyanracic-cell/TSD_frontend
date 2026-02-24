import { ExtractshipmentcontrolModule } from './extractshipmentcontrol.module';

describe('ExtractshipmentcontrolModule', () => {
  let extractshipmentcontrolModule: ExtractshipmentcontrolModule;

  beforeEach(() => {
    extractshipmentcontrolModule = new ExtractshipmentcontrolModule();
  });

  it('should create an instance', () => {
    expect(extractshipmentcontrolModule).toBeTruthy();
  });
});
