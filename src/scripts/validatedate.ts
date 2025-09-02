import * as config from "../config.json";
import { MoisInfo } from "../types";

interface ValidationResult {
    etat: boolean;
    erreur?: string;
}

/**
 * Valide une date au format DD/MM/YYYY
 * @param date - Date à valider au format DD/MM/YYYY
 * @returns Objet indiquant si la date est valide ou non
 */
const validatedate = (date: string): ValidationResult => {
    if (!date) return { etat: false, erreur: "Aucune date fournie" };
    if (!date.includes("/")) return { etat: false, erreur: "Aucun / entre les données" };
    
    const dateParts = date.split("/");
    if (dateParts.length !== 3) return { etat: false, erreur: "La date doit contenir 2 / et 3 nombres" };
    
    for (let i = 0; i < dateParts.length; i++) {
        const value = dateParts[i];
        if (isNaN(Number(value))) return { etat: false, erreur: "Un des strings entre les / n'est pas un nombre" };
        
        if (i === 0) { // jour
            const dayValue = Number(value);
            if (dayValue < 1 || dayValue > 31) return { etat: false, erreur: "La valeur du jour n'est pas inclue entre 1 et 31" };
        }
        if (i === 1) { // mois
            const monthValue = Number(value);
            if (monthValue < 1 || monthValue > 12) return { etat: false, erreur: "La valeur du mois n'est pas inclue entre 1 et 12" };
        }
        if (i === 2) { // année
            if (value.length !== 4) return { etat: false, erreur: "L'année n'est pas un string de 4 caractères" };
        }
    }
    
    const table: MoisInfo[] = config.maxMois;
    const day = dateParts[0];
    const month = dateParts[1];
    const year = dateParts[2];
    
    if (month !== "02") {
        const monthInfo = table.find(e => e.mois === Number(month));
        if (monthInfo && monthInfo.numero < Number(day)) {
            return { etat: false, erreur: "Le mois associé au jour est incorrect" };
        }
    } else {
        let numberOfDays = 28;
        if (!(Number(year) % 4)) {
            numberOfDays = 29;
        }
        if (numberOfDays < Number(day)) {
            return { etat: false, erreur: "Le mois associé au jour est incorrect" };
        }
    }
    
    const convertermonths: { [key: string]: string } = {};
    table.forEach(moisFinded => {
        const monthKey = String(moisFinded.mois).length === 1 ? `0${moisFinded.mois}` : String(moisFinded.mois);
        convertermonths[monthKey] = moisFinded.moisAnglais;
    });
    
    const firstdate = new Date(`${day} ${convertermonths[month]} ${year}`);
    
    if (String(firstdate) === "Invalid Date") {
        return { etat: false, erreur: "La date est incorrecte" };
    }
    
    return { etat: true };
};

export default validatedate;
