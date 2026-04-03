import { Injectable, signal, PLATFORM_ID, Inject, afterNextRender } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface UserProfile {
  firstName: string;
  lastName: string;
  role: string;
  avatarUrl: string;
  bio: string;
}

export const DEFAULT_PROFILE: UserProfile = {
  firstName: 'Alejandro',
  lastName: 'Sánchez',
  role: 'Director Creativo',
  avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD1NcXJIFONG2kHfnIcCQvq25hnHaaDat-5Ag-2F2TSpsv0OR9wxJXkxvo08kUoyKn-JiaOFZefb4tOOeSqVadDCi5bM23fdUi6c8C2vcpKmb5DhHfug63AOT0pSLBZd8A9seg9BxdGS6e-MsCe1eovgDSakc_v_ZSlbZWV_28-cGJs0sCMBjTm71Mq-48R0b7vmLrwVSbd2EKYlzEkwzNeyP04l7YV6agJhPGcMLh_DDJ6tBTTN8ibaN00iECwM6FRbGN5V2wc4gE2',
  bio: ''
};

@Injectable({ providedIn: 'root' })
export class ProfileService {
  profile = signal<UserProfile>(DEFAULT_PROFILE);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem('user_profile_v1');
      if (stored) {
        try {
          this.profile.set({ ...DEFAULT_PROFILE, ...JSON.parse(stored) });
        } catch (e) {
          console.error('Error parsing profile', e);
        }
      }
    }
  }

  updateProfile(newProfile: UserProfile) {
    this.profile.set(newProfile);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('user_profile_v1', JSON.stringify(newProfile));
    }
  }
}
