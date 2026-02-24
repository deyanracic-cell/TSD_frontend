import { AlcoholInfoModule } from './alcohol-info.module';

describe('AlcoholInfoModule', () => {
  let alcoholInfoModule: AlcoholInfoModule;

  beforeEach(() => {
    alcoholInfoModule = new AlcoholInfoModule();
  });

  it('should create an instance', () => {
    expect(alcoholInfoModule).toBeTruthy();
  });
});
