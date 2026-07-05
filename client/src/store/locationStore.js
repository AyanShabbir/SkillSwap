// store/locationStore.js
// Stores the user's current location for skill discovery.
// We ask for permission once, then remember it.

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useLocationStore = create(
  persist(
    (set) => ({
      longitude:    null,
      latitude:     null,
      neighborhood: null,
      city:         null,
      permissionState: 'unknown',  // 'unknown' | 'granted' | 'denied'

      setLocation: ({ longitude, latitude, neighborhood, city }) => {
        set({ longitude, latitude, neighborhood, city, permissionState: 'granted' });
      },

      setDenied: () => set({ permissionState: 'denied' }),

      // Request geolocation from the browser
      requestLocation: () => {
        if (!navigator.geolocation) {
          set({ permissionState: 'denied' });
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            set({
              longitude:       position.coords.longitude,
              latitude:        position.coords.latitude,
              permissionState: 'granted',
            });
          },
          () => {
            set({ permissionState: 'denied' });
          },
          { enableHighAccuracy: false, timeout: 10000 }
        );
      },
    }),
    {
      name: 'skillswap-location',
      partialize: (state) => ({
        longitude:       state.longitude,
        latitude:        state.latitude,
        neighborhood:    state.neighborhood,
        city:            state.city,
        permissionState: state.permissionState,
      }),
    }
  )
);