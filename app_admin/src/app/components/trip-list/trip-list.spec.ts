import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { Trip } from '../../models/trip.model';
import { TripDataService } from '../../services/trip-data';

import { TripList } from './trip-list';

describe('TripList', () => {
    let component: TripList;
    let fixture: ComponentFixture<TripList>;
    const mockTrips = [
        new Trip({
            order: 1,
            code: 'gale-reef',
            name: 'Gale Reef',
            image: 'reef1.jpg',
            alt: 'Gale Reef',
            date: 'March 10, 2026',
            summary: 'A calm reef trip with clear water.',
            description: 'Description',
            details: 'Details',
        }),
        new Trip({
            order: 2,
            code: 'sunset-bay',
            name: 'Sunset Bay',
            image: 'reef2.jpg',
            alt: 'Sunset Bay',
            date: 'April 20, 2026',
            summary: 'An evening reef stop.',
            description: 'Description',
            details: 'Details',
        }),
    ];
    const tripService = {
        getTrips: vi.fn().mockName('getTrips').mockReturnValue(of(mockTrips)),
        deleteTrip: vi.fn().mockName('deleteTrip').mockReturnValue(of(void 0)),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TripList],
            providers: [
                { provide: TripDataService, useValue: tripService },
                {
                    provide: ActivatedRoute,
                    useValue: {
                        queryParamMap: of(convertToParamMap({ status: 'created' })),
                    },
                },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(TripList);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('renders trip cards from mock service data', () => {
        expect(component).toBeTruthy();
        const compiled: HTMLElement = fixture.nativeElement;
        expect(compiled.textContent).toContain('Trip added successfully.');
        expect(compiled.textContent).toContain('Gale Reef');
        expect(compiled.textContent).toContain('Sunset Bay');
        expect(tripService.getTrips).toHaveBeenCalled();
    });
});
