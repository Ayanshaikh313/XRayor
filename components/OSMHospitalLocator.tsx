"use client"

import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Phone, Clock, Star, Eye, Search, Filter } from 'lucide-react';

// Type definitions
interface Location {
  lat: number;
  lng: number;
}

interface HospitalTags {
  name?: string;
  'name:en'?: string;
  amenity?: string;
  healthcare?: string;
  'healthcare:speciality'?: string;
  'addr:housenumber'?: string;
  'addr:street'?: string;
  'addr:city'?: string;
  'addr:postcode'?: string;
  phone?: string;
  'contact:phone'?: string;
  website?: string;
  'contact:website'?: string;
  email?: string;
  'contact:email'?: string;
  emergency?: string;
  opening_hours?: string;
  wheelchair?: string;
  [key: string]: string | undefined;
}

interface Hospital {
  id: string | number;
  name: string;
  type: string;
  speciality: string | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  email: string | null;
  emergency: boolean;
  lat: number;
  lng: number;
  distance: number;
  openingHours: string | null;
  wheelchairAccess: string | null;
  tags: HospitalTags;
}

interface OverpassElement {
  id: string | number;
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags: HospitalTags;
}

interface OverpassResponse {
  elements: OverpassElement[];
}

interface BoundingBox {
  south: number;
  west: number;
  north: number;
  east: number;
}

type FilterType = 'all' | 'eye' | 'emergency' | 'hospital' | 'clinic';

// Extend Window interface for Leaflet
declare global {
  interface Window {
    L?: any;
    openDirections?: (lat: number, lng: number) => void;
  }
}

const OSMHospitalLocator: React.FC = () => {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const [searchRadius, setSearchRadius] = useState<number>(10000); // 10km default
  const [filterType, setFilterType] = useState<FilterType>('all');
  
  const mapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  // Load Leaflet CSS and JS
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Load Leaflet CSS
      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css';
        document.head.appendChild(link);
      }

      // Load Leaflet JS
      if (!window.L) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
        script.onload = () => {
          if (userLocation) {
            initializeMap();
          }
        };
        document.head.appendChild(script);
      } else if (userLocation) {
        initializeMap();
      }
    }
  }, [userLocation]);

  const initializeMap = (): void => {
    if (!window.L || !userLocation || !mapRef.current) return;

    // Clear existing map
    if (leafletMapRef.current) {
      leafletMapRef.current.remove();
    }

    // Initialize map
    const map = window.L.map(mapRef.current).setView([userLocation.lat, userLocation.lng], 12);

    // Add OpenStreetMap tiles
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map);

    // Add user location marker
    const userIcon = window.L.divIcon({
      className: 'user-location-marker',
      html: `<div style="
        width: 20px; 
        height: 20px; 
        background: #4285F4; 
        border: 3px solid white; 
        border-radius: 50%; 
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      "></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    window.L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
      .addTo(map)
      .bindPopup('Your Location')
      .openPopup();

    leafletMapRef.current = map;
    searchNearbyHospitals();
  };

  const searchNearbyHospitals = async (): Promise<void> => {
    if (!userLocation) return;

    setLoading(true);
    setError(null);

    try {
      // Clear existing markers
      markersRef.current.forEach((marker: any) => {
        if (leafletMapRef.current) {
          leafletMapRef.current.removeLayer(marker);
        }
      });
      markersRef.current = [];

      // Calculate bounding box
      const radiusInDegrees: number = searchRadius / 111000; // Rough conversion: 1 degree ≈ 111km
      const bbox: BoundingBox = {
        south: userLocation.lat - radiusInDegrees,
        west: userLocation.lng - radiusInDegrees,
        north: userLocation.lat + radiusInDegrees,
        east: userLocation.lng + radiusInDegrees
      };

      // Overpass API query for hospitals
      const overpassQuery: string = `
        [out:json][timeout:25];
        (
          nwr["amenity"="hospital"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
          nwr["amenity"="clinic"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
          nwr["healthcare"="hospital"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
          nwr["healthcare"="clinic"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
          nwr["healthcare:speciality"="ophthalmology"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
        );
        out geom;
      `;

      const response: Response = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        body: overpassQuery,
        headers: {
          'Content-Type': 'text/plain',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch hospital data');
      }

      const data: OverpassResponse = await response.json();
      const hospitalData: Hospital[] = processHospitalData(data.elements);
      
      setHospitals(hospitalData);
      addHospitalMarkers(hospitalData);
      
    } catch (error) {
      console.error('Error searching hospitals:', error);
      setError('Failed to search for nearby hospitals. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const processHospitalData = (elements: OverpassElement[]): Hospital[] => {
    return elements
      .filter((element: OverpassElement) => element.tags && (element.lat || element.center))
      .map((element: OverpassElement): Hospital | null => {
        const tags: HospitalTags = element.tags;
        const lat: number | undefined = element.lat || (element.center && element.center.lat);
        const lon: number | undefined = element.lon || (element.center && element.center.lon);
        
        if (!lat || !lon || !userLocation) return null;

        const distance: number = calculateDistance(userLocation.lat, userLocation.lng, lat, lon);
        
        return {
          id: element.id,
          name: tags.name || tags['name:en'] || 'Hospital',
          type: tags.amenity || tags.healthcare || 'hospital',
          speciality: tags['healthcare:speciality'] || null,
          address: formatAddress(tags),
          phone: tags.phone || tags['contact:phone'] || null,
          website: tags.website || tags['contact:website'] || null,
          email: tags.email || tags['contact:email'] || null,
          emergency: tags.emergency === 'yes',
          lat: lat,
          lng: lon,
          distance: distance,
          openingHours: tags.opening_hours || null,
          wheelchairAccess: tags.wheelchair || null,
          tags: tags
        };
      })
      .filter((hospital: Hospital | null): hospital is Hospital => hospital !== null)
      .sort((a: Hospital, b: Hospital) => a.distance - b.distance)
      .slice(0, 20); // Limit to 20 closest hospitals
  };

  const formatAddress = (tags: HospitalTags): string | null => {
    const addressParts: string[] = [];
    if (tags['addr:housenumber']) addressParts.push(tags['addr:housenumber']);
    if (tags['addr:street']) addressParts.push(tags['addr:street']);
    if (tags['addr:city']) addressParts.push(tags['addr:city']);
    if (tags['addr:postcode']) addressParts.push(tags['addr:postcode']);
    
    return addressParts.length > 0 ? addressParts.join(', ') : null;
  };

  const addHospitalMarkers = (hospitalData: Hospital[]): void => {
    if (!leafletMapRef.current || !window.L) return;

    hospitalData.forEach((hospital: Hospital) => {
      const isEyeHospital: boolean = hospital.speciality === 'ophthalmology' || 
                           hospital.name.toLowerCase().includes('eye') ||
                           hospital.name.toLowerCase().includes('vision');

      const hospitalIcon = window.L.divIcon({
        className: 'hospital-marker',
        html: `<div style="
          width: 24px; 
          height: 24px; 
          background: ${isEyeHospital ? '#DC2626' : '#059669'}; 
          border: 2px solid white; 
          border-radius: 50%; 
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          color: white;
          font-size: 12px;
          font-weight: bold;
        ">${isEyeHospital ? '👁' : '+'}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = window.L.marker([hospital.lat, hospital.lng], { icon: hospitalIcon })
        .addTo(leafletMapRef.current);

      const popupContent: string = `
        <div style="min-width: 200px;">
          <h3 style="margin: 0 0 8px 0; font-weight: bold;">${hospital.name}</h3>
          ${hospital.address ? `<p style="margin: 4px 0; font-size: 13px; color: #666;">${hospital.address}</p>` : ''}
          <p style="margin: 4px 0; font-size: 13px;"><strong>Distance:</strong> ${hospital.distance} km</p>
          ${hospital.phone ? `<p style="margin: 4px 0; font-size: 13px;"><strong>Phone:</strong> ${hospital.phone}</p>` : ''}
          ${hospital.emergency ? `<p style="margin: 4px 0; font-size: 13px; color: red;"><strong>Emergency Services Available</strong></p>` : ''}
          <button onclick="window.openDirections(${hospital.lat}, ${hospital.lng})" 
                  style="background: #3B82F6; color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 12px; cursor: pointer; margin-top: 8px;">
            Get Directions
          </button>
        </div>
      `;

      marker.bindPopup(popupContent);
      
      marker.on('click', () => {
        setSelectedHospital(hospital);
      });

      markersRef.current.push(marker);
    });
  };

  const getCurrentLocation = (): void => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position: GeolocationPosition) => {
        const location: Location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setUserLocation(location);
        setLoading(false);
      },
      (error: GeolocationPositionError) => {
        setError('Unable to retrieve your location. Please enable location services.');
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R: number = 6371; // Radius of the Earth in km
    const dLat: number = (lat2 - lat1) * Math.PI / 180;
    const dLng: number = (lng2 - lng1) * Math.PI / 180;
    const a: number = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c: number = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d: number = R * c;
    return parseFloat(d.toFixed(1));
  };

  const openDirections = (lat: number, lng: number): void => {
    if (!userLocation) return;
    const url: string = `https://www.openstreetmap.org/directions?from=${userLocation.lat},${userLocation.lng}&to=${lat},${lng}`;
    window.open(url, '_blank');
  };

  // Make openDirections available globally for popup buttons
  useEffect(() => {
    window.openDirections = openDirections;
    return () => {
      delete window.openDirections;
    };
  }, [userLocation]);

  const filteredHospitals: Hospital[] = hospitals.filter((hospital: Hospital) => {
    if (filterType === 'all') return true;
    if (filterType === 'eye') return hospital.speciality === 'ophthalmology' || 
                                   hospital.name.toLowerCase().includes('eye') ||
                                   hospital.name.toLowerCase().includes('vision');
    if (filterType === 'emergency') return hospital.emergency;
    return hospital.type === filterType;
  });

  const handleRadiusChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    setSearchRadius(Number(e.target.value));
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    setFilterType(e.target.value as FilterType);
  };

  const handleHospitalClick = (hospital: Hospital): void => {
    setSelectedHospital(hospital);
  };

  const handleDirectionsClick = (e: React.MouseEvent, hospital: Hospital): void => {
    e.stopPropagation();
    openDirections(hospital.lat, hospital.lng);
  };

  const closeModal = (): void => {
    setSelectedHospital(null);
  };

  return (
    <div className="max-w-7xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
          <Eye className="text-blue-600" />
          Find Nearby Hospitals
        </h1>
        <p className="text-gray-600">Locate hospitals and eye care specialists using OpenStreetMap</p>
      </div>

      {!userLocation && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-blue-900">Enable Location Access</h3>
              <p className="text-blue-700">Allow location access to find nearby hospitals</p>
            </div>
            <button
              onClick={getCurrentLocation}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50 flex items-center gap-2 transition-colors"
            >
              <Navigation size={20} />
              {loading ? 'Getting Location...' : 'Get My Location'}
            </button>
          </div>
          {error && (
            <div className="mt-3 text-red-600 text-sm bg-red-50 p-3 rounded-md">{error}</div>
          )}
        </div>
      )}

      {userLocation && (
        <>
          {/* Search Controls */}
          <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center gap-2">
                <Search size={20} className="text-gray-500" />
                <label className="text-sm font-medium text-gray-700">Search Radius:</label>
                <select 
                  value={searchRadius} 
                  onChange={handleRadiusChange}
                  className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={5000}>5 km</option>
                  <option value={10000}>10 km</option>
                  <option value={20000}>20 km</option>
                  <option value={50000}>50 km</option>
                </select>
              </div>
              
              <div className="flex items-center gap-2">
                <Filter size={20} className="text-gray-500" />
                <label className="text-sm font-medium text-gray-700">Filter:</label>
                <select 
                  value={filterType} 
                  onChange={handleFilterChange}
                  className="border border-gray-300 rounded-md px-3 py-1 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Hospitals</option>
                  <option value="eye">Eye Specialists</option>
                  <option value="emergency">Emergency Services</option>
                  <option value="hospital">Hospitals Only</option>
                  <option value="clinic">Clinics Only</option>
                </select>
              </div>

              <button
                onClick={searchNearbyHospitals}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50 flex items-center gap-2 transition-colors"
              >
                <Search size={16} />
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Map */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="p-4 bg-gray-50 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Map View</h2>
                <p className="text-sm text-gray-600">🔴 Eye Specialists • 🟢 General Hospitals</p>
              </div>
              <div 
                ref={mapRef}
                className="h-96 w-full"
                style={{ minHeight: '400px' }}
              />
            </div>

            {/* Hospital List */}
            <div className="bg-white rounded-lg shadow-lg">
              <div className="p-4 border-b bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-900">
                  Nearby Hospitals ({filteredHospitals.length})
                </h2>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {loading ? (
                  <div className="p-6 text-center text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p>Searching for nearby hospitals...</p>
                  </div>
                ) : filteredHospitals.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <MapPin className="mx-auto mb-2" size={48} />
                    <p>No hospitals found in the selected area.</p>
                    <p className="text-sm mt-1">Try increasing the search radius.</p>
                  </div>
                ) : (
                  filteredHospitals.map((hospital: Hospital) => (
                    <div 
                      key={hospital.id} 
                      className="p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => handleHospitalClick(hospital)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{hospital.name}</h3>
                            {hospital.speciality === 'ophthalmology' && (
                              <Eye size={16} className="text-red-600" title="Eye Specialist" />
                            )}
                            {hospital.emergency && (
                              <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                                Emergency
                              </span>
                            )}
                          </div>
                          
                          {hospital.address && (
                            <p className="text-sm text-gray-600 mb-2">{hospital.address}</p>
                          )}
                          
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span>{hospital.distance} km away</span>
                            <span className="capitalize">{hospital.type}</span>
                            {hospital.wheelchairAccess === 'yes' && (
                              <span className="text-green-600">♿ Accessible</span>
                            )}
                          </div>
                        </div>
                        
                        <button
                          onClick={(e) => handleDirectionsClick(e, hospital)}
                          className="ml-4 text-blue-600 hover:text-blue-800 p-2 rounded-full hover:bg-blue-50 transition-colors"
                          title="Get Directions"
                        >
                          <Navigation size={20} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Hospital Details Modal */}
      {selectedHospital && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    {selectedHospital.name}
                    {selectedHospital.speciality === 'ophthalmology' && (
                      <Eye size={20} className="text-red-600" />
                    )}
                  </h3>
                  <p className="text-sm text-gray-600 capitalize">{selectedHospital.type}</p>
                </div>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                >
                  ×
                </button>
              </div>
              
              {selectedHospital.address && (
                <div className="mb-4">
                  <div className="flex items-start gap-2">
                    <MapPin className="text-gray-500 mt-1 flex-shrink-0" size={16} />
                    <div>
                      <span className="text-sm text-gray-600">{selectedHospital.address}</span>
                      <div className="text-xs text-gray-500 mt-1">
                        {selectedHospital.distance} km from your location
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedHospital.phone && (
                <div className="mb-4">
                  <div className="flex items-center gap-2">
                    <Phone className="text-gray-500 flex-shrink-0" size={16} />
                    <a 
                      href={`tel:${selectedHospital.phone}`}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      {selectedHospital.phone}
                    </a>
                  </div>
                </div>
              )}

              {selectedHospital.openingHours && (
                <div className="mb-4">
                  <div className="flex items-start gap-2">
                    <Clock className="text-gray-500 mt-1 flex-shrink-0" size={16} />
                    <div className="text-sm text-gray-600">
                      <div className="font-medium mb-1">Opening Hours:</div>
                      <div className="text-xs">{selectedHospital.openingHours}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => openDirections(selectedHospital.lat, selectedHospital.lng)}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <Navigation size={16} />
                  Directions
                </button>
                
                {selectedHospital.phone && (
                  <a
                    href={`tel:${selectedHospital.phone}`}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <Phone size={16} />
                    Call
                  </a>
                )}
              </div>

              {selectedHospital.website && (
                <a
                  href={selectedHospital.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full text-center text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Visit Website
                </a>
              )}

              {/* Additional Features */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {selectedHospital.emergency && (
                    <div className="bg-red-50 text-red-700 px-2 py-1 rounded text-center">
                      Emergency Services
                    </div>
                  )}
                  {selectedHospital.wheelchairAccess === 'yes' && (
                    <div className="bg-green-50 text-green-700 px-2 py-1 rounded text-center">
                      Wheelchair Accessible
                    </div>
                  )}
                  {selectedHospital.speciality && (
                    <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-center">
                      {selectedHospital.speciality}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OSMHospitalLocator;