import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { TripDataService } from '../../services/trip-data';

import { TripForm } from './trip-form';

describe('TripForm', () => {
  let component: TripForm;
  let fixture: ComponentFixture<TripForm>;
  const tripService = {
    getTrip: jasmine.createSpy('getTrip'),
    addTrip: jasmine.createSpy('addTrip').and.returnValue(of({})),
    updateTrip: jasmine.createSpy('updateTrip').and.returnValue(of({})),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TripForm],
      providers: [
        provideRouter([]),
        { provide: TripDataService, useValue: tripService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => null,
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TripForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('requires mock form data before saving', () => {
    expect(component).toBeTruthy();
    component['onSubmit']();
    expect(component['form'].invalid).toBeTrue();
    expect(tripService.addTrip).not.toHaveBeenCalled();
  });
});
