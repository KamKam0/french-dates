import validateDate from "./validatedate";
import { getDateFirstWeek } from "../utils/function";
import { WeekNumberResult } from "../types";

/**
 * Calcule le numéro de semaine pour une date donnée selon la norme ISO 8601
 * @param date - Date au format DD/MM/YYYY
 * @returns Objet contenant le numéro de semaine et l'année
 */
const weekNumber = (date: string): WeekNumberResult => {
    const validation = validateDate(date);
    if (!validation.etat) {
        return { 
            etat: false, 
            erreur: validation.erreur || "Date invalide", 
            nombre: 0, 
            annee: 0 
        };
    }

    const [dayStr, monthStr, yearStr] = date.split("/");
    let year = parseInt(yearStr, 10);
    const month = monthStr.padStart(2, '0');
    const day = dayStr.padStart(2, '0');
    
    // Date cible
    const targetDate = new Date(`${year}-${month}-${day}T00:00:00.000Z`);
    
    // Date du premier jour de la première semaine de l'année
    let firstWeekDate = getDateFirstWeek(year);
    let timeDifference = targetDate.getTime() - firstWeekDate.getTime();
    
    // Si la date est avant la première semaine de l'année courante,
    // elle appartient à la dernière semaine de l'année précédente
    if (timeDifference < 0) {
        year = year - 1;
        firstWeekDate = getDateFirstWeek(year);
        timeDifference = targetDate.getTime() - firstWeekDate.getTime();
    }
    
    // Calcul du numéro de semaine
    const daysDifference = timeDifference / (1000 * 60 * 60 * 24);
    const weekNumber = Math.floor(daysDifference / 7) + 1;
    
    // Vérification si la semaine calculée dépasse 52/53 pour l'année courante
    // Dans ce cas, elle appartient à la semaine 1 de l'année suivante
    const maxWeeksInYear = getMaxWeeksInYear(year);
    if (weekNumber > maxWeeksInYear) {
        return { nombre: 1, annee: year + 1, etat: true };
    }
    
    return { nombre: weekNumber, annee: year, etat: true };
};

/**
 * Détermine le nombre maximum de semaines dans une année donnée
 * @param year - L'année à analyser
 * @returns Le nombre maximum de semaines (52 ou 53)
 */
const getMaxWeeksInYear = (year: number): number => {
    // Une année a 53 semaines si le 1er janvier est un jeudi
    // ou si c'est une année bissextile et que le 1er janvier est un mercredi
    const firstJanuary = new Date(year, 0, 1);
    const dayOfWeek = firstJanuary.getDay(); // 0 = dimanche, 1 = lundi, etc.
    
    const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    
    // Jeudi = 4, Mercredi = 3
    if (dayOfWeek === 4 || (isLeapYear && dayOfWeek === 3)) {
        return 53;
    }
    
    return 52;
};

export default weekNumber;
