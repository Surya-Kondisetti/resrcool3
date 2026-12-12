import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MatteesComponent } from './mattees.component';

describe('MatteesComponent', () => {
  let component: MatteesComponent;
  let fixture: ComponentFixture<MatteesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MatteesComponent]
    });
    fixture = TestBed.createComponent(MatteesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
