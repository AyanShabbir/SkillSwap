// components/ui/LocationPrompt.jsx
// Shown when we need location to show nearby skills.
// Friendly, explains why, has a manual fallback.

import { useLocationStore } from '../../store/locationStore';

export default function LocationPrompt() {
  const { requestLocation, permissionState } = useLocationStore();

  return (
    <div className="card p-6 text-center max-w-md mx-auto mt-12">
      <div className="text-4xl mb-3">📍</div>
      <h2 className="font-semibold text-gray-900 text-lg mb-2">
        Where are you?
      </h2>
      <p className="text-gray-600 text-sm mb-4 leading-relaxed">
        SkillSwap is hyperlocal — we show you people in your neighborhood.
        We only use your location to find nearby listings and never share it with anyone.
      </p>

      {permissionState === 'denied' ? (
        <div className="text-sm text-gray-500 bg-sand-100 rounded-lg p-3">
          Location access was denied. You can enable it in your browser settings,
          or browse all listings without a location filter.
        </div>
      ) : (
        <button onClick={requestLocation} className="btn-primary w-full">
          Share my location
        </button>
      )}
    </div>
  );
}