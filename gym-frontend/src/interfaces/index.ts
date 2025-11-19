export type Role = "ADMIN" | "MEMBRE" | "MEMBRE_AUTHORIZE";
export type Genre = "HOMME" | "FEMME";
export type Status_abonnement =
  | "EN_COURS"
  | "BIENTOT_EXPIRER"
  | "EXPIRE"
  | "RESILIER"
  | "PAUSE";
export type Mode_paiement =
  | "CASH"
  | "ORANG_MONEY"
  | "MOOV_MONEY"
  | "WAVE"
  | "SAMA_MONEY";

export type Type_Notification =
  | "ABONNEMENT"
  | "INSCRIPTION"
  | "COTISATION"
  | "DEPENSE"
  | "REVENU";

export type Status = "PAYER" | "NON_PAYER";

export interface User {
  _id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse: string;
  role: Role;
  genre: Genre;
  gyms?: string[]; // ids
  createdAt: string;
  updatedAt: string;
  mode_paiement: Mode_paiement;
  frais_inscription: number;

  // ✅ Ajout du champ photoProfil
  photoProfil?: string;
}

export interface Gym {
  _id: string;
  nom: string;
  adresse: string;
  telephone: string;
  users?: User[];
  createdAt: string;
  updatedAt: string;
}

export interface InscriptionPayload {
  nomGym: string;
  adresseGym: string;
  telephoneGym: string;
  nomAdmin: string;
  prenomAdmin: string;
  emailAdmin: string;
  passwordAdmin: string;
  telephoneAdmin: string;
  adresseAdmin: string;
}
export interface Abonnement {
  _id: string;
  membre: User;
  admin: User;
  prix_abonnement: number;
  date_debut: string;
  date_fin: string;
  date_rappel_fin: string;
  nombre_mois: number;
  status_abonnement: Status_abonnement;
  mode_paiement: Mode_paiement;
  createdAt: string;
  updatedAt: string;
}

export interface Renouvellement {
  nombre_mois: number;
  mode_paiement: Mode_paiement;
}

export interface CreateAbonnementPayload {
  membre: string;
  mode_paiement: Mode_paiement;
  nombre_mois: number;
  prix_abonnement: number;
}

export interface Revenu {
  _id: string;
  titre: string;
  description?: string;
  montant: number;
  mode_paiement: Mode_paiement;
  enregistrerPar: User;
  gym: Gym;
  createdAt: string;
  updatedAt: string;
}

export interface Cotisation {
  _id: string;
  titre: string;
  date_debut: string;
  date_fin: string;
  montant: number;
  montant_total: number;
  date_payer?: string;
  status: Status;
  membre: string | User;
  admin: User;
  gym: Gym;
  mode_paiement: Mode_paiement;
  createdAt: string;
  updatedAt: string;
}

export interface Depense {
  _id: string;
  type: Type | string;
  description: string;
  montant: number;
  enregistrerPar: User;
  gym: Gym;
  mode_paiement: string | { _id: string; nom: string }; // ✅ accepte string ou objet
  createdAt: string;
  updatedAt: string;
}

export interface Modes_paiement {
  _id: string;
  nom: string;
}

export interface Type {
  _id: string;
  nom: string;
}

// Supprimer l'enum rigide ou le garder comme valeurs par défaut
// export type Mode_paiement = string;

// Optionnel: garder les valeurs par défaut comme référence
export const DEFAULT_MODES_PAIEMENT = [
  "CASH",
  "ORANGE_MONEY",
  "MOOV_MONEY",
  "WAVE",
  "SAMA_MONEY",
] as const;

export interface Notification {
  _id: string;
  titre: string;
  contenu: string;
  date_envoi: string;
  estLu: boolean;
  context: string;
  type_notification: Type_Notification;
  destinataire: User;
  gym: Gym;
  createdAt: string;
  updatedAt: string;
}
