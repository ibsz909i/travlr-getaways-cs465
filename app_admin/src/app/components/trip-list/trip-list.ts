
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Trip } from '../../models/trip.model';
import { TripDataService } from '../../services/trip-data';
import { TripCard } from '../trip-card/trip-card';

@Component({
  selector: 'app-trip-list',
  imports: [FormsModule, RouterLink, TripCard],
  templateUrl: './trip-list.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './trip-list.css',
})
export class TripList implements OnInit {
  private readonly tripService = inject(TripDataService);
  private readonly route = inject(ActivatedRoute);

  protected trips: Trip[] = [];
  protected searchTerm = '';
  protected loading = true;
  protected errorMessage = '';
  protected statusMessage = '';

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const status = params.get('status');
      this.statusMessage =
        status === 'loggedin'
          ? 'You are signed in. Admin trip tools are ready.'
          : status === 'created'
            ? 'Trip added successfully.'
            : status === 'updated'
              ? 'Trip updated successfully.'
              : status === 'deleted'
                ? 'Trip deleted successfully.'
                : '';
    });

    this.loadTrips();
  }

  protected get filteredTrips() {
    const query = this.searchTerm.trim().toLowerCase();

    if (!query) {
      return this.trips;
    }

    return this.trips.filter((trip) =>
      [trip.name, trip.code, trip.summary].some((value) =>
        value.toLowerCase().includes(query)
      )
    );
  }

  protected deleteTrip(code: string) {
    if (!globalThis.confirm(`Delete trip "${code}"?`)) {
      return;
    }

    this.tripService.deleteTrip(code).subscribe({
      next: () => {
        this.statusMessage = 'Trip deleted successfully.';
        this.loadTrips();
      },
      error: (error) => {
        this.errorMessage =
          error?.status === 401
            ? 'Your admin login has expired. Please sign in again.'
            : 'Trip could not be deleted right now.';
      },
    });
  }

  private loadTrips() {
    this.loading = true;
    this.errorMessage = '';

    this.tripService.getTrips().subscribe({
      next: (trips) => {
        this.trips = trips;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage =
          error?.status === 401
            ? 'Please sign in to load the admin trip list.'
            : 'Trip data could not be loaded.';
        this.loading = false;
      },
    });
  }
}
