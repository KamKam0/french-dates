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

// Types pour les zones de vacances scolaires
export type ZoneVacances = "A" | "B" | "C" | "CORSE";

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

// Type générique pour les réponses API
export interface ApiResponse<T> {
  etat: boolean;
  reponse?: T;
  erreur?: string;
}

// Types pour les vacances
export interface VacanceDate {
  debut?: number;
  dateDebut?: Date;
  fin?: number;
  dateFin?: Date;
  dureeTexte?: string;
  duree?: number;
  zones: string[];
  end?: number;
}

export interface VacanceData {
  name: string;
  dates: VacanceDate[];
}

// Types pour les jours de la semaine
export interface JourSemaine {
  numero: number;
  nom: string;
  nomAnglais: string;
}

// Types pour la validation de date
export interface ValidationResult {
  etat: boolean;
  erreur?: string;
}

// Types pour les numéros de semaine
export interface WeekNumberResult {
  nombre: number;
  annee: number;
  etat: boolean;
  erreur?: string;
}

// Types pour les jours d'une semaine
export interface DaysFromWeekResult {
  etat: boolean;
  jours?: [string, string][];
  erreur?: string;
}

// Types pour le nom du jour
export interface DayNameResult {
  etat: boolean;
  jour?: string;
  erreur?: string;
}

// Types pour les informations de mois
export interface MaxMonthResult extends MoisInfo {
  etat: boolean;
}

export interface MaxMonthError {
  etat: false;
}

// Types pour les fonctions utilitaires
export interface DateFirstWeekCalculation {
  type: "plus" | "minus";
  value: number;
}

// Types pour les convertisseurs de mois
export interface MonthConverter {
  [key: string]: string;
}

// Types pour les convertisseurs de jours
export interface DayConverter {
  [key: string]: string;
}
