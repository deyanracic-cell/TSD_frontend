import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageSpvsComponent } from './message-spvs.component';

describe('MessageSpvsComponent', () => {
  let component: MessageSpvsComponent;
  let fixture: ComponentFixture<MessageSpvsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ MessageSpvsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MessageSpvsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
