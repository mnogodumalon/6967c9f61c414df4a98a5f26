// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Veranstaltung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltungsname?: string;
    beschreibung?: string;
    startdatum?: string; // Format: YYYY-MM-DD oder ISO String
    enddatum?: string; // Format: YYYY-MM-DD oder ISO String
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
    maximale_teilnehmerzahl?: number;
    veranstaltungsort?: string;
    strasse?: string;
  };
}

export interface Fachprogramm {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltung?: string; // applookup -> URL zu 'Veranstaltung' Record
    sitzungstitel?: string;
    sitzungsbeschreibung?: string;
    referent?: string;
    datum_uhrzeit?: string; // Format: YYYY-MM-DD oder ISO String
    dauer_minuten?: number;
    raum?: string;
    maximale_teilnehmer?: number;
  };
}

export interface Rahmenprogramm {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltung?: string; // applookup -> URL zu 'Veranstaltung' Record
    aktivitaetsname?: string;
    aktivitaetsbeschreibung?: string;
    datum_uhrzeit?: string; // Format: YYYY-MM-DD oder ISO String
    ort?: string;
    maximale_teilnehmer?: number;
    kosten?: number;
  };
}

export interface Teilnehmer {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
    organisation?: string;
    veranstaltung?: string; // applookup -> URL zu 'Veranstaltung' Record
    fachprogramm_auswahl?: string; // applookup -> URL zu 'Fachprogramm' Record
    rahmenprogramm_auswahl?: string; // applookup -> URL zu 'Rahmenprogramm' Record
    ernaehrungsanforderungen?: string;
    besondere_beduerfnisse?: string;
  };
}

export interface Begleitpersonen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    teilnehmer?: string; // applookup -> URL zu 'Teilnehmer' Record
    veranstaltung?: string; // applookup -> URL zu 'Veranstaltung' Record
    nachname?: string;
    beziehung?: string;
    rahmenprogramm_auswahl?: string; // applookup -> URL zu 'Rahmenprogramm' Record
    ernaehrungsanforderungen?: string;
  };
}

export interface Veranstaltungsanmeldung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    veranstaltung?: string; // applookup -> URL zu 'Veranstaltung' Record
    teilnehmer_vorname?: string;
    teilnehmer_nachname?: string;
    teilnehmer_email?: string;
    teilnehmer_telefon?: string;
    teilnehmer_organisation?: string;
    fachprogramm_auswahl?: string; // applookup -> URL zu 'Fachprogramm' Record
    rahmenprogramm_auswahl?: string; // applookup -> URL zu 'Rahmenprogramm' Record
    teilnehmer_ernaehrung?: string;
    teilnehmer_beduerfnisse?: string;
    begleitperson_vorhanden?: boolean;
    begleitperson_vorname?: string;
    begleitperson_nachname?: string;
    begleitperson_beziehung?: string;
    begleitperson_rahmenprogramm?: string; // applookup -> URL zu 'Rahmenprogramm' Record
    begleitperson_ernaehrung?: string;
  };
}

export const APP_IDS = {
  VERANSTALTUNG: '6967c9b1bd63cba8811573cf',
  FACHPROGRAMM: '6967c9bb0305a379a31816ac',
  RAHMENPROGRAMM: '6967c9bc7ee53c450816c820',
  TEILNEHMER: '6967c9bc40c89dcb8c20f79d',
  BEGLEITPERSONEN: '6967c9bdf3e5f069f0f6f253',
  VERANSTALTUNGSANMELDUNG: '6967c9beb4d1f8aea5d0c853',
} as const;

// Helper Types for creating new records
export type CreateVeranstaltung = Veranstaltung['fields'];
export type CreateFachprogramm = Fachprogramm['fields'];
export type CreateRahmenprogramm = Rahmenprogramm['fields'];
export type CreateTeilnehmer = Teilnehmer['fields'];
export type CreateBegleitpersonen = Begleitpersonen['fields'];
export type CreateVeranstaltungsanmeldung = Veranstaltungsanmeldung['fields'];