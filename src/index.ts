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
import numeroSemaine from "./scripts/weeknumber";
import validationDate from "./scripts/validatedate";
import joursDeSemaine from "./scripts/daysfromweeknumber";
import nomDuJour from "./scripts/daynamefromdate";
import jourMaximumMois from "./scripts/maxmois";

// Exports des fonctions
export { feries };
export { vacances };
export { numeroSemaine };
export { validationDate };
export { joursDeSemaine };
export { nomDuJour };
export { jourMaximumMois };

// Exports des informations du package
export const version: string = packageJson.version;
export const name: string = packageJson.name;

// Types exports pour les utilisateurs du module
export * from "./types";
