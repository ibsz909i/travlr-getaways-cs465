import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { TripDataService } from '../../services/trip-data';

import { TripForm } from './trip-form';

describe('TripForm', () => {
    let component: TripForm;
    let fixture: ComponentFixture<TripForm>;
    const tripService = {
        getTrip: vi.fn().mockName('getTrip'),
        addTrip: vi.fn().mockName('addTrip').mockReturnValue(of({})),
        updateTrip: vi.fn().mockName('updateTrip').mockReturnValue(of({})),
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
        expect(component['form'].invalid).toBe(true);
        expect(tripService.addTrip).not.toHaveBeenCalled();
    });
});
