import fetch from "node-fetch";
import * as config from "../config.json";
import { ZoneDisponible, JourFerie, ReponseAPI } from "../types";

/**
 * Récupère les jours fériés pour une région donnée
 * @param region - La région pour laquelle récupérer les jours fériés
 * @returns Promise contenant les jours fériés ou une erreur
 */
const feries = async (region: string): Promise<ReponseAPI<JourFerie[]>> => {
    const zonesDisponibles = config.zonesDisponiblesFeries as ZoneDisponible[];
    const validation = zonesDisponibles.find(e => e === String(region).toLowerCase() as ZoneDisponible);
    
    if (!validation) {
        return { etat: false, erreur: "Region invalide" };
    }

    let response: any;
    try {
        const link = `https://calendrier.api.gouv.fr/jours-feries/${validation}/${new Date(Date.now()).getFullYear()}.json`;
        const research = await fetch(link, { 
            headers: { "content_type": "application/json" } 
        });
        response = await research.json();
    } catch (err) {
        return { etat: false, erreur: "Erreur pour obtenir les données" };
    }

    const responseEntries = Object.entries(response);
    
    const answer: JourFerie[] = responseEntries.map(ferie => {
        return {
            nom: ferie[1] as string,
            date: ferie[0] as string,
            timestamp: Date.parse(new Date(`${ferie[0]}T02:00:00`).toString())
        };
    });
    
    return { etat: true, reponse: answer };
};

export default feries;
