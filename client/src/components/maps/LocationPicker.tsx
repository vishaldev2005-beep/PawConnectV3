'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

interface LocationValue {
  lat: number;
  lng: number;
  address?: string;
}

interface LocationPickerProps {
  value?: LocationValue;
  onChange: (location: LocationValue) => void;
}

interface GeocodeSuggestion {
  lat: number;
  lng: number;
  place_name: string;
  text: string;
}

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

// Default center: Kerala, India
const DEFAULT_CENTER: [number, number] = [76.27, 10.02];
const DEFAULT_ZOOM = 12;

export function LocationPicker({ value, onChange }: LocationPickerProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [address, setAddress] = useState(value?.address ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searching, setSearching] = useState(false);

  // Reverse geocode coordinates to get address
  const reverseGeocode = useCallback(async (lat: number, lng: number) => {
    if (!MAPBOX_TOKEN) return '';
    try {
      const res = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&limit=1`
      );
      const data = await res.json();
      return data.features?.[0]?.place_name || '';
    } catch {
      return '';
    }
  }, []);

  // Forward geocode — returns multiple suggestions
  const fetchSuggestions = useCallback(async (query: string) => {
    if (!MAPBOX_TOKEN || !query.trim()) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    setSearching(true);
    try {
      const res = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&limit=5&country=in`
      );
      const data = await res.json();
      const results: GeocodeSuggestion[] = (data.features || []).map(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (f: any) => ({
          lat: f.center[1],
          lng: f.center[0],
          place_name: f.place_name,
          text: f.text,
        })
      );
      setSuggestions(results);
      setShowDropdown(results.length > 0);
    } catch {
      setSuggestions([]);
      setShowDropdown(false);
    } finally {
      setSearching(false);
    }
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Place or move marker
  const placeMarker = useCallback((lat: number, lng: number) => {
    if (!map.current) return;

    if (marker.current) {
      marker.current.setLngLat([lng, lat]);
    } else {
      marker.current = new mapboxgl.Marker({ color: '#f59e0b' })
        .setLngLat([lng, lat])
        .addTo(map.current);
    }
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !MAPBOX_TOKEN) return;

    mapboxgl.accessToken = MAPBOX_TOKEN;

    const center: [number, number] = value
      ? [value.lng, value.lat]
      : DEFAULT_CENTER;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center,
      zoom: value ? 15 : DEFAULT_ZOOM,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Place initial marker if value exists
    if (value) {
      placeMarker(value.lat, value.lng);
    }

    // Click to place marker
    map.current.on('click', async (e) => {
      const { lat, lng } = e.lngLat;
      placeMarker(lat, lng);

      const addr = await reverseGeocode(lat, lng);
      setAddress(addr);
      onChange({ lat, lng, address: addr || undefined });
    });

    // Try to get user's current location
    if (!value && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          map.current?.flyTo({ center: [longitude, latitude], zoom: 14 });
        },
        () => {
          // Geolocation denied — stay at default
        },
        { timeout: 5000 }
      );
    }

    return () => {
      map.current?.remove();
      map.current = null;
      marker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle typing in search — debounced
  const handleSearchInput = (query: string) => {
    setSearchQuery(query);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    debounceRef.current = setTimeout(() => fetchSuggestions(query), 300);
  };

  // Handle selecting a suggestion
  const handleSelectSuggestion = (s: GeocodeSuggestion) => {
    placeMarker(s.lat, s.lng);
    setAddress(s.place_name);
    setSearchQuery(s.place_name);
    setShowDropdown(false);
    setSuggestions([]);
    map.current?.flyTo({ center: [s.lng, s.lat], zoom: 15 });
    onChange({ lat: s.lat, lng: s.lng, address: s.place_name });
  };

  // Fallback if no Mapbox token
  if (!MAPBOX_TOKEN) {
    return (
      <div className="w-full rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className="mb-3 text-sm text-gray-600 font-medium">Location Details</p>
        <p className="mb-3 text-xs text-amber-600">
          Map not configured. Enter coordinates manually (right-click on Google Maps to copy).
        </p>
        <ManualInput value={value} address={address} setAddress={setAddress} onChange={onChange} />
      </div>
    );
  }

  return (
    <div className="w-full space-y-3">
      {/* Search bar with autocomplete */}
      <div className="relative" ref={dropdownRef}>
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchInput(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            placeholder="Search a location... (e.g., MG Road, Kochi)"
            className="block w-full rounded-md border border-gray-300 px-3 py-2 pr-9 text-sm placeholder:text-gray-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
          />
          {searching && (
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
            </div>
          )}
        </div>

        {showDropdown && (
          <ul className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white py-1 shadow-lg">
            {suggestions.map((s, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => handleSelectSuggestion(s)}
                  className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-amber-50 transition-colors"
                >
                  <svg
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2}
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                  </svg>
                  <span className="text-gray-700">{s.place_name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Map */}
      <div
        ref={mapContainer}
        className="h-72 w-full rounded-lg border border-gray-200 overflow-hidden"
      />

      {/* Hint */}
      <p className="text-xs text-gray-400">
        Click on the map to place a pin, or search for a location above.
      </p>

      {/* Selected location info */}
      {value && (
        <div className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">
          <span className="font-medium">Selected:</span>{' '}
          {address || `${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}`}
        </div>
      )}
    </div>
  );
}

// Fallback manual input (when Mapbox token is missing)
function ManualInput({
  value,
  address,
  setAddress,
  onChange,
}: {
  value?: LocationValue;
  address: string;
  setAddress: (a: string) => void;
  onChange: (loc: LocationValue) => void;
}) {
  const [lat, setLat] = useState(value?.lat?.toString() ?? '');
  const [lng, setLng] = useState(value?.lng?.toString() ?? '');

  const handleUpdate = () => {
    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);
    if (!isNaN(parsedLat) && !isNaN(parsedLng)) {
      onChange({ lat: parsedLat, lng: parsedLng, address: address || undefined });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Latitude *</label>
        <input
          type="number"
          step="any"
          value={lat}
          onChange={(e) => setLat(e.target.value)}
          onBlur={handleUpdate}
          placeholder="e.g. 10.0261"
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder:text-gray-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Longitude *</label>
        <input
          type="number"
          step="any"
          value={lng}
          onChange={(e) => setLng(e.target.value)}
          onBlur={handleUpdate}
          placeholder="e.g. 76.3125"
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder:text-gray-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Address</label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          onBlur={handleUpdate}
          placeholder="e.g. MG Road, Kochi"
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder:text-gray-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
        />
      </div>
    </div>
  );
}
