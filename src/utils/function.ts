import { DateFirstWeekCalculation } from "../types";

/**
 * Calcule la date du premier jour de la première semaine d'une année selon ISO 8601
 * @param year - L'année pour laquelle calculer la première semaine
 * @returns Date du premier jour de la première semaine
 */
export function getDateFirstWeek(year: number): Date {
    const firstJanuary = new Date(year, 0, 1); // 1er janvier de l'année
    const dayOfWeek = firstJanuary.getDay(); // 0 = dimanche, 1 = lundi, etc.
    
    // Selon ISO 8601, la semaine 1 est la première semaine qui contient au moins 4 jours de la nouvelle année
    // Le lundi est le premier jour de la semaine (jour 1)
    
    let daysToAdd = 0;
    let daysToSubtract = 0;
    
    switch (dayOfWeek) {
        case 0: // Dimanche
            daysToAdd = 1; // Aller au lundi suivant
            break;
        case 1: // Lundi
            daysToAdd = 0; // Déjà un lundi
            break;
        case 2: // Mardi
            daysToSubtract = 1; // Revenir au lundi précédent
            break;
        case 3: // Mercredi
            daysToSubtract = 2; // Revenir au lundi précédent
            break;
        case 4: // Jeudi
            daysToSubtract = 3; // Revenir au lundi précédent
            break;
        case 5: // Vendredi
            daysToAdd = 3; // Aller au lundi suivant
            break;
        case 6: // Samedi
            daysToAdd = 2; // Aller au lundi suivant
            break;
    }
    
    const firstWeekDate = new Date(year, 0, 1);
    
    if (daysToAdd > 0) {
        firstWeekDate.setDate(firstWeekDate.getDate() + daysToAdd);
    } else if (daysToSubtract > 0) {
        firstWeekDate.setDate(firstWeekDate.getDate() - daysToSubtract);
    }
    
    return new Date(firstWeekDate.getFullYear(), firstWeekDate.getMonth(), firstWeekDate.getDate());
}

// Maintien de la compatibilité avec l'ancien nom
export const get_date_first_week = getDateFirstWeek;
