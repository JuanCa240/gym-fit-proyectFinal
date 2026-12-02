// Representa una ubicación geográfica.
export interface Coordinates {

    latitude: number;
    longitude: number;

}

// Representa una sede del gimnasio TuGym.
export interface GymLocation extends Coordinates {

    id: string;
    name: string;
    address: string;
    city: string;

}

// Representa una sede junto con su distancia
// respecto a la ubicación del usuario.
export interface NearbyGymLocation extends GymLocation {

    distance: number;

}

// Representa el último resultado de geolocalización.
export interface StoredLocation {

    locationId: string;
    distance: number;
    updatedAt: string;

}