import * as config from "../config.json";
import { MoisInfo, ValidationResult, MonthConverter } from "../types";

/**
 * Vérifie si une année est bissextile
 * @param year - L'année à vérifier
 * @returns true si l'année est bissextile, false sinon
 */
const isLeapYear = (year: number): boolean => {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
};

/**
 * Valide une date au format DD/MM/YYYY
 * @param date - Date à valider au format DD/MM/YYYY
 * @returns Objet indiquant si la date est valide ou non
 */
const validateDate = (date: string): ValidationResult => {
    if (!date) {
        return { etat: false, erreur: "Aucune date fournie" };
    }
    
    if (!date.includes("/")) {
        return { etat: false, erreur: "Format de date invalide - utilisez DD/MM/YYYY" };
    }
    
    const dateParts = date.split("/");
    if (dateParts.length !== 3) {
        return { etat: false, erreur: "La date doit contenir exactement 2 '/' et 3 parties" };
    }
    
    const [dayStr, monthStr, yearStr] = dateParts;
    
    // Validation des nombres
    const day = Number(dayStr);
    const month = Number(monthStr);
    const year = Number(yearStr);
    
    if (isNaN(day) || isNaN(month) || isNaN(year)) {
        return { etat: false, erreur: "Toutes les parties de la date doivent être des nombres" };
    }
    
    // Validation de l'année
    if (yearStr.length !== 4 || year < 1000 || year > 9999) {
        return { etat: false, erreur: "L'année doit être un nombre à 4 chiffres" };
    }
    
    // Validation du mois
    if (month < 1 || month > 12) {
        return { etat: false, erreur: "Le mois doit être compris entre 1 et 12" };
    }
    
    // Validation du jour
    if (day < 1 || day > 31) {
        return { etat: false, erreur: "Le jour doit être compris entre 1 et 31" };
    }
    
    // Validation spécifique par mois
    const monthsInfo: MoisInfo[] = config.maxMois;
    
    if (month === 2) {
        // Février - gestion des années bissextiles
        const maxDaysInFebruary = isLeapYear(year) ? 29 : 28;
        if (day > maxDaysInFebruary) {
            return { 
                etat: false, 
                erreur: `Février ${year} ne peut pas avoir plus de ${maxDaysInFebruary} jours` 
            };
        }
    } else {
        // Autres mois
        const monthInfo = monthsInfo.find(m => m.mois === month);
        if (monthInfo && day > monthInfo.numero) {
            return { 
                etat: false, 
                erreur: `${monthInfo.nom} ne peut pas avoir plus de ${monthInfo.numero} jours` 
            };
        }
    }
    
    // Validation finale avec l'objet Date
    const monthConverter: MonthConverter = {};
    monthsInfo.forEach(monthInfo => {
        const monthKey = monthInfo.mois.toString().padStart(2, '0');
        monthConverter[monthKey] = monthInfo.moisAnglais;
    });
    
    const testDate = new Date(`${dayStr} ${monthConverter[monthStr.padStart(2, '0')]} ${yearStr}`);
    
    if (isNaN(testDate.getTime())) {
        return { etat: false, erreur: "Date invalide" };
    }
    
    return { etat: true };
};

export default validateDate;
