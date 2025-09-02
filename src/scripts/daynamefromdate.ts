import validateDate from "./validatedate";

const converter: { [key: string]: string } = {
    "Mon": "Lundi",
    "Tue": "Mardi",
    "Wed": "Mercredi",
    "Thu": "Jeudi",
    "Fri": "Vendredi",
    "Sat": "Samedi",
    "Sun": "Dimanche"
};

interface DayNameResult {
    etat: boolean;
    jour?: string;
    erreur?: string;
}

/**
 * Récupère le nom du jour pour une date donnée
 * @param date - Date au format DD/MM/YYYY
 * @returns Objet contenant le nom du jour ou une erreur
 */
const daynamefromdate = (date: string): DayNameResult => {
    if (!date) return { etat: false, erreur: "Aucune date donnée" };
    
    const validation = validateDate(date);
    if (!validation.etat) return { etat: false, erreur: "Date invalide" };
    
    const reversedDate = date.split("/").reverse().join("-");
    const dayName = new Date(`${reversedDate}T02:00:00`).toUTCString().split(",")[0];
    
    return { etat: true, jour: converter[dayName] };
};

export default daynamefromdate;
