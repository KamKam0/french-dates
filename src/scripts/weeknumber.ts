import validatedate from "./validatedate";
import { get_date_first_week } from "../utils/function";

interface WeekNumberResult {
    nombre: number;
    annee: number;
    etat: boolean;
    erreur?: string;
}

/**
 * Calcule le numéro de semaine pour une date donnée
 * @param date - Date au format DD/MM/YYYY
 * @returns Objet contenant le numéro de semaine et l'année
 */
const weeknumber = (date: string): WeekNumberResult => {
    const validation = validatedate(date);
    if (!validation.etat) {
        return { etat: false, erreur: "Date invalide", nombre: 0, annee: 0 };
    }

    let year = parseInt(date.split("/")[2]);
    const month = date.split("/")[1];
    const day = date.split("/")[0];
    
    let first_date = get_date_first_week(year);
    let actual_date = new Date(`${year}-${month}-${day}T00:00:00.000Z`);
    let exploitable = (actual_date.getTime() - first_date.getTime()) / 1000;
    
    if (exploitable < 0) {
        first_date = get_date_first_week(year - 1);
        exploitable = (actual_date.getTime() - first_date.getTime()) / 1000;
        year = year - 1;
    }
    
    const week_number = Math.floor(((exploitable / (60 * 60 * 24)) / 7) + 1);
    
    return { nombre: week_number, annee: year, etat: true };
};

export default weeknumber;
