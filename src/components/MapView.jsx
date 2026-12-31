import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import PropTypes from "prop-types";
import L from "leaflet";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import restaurants from "../data/restaurants.json";
import "./MapView.css";
import { useEffect, useRef, useState } from "react";

// Leaflet cannot find its own marker images once the site is built by Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Fonction pour normaliser les noms
const normalizeName = (name) => {
  const normalized = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s']/g, "_")
    .replace(/[’]/g, "_")
    .toLowerCase();
  console.log(`Nom normalisé : ${name} -> ${normalized}`); // Log du nom original et normalisé
  return normalized;
};

const RestaurantMarker = ({ restaurant }) => {
  const map = useMap();

  const handleMarkerClick = () => {
    const latLng = [restaurant.latitude, restaurant.longitude];
    console.log(`Zoom sur : ${restaurant.name}, Position : ${latLng}`); // Log lors du clic sur un marqueur
    map.setView(latLng, 20); // Définit un zoom de niveau 20
  };

  const imagePath = `/images/${normalizeName(restaurant.name)}.jpg`;
  console.log(`Chemin d'image pour ${restaurant.name} : ${imagePath}`); // Log du chemin de l'image

  return (
    <Marker
      position={[restaurant.latitude, restaurant.longitude]}
      eventHandlers={{
        click: handleMarkerClick, // Gestionnaire de clic pour le marqueur
      }}
    >
      <Popup>
        <strong>{restaurant.name}</strong>
        <br />
        <img
          src={imagePath} // Utilisation du chemin généré
          alt={restaurant.name}
          style={{ width: "100%", borderRadius: "8px" }}
        />
        <br />
        {restaurant.cuisines.join(", ")}
        <br />
        {restaurant.address}
      </Popup>
    </Marker>
  );
};

RestaurantMarker.propTypes = {
  restaurant: PropTypes.shape({
    name: PropTypes.string.isRequired,
    latitude: PropTypes.number.isRequired,
    longitude: PropTypes.number.isRequired,
    cuisines: PropTypes.arrayOf(PropTypes.string).isRequired,
    address: PropTypes.string,
  }).isRequired,
};

// Shows the user's position once the browser has found it
const UserMarker = () => {
  const [position, setPosition] = useState(null);
  const markerRef = useRef(null);

  // The popup is attached to the marker only after rendering
  useEffect(() => {
    markerRef.current?.openPopup();
  }, [position]);

  useMapEvents({
    locationfound: (e) => setPosition(e.latlng),
    locationerror: (error) => {
      console.error("Erreur de localisation :", error);
      alert("Impossible de trouver votre position.");
    },
  });

  return position ? (
    <Marker position={position} ref={markerRef}>
      <Popup>Vous êtes ici</Popup>
    </Marker>
  ) : null;
};

const MapView = () => {
  const [tileLayer, setTileLayer] = useState("standard");

  const handleLayerSwitch = (layer) => {
    setTileLayer(layer);
  };

  // Filled in by MapContainer: useMap() only works inside it
  const [map, setMap] = useState(null);

  const handleLocate = () => {
    map?.locate({ setView: true, maxZoom: 20 });
  };

  return (
    <div className="map-container-wrapper">
      <div className="map-controls">
        <button onClick={() => handleLayerSwitch("standard")}>
          Carte Standard
        </button>
        <button onClick={() => handleLayerSwitch("satellite")}>
          Carte Satellite
        </button>
        <button
          onClick={handleLocate}
          className="geolocate-button"
          aria-label="Trouver ma position"
        >
          Trouver ma position
        </button>
      </div>
      <MapContainer
        center={[43.65, 7.15]}
        zoom={10}
        className="map-container"
        ref={setMap}
      >
        {tileLayer === "standard" && (
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
        )}
        {tileLayer === "satellite" && (
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            attribution='&copy; <a href="https://www.esri.com/en-us/home">Esri</a>, NASA, USGS'
          />
        )}

        {restaurants
          .filter((restaurant) => restaurant.latitude && restaurant.longitude)
          .map((restaurant) => (
            <RestaurantMarker key={restaurant.id} restaurant={restaurant} />
          ))}

        <UserMarker />
      </MapContainer>
    </div>
  );
};

export { MapView };
