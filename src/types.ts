// Types pour les zones disponibles
export type ZoneDisponible = 
  | "alsace-moselle"
  | "guadeloupe"
  | "guyane"
  | "la-reunion"
  | "martinique"
  | "mayotte"
  | "metropole"
  | "nouvelle-caledonie"
  | "polynesie-francaise"
  | "saint-barthelemy"
  | "saint-martin"
  | "saint-pierre-et-miquelon"
  | "wallis-et-futuna";

// Types pour les mois
export interface MoisInfo {
  mois: number;
  numero: number;
  nom: string;
  moisAnglais: string;
}

// Types pour les jours fériés
export interface JourFerie {
  nom: string;
  date: string;
  timestamp: number;
}

export interface ReponseAPI<T> {
  etat: boolean;
  reponse?: T;
  erreur?: string;
}

// Types pour les vacances
export interface Vacance {
  description: string;
  start_date: string;
  end_date: string;
  zones: string;
  annee_scolaire: string;
}

// Types pour les jours de la semaine
export interface JourSemaine {
  numero: number;
  nom: string;
  nomAnglais: string;
}

// Types pour la validation de date
export interface ValidationDate {
  valide: boolean;
  erreur?: string;
}

// Types pour les fonctions utilitaires
export interface DateFirstWeek {
  type: "plus" | "minus";
  value: number;
}
