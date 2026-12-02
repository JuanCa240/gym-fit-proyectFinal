import {Component,inject,AfterViewInit,OnDestroy,ViewChild,ElementRef, OnInit} from '@angular/core';
import { GeolocationService } from '../../core/services/geolocation.service';
import {Coordinates,GymLocation,NearbyGymLocation, StoredLocation} from '../../core/models/location.model';
import { GYM_LOCATIONS } from '../../core/data/gym-locations.data';
import * as L from 'leaflet';


@Component({
    selector: 'app-locations',
    standalone: true,
    templateUrl: './location.html',
    styleUrl: './location.css'
})
export class Locations implements AfterViewInit, OnDestroy, OnInit {

    // ==========================================
    // INYECCIÓN DE DEPENDENCIAS
    // ==========================================

    private readonly geolocationService = inject(GeolocationService);

    // ==========================================
    // PROPIEDADES DEL MAPA
    // ==========================================

    // Referencia al contenedor HTML del mapa.
    @ViewChild('mapContainer')
    private mapContainer!: ElementRef<HTMLDivElement>;

    // Instancia del mapa.
    private map: L.Map | null = null;

    // Grupo de marcadores de las sedes.
    private locationMarkers = L.layerGroup();

    // Marcador de la ubicación del usuario.
    private userMarker: L.CircleMarker | null = null;

    // Controla si el componente fue destruido.
    private isDestroyed = false;



    // ==========================================
    // ESTADO DEL COMPONENTE
    // ==========================================

    // Contiene todas las sedes de TuGym.
    readonly locations: GymLocation[] = GYM_LOCATIONS;

    // Ubicación actual del usuario.
    userLocation: Coordinates | null = null;

    // Sedes ordenadas por distancia.
    nearbyLocations: NearbyGymLocation[] = [];

    // Controla el estado de carga.
    isLoading = false;

    // Almacena los mensajes de error.
    errorMessage = '';

    // Última recomendación almacenada.
    storedLocation: StoredLocation | null = null;

    // Controla si la recomendación proviene de localStorage.
    isStoredRecommendation = false;

    // Mensaje relacionado con el almacenamiento.
    storageMessage = '';

    // ==========================================
    // CICLOS DE VIDA
    // ==========================================
    ngOnInit(): void {
        this.restoreStoredLocation();
    }

    ngAfterViewInit(): void {
        this.initializeMap();
    }

    ngOnDestroy(): void {

        this.isDestroyed = true;

        this.locationMarkers.clearLayers();

        this.map?.remove();

        this.map = null;
        this.userMarker = null;

    }

    // ==========================================
    // INICIALIZAR MAPA
    // ==========================================

    private initializeMap(): void {

        // Centra inicialmente el mapa en Manizales.
        this.map = L.map(this.mapContainer.nativeElement)
            .setView([5.0600, -75.5000], 13);

        // Agrega el mapa base de OpenStreetMap.
        L.tileLayer(
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
                maxZoom: 19,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }
        ).addTo(this.map);

        // Agrega el grupo de marcadores al mapa.
        this.locationMarkers.addTo(this.map);

        // Muestra las sedes.
        this.renderLocationMarkers();

        // Ajusta el mapa para visualizar todas las sedes.
        this.fitMapBounds();

    }


    // ==========================================
    // OBTENER UBICACIÓN
    // ==========================================

    async getUserLocation(): Promise<void> {
        if (this.isLoading) {
            return;
        }

        this.isLoading = true;
        this.errorMessage = '';
        this.storageMessage = '';

        try {

            const position =
                await this.geolocationService.getCurrentPosition();

            if (this.isDestroyed) {
                return;
            }

            this.userLocation = position;

            this.isStoredRecommendation = false;

            this.calculateNearbyLocations();

            // Guarda la nueva recomendación.
            this.saveNearestLocation();

            this.renderLocationMarkers();

            this.renderUserMarker();

            this.fitMapBounds();

        } catch (error) {

            if (this.isDestroyed) {
                return;
            }

            this.userLocation = null;
            this.nearbyLocations = [];
            this.isStoredRecommendation = false;

            this.errorMessage = error instanceof Error
                ? error.message
                : 'No fue posible obtener tu ubicación.';

            // Recupera la recomendación anterior si existe.
            this.restoreStoredLocation();

            this.removeUserMarker();
            this.renderLocationMarkers();
            this.fitMapBounds();

        } finally {

            this.isLoading = false;

        }

    }

    // ==========================================
    // CALCULAR SEDES CERCANAS
    // ==========================================

    private calculateNearbyLocations(): void {

        const userLocation = this.userLocation;

        if (!userLocation) {
            return;
        }

        this.nearbyLocations = this.locations

            // Agrega la distancia a cada sede.
            .map(location => ({

                ...location,

                distance:
                    this.geolocationService.calculateDistance(
                        userLocation,
                        location
                    )

            }))

            // Ordena de menor a mayor distancia.
            .sort((a, b) => a.distance - b.distance);

    }


    // ==========================================
    // SEDE MÁS CERCANA
    // ==========================================

    get nearestLocation(): NearbyGymLocation | null {

        return this.nearbyLocations[0] ?? null;

    }


    // ==========================================
    // LIMPIAR UBICACIÓN
    // ==========================================

    clearLocation(): void {
        if (this.isLoading) {
            return;
        }

        this.userLocation = null;
        this.nearbyLocations = [];
        this.storedLocation = null;

        this.isStoredRecommendation = false;
        this.errorMessage = '';
        this.storageMessage = '';

        // Elimina la recomendación de localStorage.
        try {

            this.geolocationService.deleteStoredLocation();

        } catch {

            this.storageMessage =
                'No fue posible eliminar la recomendación guardada.';

        }

        this.removeUserMarker();
        this.renderLocationMarkers();
        this.fitMapBounds();

    }

    // ==========================================
    // CREAR ICONOS PERSONALIZADOS
    // ==========================================

    private createLocationIcon(
        isNearest: boolean
    ): L.DivIcon {

        return L.divIcon({

            className: 'gym-marker',

            html: `
                <div class="gym-marker-pin
                    ${isNearest ? 'nearest' : ''}">

                    <i class="fa-solid fa-dumbbell"></i>

                </div>
            `,

            iconSize: [40, 40],
            iconAnchor: [20, 40],
            popupAnchor: [0, -40]

        });

    }

    // ==========================================
    // MOSTRAR UBICACIÓN DEL USUARIO
    // ==========================================

    private renderUserMarker(): void {

        if (!this.map || !this.userLocation) {
            return;
        }

        this.removeUserMarker();

        this.userMarker = L.circleMarker(

            [
                this.userLocation.latitude,
                this.userLocation.longitude
            ],

            {
                radius: 9,
                color: '#ffffff',
                weight: 3,
                fillColor: '#3388ff',
                fillOpacity: 1
            }

        ).addTo(this.map);

        this.userMarker.bindPopup('Tu ubicación aproximada');

    }


    // ==========================================
    // ELIMINAR MARCADOR DEL USUARIO
    // ==========================================

    private removeUserMarker(): void {

        this.userMarker?.remove();

        this.userMarker = null;

    }


    // ==========================================
    // AJUSTAR VISUALIZACIÓN DEL MAPA
    // ==========================================

    private fitMapBounds(): void {

        if (!this.map) {
            return;
        }

        const coordinates: L.LatLngTuple[] =
            this.locations.map(location => [

                location.latitude,
                location.longitude

            ]);

        if (this.userLocation) {

            coordinates.push([

                this.userLocation.latitude,
                this.userLocation.longitude

            ]);

        }

        this.map.fitBounds(coordinates, {

            padding: [40, 40],
            maxZoom: 15

        });

    }

    // ==========================================
    // MOSTRAR MARCADORES DE LAS SEDES
    // ==========================================

    private renderLocationMarkers(): void {

        this.locationMarkers.clearLayers();

        this.locations.forEach(location => {

            const isNearest =
                this.nearestLocation?.id === location.id;

            const nearbyLocation =
                this.nearbyLocations.find(
                    item => item.id === location.id
                );

            const distanceText = nearbyLocation
                ? `<p>${nearbyLocation.distance.toFixed(2)} km de distancia</p>`
                : '';

            const marker = L.marker(

                [location.latitude, location.longitude],

                {
                    icon: this.createLocationIcon(isNearest),
                    title: location.name
                }

            );

            marker.bindPopup(`

                <strong>${location.name}</strong>

                <p>${location.address}</p>

                <p>${location.city}</p>

                ${distanceText}

                ${isNearest
                    ? '<strong>Sede más cercana</strong>'
                    : ''}

            `);

            marker.addTo(this.locationMarkers);

        });
    }

    // ==========================================
    // CENTRAR MAPA EN UNA SEDE
    // ==========================================

    focusLocation(location: GymLocation): void {

        if (!this.map) {
            return;
        }

        this.map.setView(

            [location.latitude, location.longitude],

            16

        );

        this.locationMarkers.eachLayer(layer => {

            if (layer instanceof L.Marker) {

                const position = layer.getLatLng();

                if (
                    position.lat === location.latitude &&
                    position.lng === location.longitude
                ) {

                    layer.openPopup();

                }

            }

        });

    }

    // ==========================================
    // RECUPERAR ÚLTIMA RECOMENDACIÓN
    // ==========================================

    private restoreStoredLocation(): void {

        const stored =
            this.geolocationService.getStoredLocation();

        if (!stored) {
            return;
        }

        // Busca la sede correspondiente.
        const location = this.locations.find(
            item => item.id === stored.locationId
        );

        // Comprueba que los datos sean válidos.
        if (
            !location ||
            !Number.isFinite(stored.distance) ||
            stored.distance < 0
        ) {
            return;
        }

        this.storedLocation = stored;

        this.nearbyLocations = [
            {
                ...location,
                distance: stored.distance
            }
        ];

        this.isStoredRecommendation = true;

    }

    // ==========================================
    // GUARDAR RECOMENDACIÓN
    // ==========================================

    private saveNearestLocation(): void {

        const nearest = this.nearestLocation;

        if (!nearest) {
            return;
        }

        const recommendation: StoredLocation = {

            locationId: nearest.id,
            distance: nearest.distance,
            updatedAt: new Date().toISOString()

        };

        const saved =
            this.geolocationService.saveLocation(
                recommendation
            );

        if (saved) {

            this.storedLocation = recommendation;

        } else {

            this.storageMessage =
                'No fue posible guardar la recomendación.';

        }

    }
}