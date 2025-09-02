import * as config from "../config.json";
import { MoisInfo, MaxMonthResult, MaxMonthError } from "../types";

/**
 * Normalise l'entrée utilisateur pour la recherche
 * @param input - Entrée utilisateur (string ou number)
 * @returns Objet avec les valeurs normalisées
 */
const normalizeInput = (input: string | number) => {
    const inputStr = String(input).toLowerCase().trim();
    const inputNum = Number(input);
    
    return {
        asString: inputStr,
        asNumber: isNaN(inputNum) ? null : inputNum
    };
};

/**
 * Récupère les informations d'un mois par son nom, numéro ou nom anglais
 * @param variable - Nom du mois (français/anglais), numéro du mois (1-12)
 * @returns Objet contenant les informations du mois ou une erreur
 */
const maxMonth = (variable: string | number): MaxMonthResult | MaxMonthError => {
    // Validation du type d'entrée
    if (typeof variable !== "string" && typeof variable !== "number") {
        return { etat: false };
    }
    
    // Validation de la valeur
    if (variable === "" || variable === null || variable === undefined) {
        return { etat: false };
    }
    
    const monthsInfo: MoisInfo[] = config.maxMois;
    const { asString, asNumber } = normalizeInput(variable);
    
    // Recherche du mois correspondant
    const foundMonth = monthsInfo.find(month => {
        // Recherche par numéro de mois
        if (asNumber !== null && month.mois === asNumber) {
            return true;
        }
        
        // Recherche par nom français (insensible à la casse)
        if (month.nom.toLowerCase() === asString) {
            return true;
        }
        
        // Recherche par nom anglais (insensible à la casse)
        if (month.moisAnglais.toLowerCase() === asString) {
            return true;
        }
        
        return false;
    });
    
    if (!foundMonth) {
        return { etat: false };
    }
    
    return { 
        etat: true, 
        ...foundMonth 
    };
};

export default maxMonth;
