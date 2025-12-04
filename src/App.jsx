// Import du fichier de styles global de l'application
import "./App.css";

// Import de la page qui affiche les prévisions sur 5 jours
import PagePrevision from "./PagePrevision";

// Import de la page qui affiche le graphe des températures
import PageGraphe from "./PageGraphe";

// Import de la librairie axios pour effectuer des requêtes HTTP vers l'API météo
import axios from "axios";

// Import du hook useState de React, qui permet de gérer l'état (state) dans les composants
import { useState } from "react";

// Import de Link pour créer des liens de navigation internes (SPA) avec React Router
// Import de Routes et Route pour définir les différentes routes de l'application
import { Link } from "react-router-dom";
import { Routes, Route } from "react-router-dom";

// Composant principal de l'application (point d'entrée côté interface)
// Il contient la structure globale et la définition des routes
export function App() {
	return (
		<div>
			{/* En-tête commun à toutes les pages */}
			<Header />

			{/* Zone de gestion des routes. En fonction de l'URL, on affiche un composant différent */}
			<Routes>
				{/* Route pour la page d'accueil : formulaire de recherche + météo actuelle */}
				<Route path="/" element={<ApiRequest />} />

				{/* Route pour la page de prévisions. ":ville" est un paramètre dynamique dans l'URL */}
				<Route path="/Prevision/:ville" element={<PagePrevision />} />

				{/* Route pour la page du graphe, également basée sur la ville passée dans l'URL */}
				<Route path="/Graphe/:ville" element={<PageGraphe />} />
			</Routes>
		</div>
	);
}

// Composant d'en-tête, affiché en haut de l'application
// Il contient le titre du site et un bouton pour éventuellement changer d'unité (°C / °F)
function Header() {
	return (
		<div className="header-weather">
			<h1>Météo</h1>
			{/* Bouton qui pourrait ultérieurement servir à basculer entre Celsius et Fahrenheit */}
			<button className="unit-toggle">°C / °F</button>
		</div>
	);
}

// Composant de barre de recherche pour saisir le nom d'une ville
// Il reçoit via les props une fonction onSearch qui sera appelée avec la ville saisie
function SearchBar({ onSearch }) {
	// State local pour stocker la valeur de la ville tapée par l'utilisateur dans le champ
	const [city, setCity] = useState("");

	// Fonction appelée lorsqu'on soumet le formulaire (clic sur le bouton ou Entrée)
	const handleSubmit = (e) => {
		e.preventDefault(); // Empêche le rechargement complet de la page (comportement par défaut du formulaire)

		// Si aucun texte n'est entré, on quitte la fonction sans rien faire
		if (city === "") return;

		// On appelle la fonction reçue en props en lui passant la ville saisie
		onSearch(city);

		// On réinitialise le champ à vide après la recherche
		setCity("");
	};

	return (
		// Formulaire englobant l'input et le bouton de recherche
		<form className="search-bar" onSubmit={handleSubmit}>
			{/* Label accessible pour les lecteurs d'écran, mais visuellement caché (sr-only) */}
			<label htmlFor="city-input" className="sr-only"></label>

			{/* Champ de saisie de la ville */}
			<input
				id="city-input" // id lié au label
				type="search" // type "search" pour sémantique
				placeholder="Rechercher une ville" // texte d'aide dans le champ
				className="input" // classe CSS pour styliser l'input
				value={city} // valeur contrôlée par le state "city"
				onChange={(e) => setCity(e.target.value)} // mise à jour du state à chaque frappe
			/>

			{/* Bouton de soumission du formulaire (déclenche handleSubmit) */}
			<button type="submit" className="btn btn-primary">
				🔍
			</button>
		</form>
	);
}

// Composant principal de la page d'accueil qui gère :
// - l'appel à l'API météo pour la ville recherchée
// - l'affichage des informations météo actuelles de cette ville
function ApiRequest() {
	// State pour stocker les données météo retournées par l'API
	// Au début, c'est un tableau vide, puis après l'appel API, ce sera un objet contenant la météo
	const [posts, setPosts] = useState([]);

	// Fonction appelée par SearchBar lorsqu'une ville est soumise
	const handleSearch = (city) => {
		// Si la ville est vide (null, undefined, ""), on ne fait rien
		if (!city) return;

		// Requête HTTP vers l'API OpenWeatherMap pour récupérer la météo actuelle de "city"
		axios
			.get(
				`http://api.openweathermap.org/data/2.5/weather?q=${city}&appid=db7d68fa7ad2394fee82311af754c0e0&units=metric`
			)
			.then((response) => {
				// Si la requête réussit, on met à jour le state "posts" avec la réponse de l'API
				// response.data contient l'objet météo (ville, température, météo, vent, etc.)
				setPosts(response.data);
			})
			.catch((error) => {
				// En cas d'erreur (ville inconnue, problème réseau, etc.), on logue l'erreur dans la console
				console.error(error);
			});
	};

	// Exemple de code qui pourrait servir pour naviguer vers une autre page (commenté pour l'instant)
	// const navigate = useNavigate();

	// const faireRedirection = () => {
	// 	navigate("/Prevision"); // Navigue vers la page des prévisions
	// 	// Goes back one step in history
	// };

	return (
		<>
			{/* Affichage de la barre de recherche, en lui passant la fonction handleSearch */}
			<SearchBar onSearch={handleSearch} />

			{/* Carte principale contenant les informations météo de la ville recherchée */}
			<div className="weather-card">
				{/* posts est initialisé avec [], qui est truthy, donc ce bloc s'affichera toujours
				    Tu pourrais améliorer la condition, par exemple : posts && posts.name */}
				{posts ? (
					<>
						{/* Nom de la ville (par exemple "Montréal") */}
						<h1 className="city">{posts.name}</h1>

						{/* Affichage des icônes météo si la clé posts.weather existe */}
						{posts.weather &&
							posts.weather.map((weather) => (
								<img
									className="icon" // classe CSS pour la taille/position de l'icône
									src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`} // URL de l'icône météo
									alt={weather.description} // description textuelle pour l'accessibilité
								/>
							))}

						{/* Affichage de la température actuelle si posts.main existe */}
						{posts.main && (
							<p className="temperature">{Math.round(posts.main.temp)}°C</p>
						)}

						{/* Affichage de la description météo (ex: "ciel dégagé", "nuageux") */}
						{posts.weather &&
							posts.weather.map((weather) => (
								<p className="description">{weather.description}</p>
							))}

						{/* Bloc de détails supplémentaires : humidité, vent */}
						<div className="details">
							{/* Affichage de l'humidité si posts.main existe */}
							{posts.main && (
								<>
									<p>💧 Humidité : {posts.main.humidity}%</p>
									<br />
								</>
							)}

							{/* Affichage de la vitesse du vent si posts.wind existe */}
							{posts.wind && <p>🌬️ Vent : {posts.wind.speed} km/h</p>}
						</div>

						{/* Lien vers la page des prévisions sur 5 jours pour cette même ville
                posts.name est utilisé comme paramètre :ville dans l'URL
                Exemple : /Prevision/Montréal */}
						<Link to={`/Prevision/${posts.name}`}>
							<button className="btn-forecast">Voir prévisions</button>
						</Link>
					</>
				) : (
					// Message affiché si jamais aucune donnée n'est disponible
					<p>les données son vide</p>
				)}
			</div>
		</>
	);
}
