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

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || '';

// Default center: Kerala, India
const DEFAULT_CENTER: [number, number] = [76.27, 10.02];
const DEFAULT_ZOOM = 12;

export function LocationPicker({ value, onChange }: LocationPickerProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);

  const [address, setAddress] = useState(value?.address ?? '');
  const [searchQuery, setSearchQuery] = useState('');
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

  // Forward geocode search query to get coordinates
  const forwardGeocode = useCallback(async (query: string) => {
    if (!MAPBOX_TOKEN || !query.trim()) return null;
    setSearching(true);
    try {
      const res = await fetch(
        `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_TOKEN}&limit=1&country=in`
      );
      const data = await res.json();
      const feature = data.features?.[0];
      if (feature) {
        return {
          lng: feature.center[0] as number,
          lat: feature.center[1] as number,
          address: feature.place_name as string,
        };
      }
      return null;
    } catch {
      return null;
    } finally {
      setSearching(false);
    }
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

  // Handle search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await forwardGeocode(searchQuery);
    if (result) {
      placeMarker(result.lat, result.lng);
      setAddress(result.address);
      map.current?.flyTo({ center: [result.lng, result.lat], zoom: 15 });
      onChange({ lat: result.lat, lng: result.lng, address: result.address });
    }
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
      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search a location... (e.g., MG Road, Kochi)"
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm placeholder:text-gray-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
        />
        <button
          type="submit"
          disabled={searching}
          className="shrink-0 rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-50 transition-colors"
        >
          {searching ? '...' : 'Search'}
        </button>
      </form>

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
