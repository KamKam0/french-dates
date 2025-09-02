import { get_date_first_week } from "../utils/function";
import dayNameFromDate from "./daynamefromdate";

const convertermonths: { [key: string]: string } = {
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

interface DaysFromWeekResult {
    etat: boolean;
    jours?: [string, string][];
    erreur?: string;
}

/**
 * Récupère les jours d'une semaine donnée
 * @param week - Numéro de la semaine
 * @param year - Année
 * @returns Objet contenant les jours de la semaine ou une erreur
 */
const daysfromweeknumber = (week: number, year: number): DaysFromWeekResult => {
    if (typeof week !== "number" || Number(week) < 1) {
        return { etat: false, erreur: "Le numéro de semaine n'est pas un number" };
    }
    if (typeof year !== "number" || Number(year) < 1) {
        return { etat: false, erreur: "Le numéro d'année n'est pas un number" };
    }
    if (String(year).length !== 4 || isNaN(year)) {
        return { etat: false, erreur: "Année invalide" };
    }

    const transform = (date: number | string): [string, string] => {
        let dateStr: string;
        if (typeof date === "number") {
            dateStr = new Date(date).toUTCString();
        } else {
            dateStr = date;
        }
        
        const day = dateStr.split(" ")[1];
        const month = convertermonths[dateStr.split(" ")[2]];
        const yearStr = dateStr.split(" ")[3];
        const formattedDate = `${day}/${month}/${yearStr}`;
        
        const dayResult = dayNameFromDate(formattedDate);
        return [formattedDate, dayResult.jour || ''];
    };

    const baseday = 1000 * 60 * 60 * 24;
    const baseweek = baseday * 7 * (week - 1);
    const first_date = get_date_first_week(year);
    const basedate = Date.parse(first_date.toString()) + baseweek;
    
    const days: [string, string][] = [];
    days.push(transform(basedate));
    
    for (let i = 1; i < 7; i++) {
        days.push(transform(basedate + (baseday * i)));
    }
    
    return { etat: true, jours: days };
};

export default daysfromweeknumber;
