import fetch from "node-fetch";
import ms from "@kamkam1_0/ms";
import { ApiResponse, VacanceData, VacanceDate, ZoneVacances, MonthConverter } from "../types";

interface ParsedDateData {
    dayBegin: string;
    monthBegin: string;
    yearBegin: string;
    dayEnd?: string;
    monthEnd?: string;
    yearEnd?: string;
}

const monthConverter: MonthConverter = {
    'janvier': '01',
    'février': '02',
    'mars': '03',
    'avril': '04',
    'mai': '05',
    'juin': '06',
    'juillet': '07',
    'août': '08',
    'septembre': '09',
    'octobre': '10',
    'novembre': '11',
    'décembre': '12',
};

/**
 * Valide la zone de vacances scolaires
 * @param zone - Zone à valider
 * @returns Zone normalisée ou null si invalide
 */
const validateZone = (zone: string | null): ZoneVacances | null => {
    if (!zone) return null;
    
    const normalizedZone = String(zone).toUpperCase() as ZoneVacances;
    const validZones: ZoneVacances[] = ['A', 'B', 'C', 'CORSE'];
    
    return validZones.includes(normalizedZone) ? normalizedZone : null;
};

/**
 * Parse les données de date à partir du texte brut
 * @param rawData - Données brutes
 * @param splittedData - Données divisées
 * @returns Données de date parsées
 */
const parseDateData = (rawData: string, splittedData: string[]): ParsedDateData => {
    const padDay = (day: string): string => day.length === 1 ? `0${day}` : day;
    
    if (rawData.includes('Du')) {
        if (splittedData.length === 10) {
            return {
                dayBegin: padDay(splittedData[2]),
                monthBegin: monthConverter[splittedData[3]],
                yearBegin: splittedData[4],
                dayEnd: padDay(splittedData[7]),
                monthEnd: monthConverter[splittedData[8]],
                yearEnd: splittedData[9]
            };
        } else {
            return {
                dayBegin: padDay(splittedData[2]),
                monthBegin: monthConverter[splittedData[3]],
                yearBegin: splittedData[8],
                dayEnd: padDay(splittedData[6]),
                monthEnd: monthConverter[splittedData[7]],
                yearEnd: splittedData[8]
            };
        }
    } else {
        return {
            dayBegin: padDay(splittedData[1]),
            monthBegin: monthConverter[splittedData[2]],
            yearBegin: splittedData[3],
        };
    }
};

/**
 * Crée un objet Date sécurisé
 * @param year - Année
 * @param month - Mois (format MM)
 * @param day - Jour (format DD)
 * @returns Date ou null si invalide
 */
const createSafeDate = (year: string, month: string, day: string): Date | null => {
    try {
        const date = new Date(`${year}-${month}-${day}T02:00:00.000Z`);
        return isNaN(date.getTime()) ? null : date;
    } catch {
        return null;
    }
};

/**
 * Extrait et nettoie les données HTML
 * @param htmlData - Données HTML brutes
 * @returns Données nettoyées ou null si erreur
 */
const extractCleanData = (htmlData: string): string[] | null => {
    try {
        const sections = htmlData.split('div class="fr-my-6w fr-');
        if (sections.length < 2) return null;
        
        const rawDataToHandle = sections[1].split('rowspan="1"');
        
        const firstIndex = rawDataToHandle.findIndex((text: string) => text.includes('class="fr-sr-only'));
        if (firstIndex === -1) return null;
        
        const firstVersionData = rawDataToHandle.slice(firstIndex + 1);
        const secondIndex = firstVersionData.findIndex((text: string) => text.includes('class="fr-sr-only'));
        if (secondIndex === -1) return null;
        
        const secondVersionData = firstVersionData.slice(0, secondIndex + 1);
        
        return secondVersionData
            .filter((rawData: string) => rawData.includes('</p>'))
            .map((rawData: string) => {
                const parts = rawData.split('</p>')[0].split('<p>');
                return parts.length > 1 ? parts[1] : '';
            })
            .filter(data => data.length > 0);
    } catch {
        return null;
    }
};

/**
 * Récupère les vacances scolaires pour une zone donnée
 * @param zone - La zone pour laquelle récupérer les vacances (A, B, C, ou Corse)
 * @returns Promise contenant les vacances ou une erreur
 */
const vacances = async (zone: string | null = null): Promise<ApiResponse<VacanceData[]>> => {
    const validatedZone = zone ? validateZone(zone) : null;
    
    if (zone && !validatedZone) {
        return { etat: false, erreur: 'Zone invalide. Zones acceptées: A, B, C, CORSE' };
    }

    try {
        const response = await fetch('https://www.service-public.fr/particuliers/vosdroits/F31952');
        const htmlData = await response.text();
        
        const cleanData = extractCleanData(htmlData);
        if (!cleanData) {
            return { etat: false, erreur: "Impossible d'extraire les données du site" };
        }
        
        // Extraction des zones (4 premiers éléments)
        const zones = cleanData.slice(0, 4).map((zoneData: string) => {
            return zoneData.includes(' ') ? zoneData.split(' ')[1] : zoneData;
        });
        
        const holidayData = cleanData.slice(4);
        const currentYear = new Date().getFullYear();
        const yearsToAnalyze = [currentYear - 1, currentYear, currentYear + 1];
        
        const vacancesList: VacanceData[] = [];
        let currentHoliday: VacanceData = { name: '', dates: [] };
        
        for (const rawData of holidayData) {
            const hasYear = yearsToAnalyze.some(year => rawData.includes(year.toString()));
            
            if (hasYear) {
                const processedDate = rawData.replace(/<sup><\/sup>/g, '');
                const splittedDate = processedDate.split(' ');
                const dateData = parseDateData(processedDate, splittedDate);
                
                const startDate = createSafeDate(dateData.yearBegin, dateData.monthBegin, dateData.dayBegin);
                if (!startDate) continue;
                
                const vacanceDate: VacanceDate = {
                    debut: startDate.getTime(),
                    dateDebut: startDate,
                    zones: []
                };
                
                if (dateData.dayEnd && dateData.monthEnd && dateData.yearEnd) {
                    const endDate = createSafeDate(dateData.yearEnd, dateData.monthEnd, dateData.dayEnd);
                    if (endDate) {
                        vacanceDate.fin = endDate.getTime();
                        vacanceDate.dateFin = endDate;
                        vacanceDate.duree = endDate.getTime() - startDate.getTime();
                        vacanceDate.dureeTexte = ms(vacanceDate.duree).trim();
                    }
                } else if (currentHoliday.name?.includes('Rentrée')) {
                    vacanceDate.end = startDate.getTime();
                    vacanceDate.dateFin = startDate;
                    delete vacanceDate.debut;
                    delete vacanceDate.dateDebut;
                }
                
                currentHoliday.dates.push(vacanceDate);
            } else {
                if (currentHoliday.name) {
                    vacancesList.push(currentHoliday);
                }
                currentHoliday = { name: rawData, dates: [] };
            }
        }
        
        if (currentHoliday.name) {
            vacancesList.push(currentHoliday);
        }
        
        // Attribution des zones aux dates
        vacancesList.forEach(holiday => {
            if (holiday.dates.length === 1) {
                holiday.dates[0].zones.push(...zones);
            } else if (holiday.dates.length === 2) {
                holiday.dates[0].zones.push(...zones.filter(z => z.toLowerCase() !== 'corse'));
                holiday.dates[1].zones.push(...zones.filter(z => z.toLowerCase() === 'corse'));
            } else {
                holiday.dates.forEach((date, index) => {
                    if (zones[index]) {
                        date.zones.push(zones[index]);
                    }
                });
            }
        });
        
        // Filtrage par zone si spécifiée
        let filteredData = vacancesList;
        if (validatedZone) {
            filteredData = vacancesList.map(holiday => ({
                ...holiday,
                dates: holiday.dates.filter(date => 
                    date.zones.some(z => z.toLowerCase() === validatedZone.toLowerCase())
                )
            })).filter(holiday => holiday.dates.length > 0);
        }
        
        return { etat: true, reponse: filteredData };
    } catch (error) {
        return { 
            etat: false, 
            erreur: `Erreur lors de la récupération des vacances: ${error instanceof Error ? error.message : 'Erreur inconnue'}` 
        };
    }
};

export default vacances;
