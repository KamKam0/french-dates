import fetch from "node-fetch";
import * as config from "../config.json";
import { ZoneDisponible, JourFerie, ApiResponse } from "../types";

/**
 * Récupère les jours fériés pour une région donnée
 * @param region - La région pour laquelle récupérer les jours fériés
 * @param year - L'année pour laquelle récupérer les jours fériés (optionnel, par défaut l'année courante)
 * @returns Promise contenant les jours fériés ou une erreur
 */
const feries = async (region: string, year?: number): Promise<ApiResponse<JourFerie[]>> => {
    const zonesDisponibles = config.zonesDisponiblesFeries as ZoneDisponible[];
    const normalizedRegion = String(region).toLowerCase() as ZoneDisponible;
    const isValidRegion = zonesDisponibles.includes(normalizedRegion);
    
    if (!isValidRegion) {
        return { etat: false, erreur: "Région invalide" };
    }

    const targetYear = year ?? new Date().getFullYear();
    const apiUrl = `https://calendrier.api.gouv.fr/jours-feries/${normalizedRegion}/${targetYear}.json`;

    try {
        const response = await fetch(apiUrl, { 
            headers: { "Content-Type": "application/json" } 
        });
        
        const data = await response.json() as Record<string, string>;
        
        const joursFeries: JourFerie[] = Object.entries(data).map(([date, nom]) => ({
            nom,
            date,
            timestamp: new Date(`${date}T02:00:00`).getTime()
        }));
        
        return { etat: true, reponse: joursFeries };
    } catch (error) {
        return { 
            etat: false, 
            erreur: `Erreur lors de la récupération des données: ${error instanceof Error ? error.message : 'Erreur inconnue'}` 
        };
    }
};

export default feries;
