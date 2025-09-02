import fetch from "node-fetch";
import ms from "@kamkam1_0/ms";
import { ReponseAPI } from "../types";

interface VacanceDate {
    debut?: number;
    dateDebut?: Date;
    fin?: number;
    dateFin?: Date;
    dureeTexte?: string;
    duree?: number;
    zones: string[];
    end?: number;
}

interface VacanceData {
    name: string;
    dates: VacanceDate[];
}

interface DatesData {
    dayBegin: string;
    monthBegin: string;
    yearBegin: string;
    dayEnd?: string;
    monthEnd?: string;
    yearEnd?: string;
}

const converter: { [key: string]: string } = {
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

function getDatesData(rawData: string, splittedRawData: string[]): DatesData {
    let datesData: DatesData;
    if (rawData.includes('Du')) {
        if (splittedRawData.length === 10) {
            datesData = {
                dayBegin: splittedRawData[2].length === 1 ? '0' + splittedRawData[2] : splittedRawData[2],
                monthBegin: converter[splittedRawData[3]],
                yearBegin: splittedRawData[4],
                dayEnd: splittedRawData[7].length === 1 ? '0' + splittedRawData[7] : splittedRawData[7],
                monthEnd: converter[splittedRawData[8]],
                yearEnd: splittedRawData[9]
            };
        } else {
            datesData = {
                dayBegin: splittedRawData[2].length === 1 ? '0' + splittedRawData[2] : splittedRawData[2],
                monthBegin: converter[splittedRawData[3]],
                yearBegin: splittedRawData[8],
                dayEnd: splittedRawData[6].length === 1 ? '0' + splittedRawData[6] : splittedRawData[6],
                monthEnd: converter[splittedRawData[7]],
                yearEnd: splittedRawData[8]
            };
        }
    } else {
        datesData = {
            dayBegin: splittedRawData[1].length === 1 ? '0' + splittedRawData[1] : splittedRawData[1],
            monthBegin: converter[splittedRawData[2]],
            yearBegin: splittedRawData[3],
        };
    }
    
    return datesData;
}

/**
 * Récupère les vacances scolaires pour une zone donnée
 * @param zone - La zone pour laquelle récupérer les vacances (A, B, C, ou Corse)
 * @returns Promise contenant les vacances ou une erreur
 */
const vacances = async (zone: string | null = null): Promise<ReponseAPI<VacanceData[]>> => {
    if (zone) {
        zone = String(zone).toUpperCase();
        if (!['A', 'B', 'C', 'CORSE'].includes(zone.toUpperCase())) {
            return { etat: false, erreur: 'Zone invalide' };
        }
    }

    let data: any;

    try {
        const response = await fetch('https://www.service-public.fr/particuliers/vosdroits/F31952');
        data = await response.text();
    } catch (err) {
        return { etat: false, erreur: "Erreur pour obtenir les données" };
    }
    
    let rawDataToHandle = data
        .split('div class="fr-my-6w fr-')[1]
        .split('rowspan="1"');

    let firstVersionDataToHandle = rawDataToHandle
        .splice(rawDataToHandle.findIndex((rawText: string) => rawText.includes('class="fr-sr-only')) + 1, rawDataToHandle.length - 1);

    let secondVersionDataToHandle = firstVersionDataToHandle
        .splice(0, firstVersionDataToHandle.findIndex((rawText: string) => rawText.includes('class="fr-sr-only')) + 1);

    let dataToHandle = secondVersionDataToHandle
        .filter((rawData: string) => rawData.includes('</p>'))
        .map((rawData: string) => {
            return rawData
                .split('</p>')[0]
                .split('<p>')[1];
        });

    let zones = dataToHandle
        .slice(0, 4)
        .map((zoneData: string) => {
            if (zoneData.includes(' ')) {
                return zoneData.split(' ')[1];
            }
            return zoneData;
        });

    let dataToHandleWithoutZones = dataToHandle.slice(4);
    let referenceYear = new Date(Date.now()).getFullYear();
    const yearsToAnalyse = [
        referenceYear - 1,
        referenceYear,
        referenceYear + 1,
    ];

    let definitiveData: VacanceData[] = [];
    let lastHolidays: VacanceData = { name: '', dates: [] };

    dataToHandleWithoutZones.forEach((rawData: string) => {
        if (yearsToAnalyse.find(year => rawData.includes(year.toString()))) {
            let rightDate = rawData.split('<sup></sup>');
            let processedDate: string;
            if (rightDate.length === 1) {
                processedDate = rightDate[0];
            } else {
                processedDate = rightDate.join('');
            }

            const splittedRightDate = processedDate.split(' ');

            let datesData = getDatesData(processedDate, splittedRightDate);
            
            let dateDebut = new Date(`${datesData.yearBegin}-${datesData.monthBegin}-${datesData.dayBegin}T02:00:00.000Z`);
            let debut = Date.parse(dateDebut.toString());
            
            if (datesData.dayEnd) {
                let dateFin = new Date(`${datesData.yearEnd}-${datesData.monthEnd}-${datesData.dayEnd}T02:00:00.000Z`);
                let fin = Date.parse(dateFin.toString());
                let duree = fin - debut;
                let dureeTexte = ms(duree).trim();
                lastHolidays.dates.push({ debut, dateDebut, fin, dateFin, dureeTexte, duree, zones: [] });
            } else if (lastHolidays.name?.includes('Rentrée')) {
                lastHolidays.dates.push({ end: debut, dateFin: dateDebut, zones: [] });
            } else {
                lastHolidays.dates.push({ debut, dateDebut, zones: [] });
            }
        } else {
            if (lastHolidays.name) {
                definitiveData.push(lastHolidays);
            }

            lastHolidays = {
                name: rawData,
                dates: []
            };
        }
    });
    definitiveData.push(lastHolidays);

    definitiveData.forEach(definitiveRawData => {
        if (definitiveRawData.dates.length === 1) {
            definitiveRawData.dates[0].zones.push(...zones);
        } else if (definitiveRawData.dates.length === 2) {
            definitiveRawData.dates[0].zones.push(...zones.filter((z: string) => z.toLowerCase() !== 'corse'));
            definitiveRawData.dates[1].zones.push(...zones.filter((z: string) => z.toLowerCase() === 'corse'));
        } else {
            definitiveRawData.dates.forEach(date => {
                date.zones.push(zones[definitiveRawData.dates.indexOf(date)]);
            });
        }
    });

    if (zone) {
        definitiveData = definitiveData.map(holidays => {
            holidays.dates = holidays.dates.filter(holidayDate => {
                return holidayDate.zones.find(zoneFind => zoneFind.toLowerCase() === zone!.toLowerCase());
            });
            return holidays;
        });
    }
    
    return {
        etat: true, 
        reponse: definitiveData
    };
};

export default vacances;
