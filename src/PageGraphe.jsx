// Importation de React et de deux hooks importants :
// - useState : permet de stocker et mettre à jour des données dans le composant.
// - useEffect : permet d'exécuter du code automatiquement lors du chargement de la page.
import React, { useEffect, useState } from "react";

// Axios : librairie utilisée pour envoyer des requêtes HTTP (ici pour appeler l'API météo)
import axios from "axios";

// Importation des modules nécessaires de Chart.js.
// Chart.js est une librairie de graphiques. 
// Sans ces imports, le graphique ne pourrait pas fonctionner.
import {
  Chart as ChartJS,
  CategoryScale,  // gestion de l’axe X avec valeurs catégoriques (dates)
  LinearScale,    // gestion de l’axe Y (valeurs numériques comme la température)
  PointElement,   // affiche les petits points sur la courbe
  LineElement,    // trace la ligne entre les points
  Tooltip,        // info-bulle affichée lorsqu’on survole le graphique
  Legend          // légende du graphique
} from "chart.js";

// Ce hook de React Router permet de récupérer les paramètres de l'URL.
// Exemple : si l’URL est /Graphe/Paris → useParams() renvoie { ville: "Paris" }
import { useParams } from "react-router-dom";

// Importation du composant Line de react-chartjs-2
// C’est ce composant qui va afficher la courbe.
import { Line } from "react-chartjs-2";

// Importation de Bootstrap pour les classes CSS de mise en page
import "bootstrap/dist/css/bootstrap.min.css";


// Très important : on "enregistre" dans Chart.js les éléments que nous allons utiliser.
// Sans cet enregistrement, Chart.js ne sait pas quels modules sont nécessaires et plante.
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);


// Le composant principal de la page de graphe
export default function PageGraphe() {

  // labels : tableau contenant les dates/heures (axe X du graphe)
  const [labels, setLabels] = useState([]);

  // dataTemp : tableau des températures correspondantes aux dates (axe Y)
  const [dataTemp, setDataTemp] = useState([]);

  // loading : true pendant qu’on charge les données API
  const [loading, setLoading] = useState(true);

  // erreur : message d’erreur s’il y a un problème
  const [erreur, setErreur] = useState("");

  // Récupération du paramètre :ville depuis l'URL. Exemple : /Graphe/Montreal → ville = "Montreal"
  const { ville } = useParams();


  // useEffect : ce code s’exécute au chargement de la page
  useEffect(() => {

    // Fonction interne asynchrone qui va appeler l’API météo
    const fetchData = async () => {
      try {
        setErreur("");      // on ré-initialise l’erreur
        setLoading(true);   // on indique qu’on commence à charger

        // Appel à l’API météo de OpenWeatherMap pour obtenir les prévisions sur 5 jours
        const response = await axios.get(
          `https://api.openweathermap.org/data/2.5/forecast?q=${ville}&appid=db7d68fa7ad2394fee82311af754c0e0&units=metric&lang=fr`
        );

        // L'API renvoie un tableau "list" qui contient les prévisions toutes les 3 heures
        const liste = response.data.list;

        // On extrait uniquement les dates (dt_txt) pour les labels de l’axe X
        setLabels(liste.map((item) => item.dt_txt));

        // On extrait les températures (item.main.temp) pour les valeurs de l’axe Y
        setDataTemp(liste.map((item) => item.main.temp));

      } catch (error) {
        // Si l’API renvoie une erreur (ville inexistante, API Key invalide, etc)
        console.error(error);
        setErreur("Impossible de charger les données météo pour le graphe.");
      } finally {
        // Qu’il y ait une erreur ou non, on arrête l’état de chargement
        setLoading(false);
      }
    };

    // Appel de la fonction
    fetchData();

  // Le graphe se recharge si le paramètre :ville change dans l’URL
  }, [ville]);


  // Données envoyées à Chart.js pour construire le graphique
  const chartData = {
    labels, // l’axe X = les dates
    datasets: [
      {
        label: `Température (°C) à ${ville}`, // nom affiché dans la légende
        data: dataTemp,                       // valeurs Y (températures)
        borderWidth: 2,                       // épaisseur de la ligne
        borderColor: "rgba(75,192,192,1)",    // couleur de la ligne
        tension: 0.3,                         // arrondi de la courbe
        pointRadius: 2,                       // taille des points
      }
    ]
  };


  // Options de mise en forme du graphique
  const options = {
    responsive: true,   // le graphique s'adapte à la taille de l’écran
    scales: {
      x: {
        ticks: {
          maxRotation: 60,  // rotation max des étiquettes
          minRotation: 45,  // rotation min
          callback: (value, index) =>
            index % 4 === 0 ? labels[index] : "" // n'afficher qu’un label sur 4 pour éviter le fouillis
        }
      }
    }
  };


  // Rendu de la page
  return (
    <div className="container mt-4">

      {/* Titre du graphe */}
      <h1 className="text-center mb-4">
        Graphe des températures sur 5 jours – {ville}
      </h1>

      {/* Si on a fini de charger, qu’il n’y a pas d’erreur et qu’il y a des données */}
      {!loading && !erreur && labels.length > 0 && (
        <div className="card shadow p-3">
          {/* Affichage du graphique */}
          <Line data={chartData} options={options} />
        </div>
      )}

      {/* Si tout va bien mais qu'il n'y a aucune donnée */}
      {!loading && !erreur && labels.length === 0 && (
        <p className="text-center">Aucune donnée à afficher.</p>
      )}
    </div>
  );
}
