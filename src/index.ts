import * as config from "./config.json";
import { ZoneDisponible, MoisInfo } from "./types";

// Import du package.json pour version et nom
import * as packageJson from "../package.json";

// Exports des zones disponibles et configuration
export const zonesDisponiblesFeries: ZoneDisponible[] = config.zonesDisponiblesFeries as ZoneDisponible[];
export const joursMois: MoisInfo[] = config.maxMois;

// Import des modules (après les exports pour éviter les dépendances circulaires)
import feries from "./scripts/feries";
import vacances from "./scripts/vacances";
import weekNumber from "./scripts/weeknumber";
import validateDate from "./scripts/validatedate";
import daysFromWeekNumber from "./scripts/daysfromweeknumber";
import dayNameFromDate from "./scripts/daynamefromdate";
import maxMonth from "./scripts/maxmois";

// Exports des fonctions avec noms uniformisés
export { feries };
export { vacances };
export { weekNumber };
export { validateDate };
export { daysFromWeekNumber };
export { dayNameFromDate };
export { maxMonth };

// Exports avec anciens noms pour compatibilité
export { weekNumber as numeroSemaine };
export { validateDate as validationDate };
export { daysFromWeekNumber as joursDeSemaine };
export { dayNameFromDate as nomDuJour };
export { maxMonth as jourMaximumMois };

// Exports des informations du package
export const version: string = packageJson.version;
export const name: string = packageJson.name;

// Types exports pour les utilisateurs du module
export * from "./types";
