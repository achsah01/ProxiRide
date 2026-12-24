
export type PlacePoint = {
  lat: number;
  lng: number;
};

export type NearbyPlace = {
  id: string;
  name: string;
  address: string;
  location: PlacePoint;
  primaryType: string | null;
  types: string[];
};

type GooglePlace = {
  id?: string;
  displayName?: {
    text?: string;
  };
  formattedAddress?: string;
  location?: {
    latitude?: number;
    longitude?: number;
  };
  primaryType?: string;
  types?: string[];
};

type NearbySearchResponse = {
  places?: GooglePlace[];
};

export class PlacesServiceError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'PlacesServiceError';
  }
}

export const searchNearbyPlaces = async (
  center: PlacePoint,
  radiusMeters = 1000,
): Promise<NearbyPlace[]> => {
  if (
    !Number.isFinite(center.lat) ||
    !Number.isFinite(center.lng) ||
    Math.abs(center.lat) > 90 ||
    Math.abs(center.lng) > 180 ||
    !Number.isFinite(radiusMeters) ||
    radiusMeters <= 0 ||
    radiusMeters > 50000
  ) {
    throw new PlacesServiceError(
      400,
      'A valid search location and radius are required.',
    );
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;

  if (!apiKey) {
    throw new PlacesServiceError(
      503,
      'Google Places API is not configured. Set GOOGLE_PLACES_API_KEY in the backend environment.',
    );
  }

  try {
    const response = await fetch(
      'https://places.googleapis.com/v1/places:searchNearby',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.location,places.primaryType,places.types',
        },
        body: JSON.stringify({
          includedTypes: [
            'subway_station',
            'bus_station',
            'train_station',
            'transit_station',
            'tourist_attraction',
            'shopping_mall',
          ],
          maxResultCount: 20,
          rankPreference: 'DISTANCE',
          locationRestriction: {
            circle: {
              center: {
                latitude: center.lat,
                longitude: center.lng,
              },
              radius: radiusMeters,
            },
          },
          languageCode: 'en',
          regionCode: 'IN',
        }),
        signal: AbortSignal.timeout(12000),
      },
    );

    if (!response.ok) {
      const detail = await response.text();

      console.error(
        'Google Places API request failed:',
        response.status,
        detail.slice(0, 400),
      );

      throw new PlacesServiceError(
        502,
        'Google Places could not find nearby places. Check the Demo Key and try again.',
      );
    }

    const payload =
      await response.json() as NearbySearchResponse;

    return (payload.places ?? [])
      .filter(
        (place) =>
          place.id &&
          place.displayName?.text &&
          Number.isFinite(place.location?.latitude) &&
          Number.isFinite(place.location?.longitude),
      )
      .map((place) => ({
        id: place.id as string,
        name: place.displayName?.text as string,
        address: place.formattedAddress ?? '',
        location: {
          lat: place.location?.latitude as number,
          lng: place.location?.longitude as number,
        },
        primaryType: place.primaryType ?? null,
        types: place.types ?? [],
      }));
  } catch (error) {
    if (error instanceof PlacesServiceError) {
      throw error;
    }

    console.error('Google Places search failed:', error);

    throw new PlacesServiceError(
      502,
      'Nearby place search failed. Please retry.',
    );
  }
};
