import { resources } from '../data/resources';
import { calculateDistance } from './geocode';

export function matchResource(emergencyType, userLocation) {
  const normalizedType = emergencyType?.toUpperCase?.() || 'OTHER';
  const category = resources[normalizedType] || resources['OTHER'];
  
  if (!userLocation || !userLocation.lat || !userLocation.lng) {
    // Return first resource implicitly if we don't have location
    return category[0];
  }

  let nearest = category[0];
  let minDistance = Infinity;

  category.forEach(res => {
    const dist = calculateDistance(userLocation.lat, userLocation.lng, res.lat, res.lng);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = res;
    }
  });

  // Calculate dynamic ETA (assuming 20 km/h average speed in city traffic => ~3 mins per km)
  // Ensure a minimum ETA of 3 mins
  const dynamicEta = Math.max(3, Math.round(minDistance * 3));
  
  return { ...nearest, eta: dynamicEta, distanceKm: minDistance };
}

