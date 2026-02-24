import { HumanizeDateTimePipe } from './humanize-date-time.pipe';

describe('HumanizeDateTimePipe', () => {
  it('create an instance', () => {
    const pipe = new HumanizeDateTimePipe();
    expect(pipe).toBeTruthy();
  });
});
