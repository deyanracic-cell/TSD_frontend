import { MerchandiserControlModule } from './merchandiser-control.module';

describe('MerchandiserControlModule', () => {
  let merchandiserControlModule: MerchandiserControlModule;

  beforeEach(() => {
    merchandiserControlModule = new MerchandiserControlModule();
  });

  it('should create an instance', () => {
    expect(merchandiserControlModule).toBeTruthy();
  });
});
