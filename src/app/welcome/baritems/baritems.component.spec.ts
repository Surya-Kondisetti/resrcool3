import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaritemsComponent } from './baritems.component';

describe('BaritemsComponent', () => {
  let component: BaritemsComponent;
  let fixture: ComponentFixture<BaritemsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BaritemsComponent]
    });
    fixture = TestBed.createComponent(BaritemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
