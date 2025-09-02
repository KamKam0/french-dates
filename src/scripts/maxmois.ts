import * as config from "../config.json";
import { MoisInfo } from "../types";

interface MaxMoisResult extends MoisInfo {
    etat: boolean;
}

interface MaxMoisError {
    etat: false;
}

/**
 * Récupère les informations d'un mois par son nom, numéro ou nom anglais
 * @param variable - Nom du mois, numéro du mois ou nom anglais
 * @returns Objet contenant les informations du mois ou une erreur
 */
const maxmois = (variable: string | number): MaxMoisResult | MaxMoisError => {
    if (!["number", "string"].includes(typeof variable)) {
        return { etat: false };
    }
    
    const maxMois: MoisInfo[] = config.maxMois;
    const mois = maxMois.find(searchedMonth => 
        searchedMonth.nom.toLowerCase() === String(variable).toLowerCase() || 
        searchedMonth.mois === Number(variable) || 
        searchedMonth.moisAnglais.toLowerCase() === String(variable).toLowerCase()
    );
    
    if (!mois) {
        return { etat: false };
    }
    
    return { etat: true, ...mois };
};

export default maxmois;
