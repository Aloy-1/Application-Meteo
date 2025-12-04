// Importation d'Axios pour envoyer des requêtes HTTP
import axios from "axios";

// Import de React et de deux hooks :
// - useState : pour stocker l'état (les prévisions météo)
// - useEffect : pour exécuter automatiquement du code (appel API) au chargement de la page
import React, { useState, useEffect } from "react";

// Importation de ton CSS global pour le style
import "./App.css";

// Importation de Bootstrap pour la mise en page
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

// useParams permet de lire les paramètres dans l’URL comme /Prevision/:ville
import { useParams } from "react-router-dom";

// Link permet de créer un lien React Router pour naviguer entre les pages
import { Link } from "react-router-dom";


// Composant principal de la page
export default function PagePrevision() {
  return (
    <>
      {/* On appelle le composant qui gère toute la logique */}
      <ApiRequest />
    </>
  );
}


// Ce composant gère :
// - l’appel API
// - le stockage et affichage des données météo
function ApiRequest() {

  // posts : contiendra les données météo de 5 jours
  const [posts, setPosts] = useState([]);

  // On récupère la valeur du paramètre :ville dans l'URL
  // Exemple : /Prevision/Paris → ville = "Paris"
  const { ville } = useParams();


  // useEffect = s'exécute automatiquement lorsque la page se charge
  useEffect(() => {

    // Appel à l’API OpenWeatherMap pour récupérer les prévisions
    axios
      .get(
        `http://api.openweathermap.org/data/2.5/forecast?q=${ville}&appid=db7d68fa7ad2394fee82311af754c0e0&units=metric&lang=fr`
      )
      .then((response) => {

        // L’API renvoie 40 résultats (toutes les 3h sur 5 jours)
        // On va filtrer uniquement les résultats de midi : "12:00:00"
        // Cela permet d'avoir une prévision par jour → plus propre
        const daily = response.data.list.filter((item) =>
          item.dt_txt.includes("12:00:00")
        );

        // On stocke les données dans posts
        setPosts(daily);
      })
      .catch((error) => {
        // Affiche une erreur dans la console en cas de problème
        console.error(error);
      });

  // Le hook se relance si la ville change
  }, [ville]);


  return (
    <div className="container py-4">

      {/* Titre de la page avec le nom de la ville */}
      <h1 className="text-center mb-4 display-6 fw-bold text-primary">
        Prévisions sur 5 jours : {ville}
      </h1>

      {/* Conteneur Bootstrap avec un espace entre les cartes */}
      <div className="row g-4 justify-content-center">

        {/* posts.length > 0 signifie : je vérifie qu'il y a des données */}
        {posts.length > 0 ? (

          // Si des données existent → on les affiche
          posts.map((item) => (
            <div className="col-12 col-md-6 col-lg-4" key={item.dt_txt}>
              <div className="card shadow-sm border-0 h-100 forecast-card">

                <div className="card-body text-center">

                  {/* DATE DU JOUR */}
                  {/* dt_txt = "2025-12-05 12:00:00"
                      split(" ")[0] → "2025-12-05"
                  */}
                  <h5 className="card-title text-secondary fw-semibold forecast-date">
                    {item.dt_txt.split(" ")[0]}
                  </h5>

                  {/* ICÔNE METEO */}
                  <img
                    src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                    alt={item.weather[0].description}
                    className="mb-2 forecast-icon"
                  />

                  {/* TEMPÉRATURE */}
                  <h3 className="fw-bold text-dark forecast-temp">
                    {Math.round(item.main.temp)}°C
                  </h3>

                  {/* DESCRIPTION METEO */}
                  <p className="text-capitalize text-muted mb-2 forecast-desc">
                    {item.weather[0].description}
                  </p>

                  <hr />

                  {/* HUMIDITÉ */}
                  <p className="m-0">💧 Humidité : {item.main.humidity}%</p>

                  {/* VENT */}
                  <p className="m-0">🌬️ Vent : {item.wind.speed} km/h</p>

                </div>

              </div>
            </div>
          ))

        ) : (
          // Si aucune donnée n’est trouvée
          <p className="text-center text-muted">Les données sont vides.</p>
        )}

      </div>

      {/* BOUTON VERS LA PAGE DU GRAPHE */}
      <div className="text-center mb-4">

        {/* 
          Lien cliquable qui envoie vers la page Graphe de la même ville
          Exemple : /Graphe/Montréal
        */}
        <Link to={`/Graphe/${ville}`} className="btn btn-outline-primary">
          Voir l'évolution des températures en graphe
        </Link>
      </div>
    </div>
  );
}
