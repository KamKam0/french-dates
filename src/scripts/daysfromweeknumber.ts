import { getDateFirstWeek } from "../utils/function";
import dayNameFromDate from "./daynamefromdate";
import { DaysFromWeekResult, MonthConverter } from "../types";

const monthConverter: MonthConverter = {
    "Jan": "01",
    "Feb": "02",
    "Mar": "03",
    "Apr": "04",
    "May": "05",
    "Jun": "06",
    "Jul": "07",
    "Aug": "08",
    "Sep": "09",
    "Oct": "10",
    "Nov": "11",
    "Dec": "12",
};

/**
 * Valide les paramètres d'entrée
 * @param week - Numéro de la semaine
 * @param year - Année
 * @returns Message d'erreur ou null si valide
 */
const validateInputs = (week: number, year: number): string | null => {
    if (typeof week !== "number" || !Number.isInteger(week) || week < 1 || week > 53) {
        return "Le numéro de semaine doit être un entier entre 1 et 53";
    }
    
    if (typeof year !== "number" || !Number.isInteger(year) || year < 1000 || year > 9999) {
        return "L'année doit être un entier à 4 chiffres";
    }
    
    return null;
};

/**
 * Transforme un timestamp en date formatée avec nom du jour
 * @param timestamp - Timestamp à transformer
 * @returns Tuple [date formatée, nom du jour]
 */
const transformTimestampToDate = (timestamp: number): [string, string] => {
    const date = new Date(timestamp);
    const utcString = date.toUTCString();
    const parts = utcString.split(" ");
    
    const day = parts[1];
    const monthEn = parts[2];
    const year = parts[3];
    
    const month = monthConverter[monthEn];
    if (!month) {
        return [`${day}/01/${year}`, ""];
    }
    
    const formattedDate = `${day}/${month}/${year}`;
    const dayResult = dayNameFromDate(formattedDate);
    
    return [formattedDate, dayResult.jour || ""];
};

/**
 * Récupère les jours d'une semaine donnée
 * @param week - Numéro de la semaine (1-53)
 * @param year - Année (format YYYY)
 * @returns Objet contenant les jours de la semaine ou une erreur
 */
const daysFromWeekNumber = (week: number, year: number): DaysFromWeekResult => {
    const validationError = validateInputs(week, year);
    if (validationError) {
        return { etat: false, erreur: validationError };
    }

    try {
        const millisecondsPerDay = 1000 * 60 * 60 * 24;
        const millisecondsPerWeek = millisecondsPerDay * 7;
        
        // Date du premier jour de la première semaine de l'année
        const firstWeekDate = getDateFirstWeek(year);
        
        // Calcul de la date de début de la semaine demandée
        const weekStartTimestamp = firstWeekDate.getTime() + (millisecondsPerWeek * (week - 1));
        
        const days: [string, string][] = [];
        
        // Génération des 7 jours de la semaine
        for (let i = 0; i < 7; i++) {
            const dayTimestamp = weekStartTimestamp + (millisecondsPerDay * i);
            days.push(transformTimestampToDate(dayTimestamp));
        }
        
        return { etat: true, jours: days };
    } catch (error) {
        return { 
            etat: false, 
            erreur: `Erreur lors du calcul des jours: ${error instanceof Error ? error.message : 'Erreur inconnue'}` 
        };
    }
};

export default daysFromWeekNumber;
