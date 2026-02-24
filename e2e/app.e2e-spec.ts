import { HMSProjectPage } from './app.po';

describe('hms-project App', function() {
  let page: HMSProjectPage;

  beforeEach(() => {
    page = new HMSProjectPage();
  });

  it('should display message saying app works', () => {
    page.navigateTo();
    expect(page.getParagraphText()).toEqual('app works!');
  });
});
