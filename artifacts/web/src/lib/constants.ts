export const SPECIALTIES = {
  BA: "Banque Assurance",
  FC: "Finance Comptabilité",
  IG: "Informatique de Gestion",
  TCM: "Techniques de Commercialisation et de Marketing",
  GRH: "Gestion des Ressources Humaines",
  SAE: "Secrétariat et Assistanat de Direction",
  DI: "Développement Informatique",
  RT: "Réseaux et Télécommunications",
} as const;

export type SpecialtyKey = keyof typeof SPECIALTIES;

export const PAYMENT_METHODS = {
  bankily: "Bankily — virement vers le 2047996",
  masrvi: "Masrvi — paiement mobile vers 2047996",
  sedad: "Sedad — transfert au 2047996",
  click: "Click — paiement vers 2047996",
  barid_cash: "Barid Cash — dépôt au numéro 2047996",
} as const;

export type PaymentMethodKey = keyof typeof PAYMENT_METHODS;
