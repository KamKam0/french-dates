import validateDate from "./validatedate";
import { DayNameResult, DayConverter } from "../types";

const dayConverter: DayConverter = {
    "Mon": "Lundi",
    "Tue": "Mardi", 
    "Wed": "Mercredi",
    "Thu": "Jeudi",
    "Fri": "Vendredi",
    "Sat": "Samedi",
    "Sun": "Dimanche"
};

/**
 * Récupère le nom du jour pour une date donnée
 * @param date - Date au format DD/MM/YYYY
 * @returns Objet contenant le nom du jour ou une erreur
 */
const dayNameFromDate = (date: string): DayNameResult => {
    if (!date) {
        return { etat: false, erreur: "Aucune date fournie" };
    }
    
    const validation = validateDate(date);
    if (!validation.etat) {
        return { 
            etat: false, 
            erreur: validation.erreur || "Date invalide" 
        };
    }
    
    try {
        const [day, month, year] = date.split("/");
        const isoDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        const dateObject = new Date(`${isoDate}T12:00:00.000Z`);
        
        if (isNaN(dateObject.getTime())) {
            return { etat: false, erreur: "Impossible de créer un objet Date valide" };
        }
        
        const dayNameEn = dateObject.toUTCString().split(",")[0];
        const dayNameFr = dayConverter[dayNameEn];
        
        if (!dayNameFr) {
            return { etat: false, erreur: "Nom du jour non trouvé" };
        }
        
        return { etat: true, jour: dayNameFr };
    } catch (error) {
        return { 
            etat: false, 
            erreur: `Erreur lors du traitement de la date: ${error instanceof Error ? error.message : 'Erreur inconnue'}` 
        };
    }
};

export default dayNameFromDate;
