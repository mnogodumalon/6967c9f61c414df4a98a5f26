// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { Veranstaltung, Fachprogramm, Rahmenprogramm, Teilnehmer, Begleitpersonen, Veranstaltungsanmeldung } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  // Extrahiere die letzten 24 Hex-Zeichen mit Regex
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- VERANSTALTUNG ---
  static async getVeranstaltung(): Promise<Veranstaltung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getVeranstaltungEntry(id: string): Promise<Veranstaltung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createVeranstaltungEntry(fields: Veranstaltung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.VERANSTALTUNG}/records`, { fields });
  }
  static async updateVeranstaltungEntry(id: string, fields: Partial<Veranstaltung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.VERANSTALTUNG}/records/${id}`, { fields });
  }
  static async deleteVeranstaltungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.VERANSTALTUNG}/records/${id}`);
  }

  // --- FACHPROGRAMM ---
  static async getFachprogramm(): Promise<Fachprogramm[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.FACHPROGRAMM}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getFachprogrammEntry(id: string): Promise<Fachprogramm | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.FACHPROGRAMM}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createFachprogrammEntry(fields: Fachprogramm['fields']) {
    return callApi('POST', `/apps/${APP_IDS.FACHPROGRAMM}/records`, { fields });
  }
  static async updateFachprogrammEntry(id: string, fields: Partial<Fachprogramm['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.FACHPROGRAMM}/records/${id}`, { fields });
  }
  static async deleteFachprogrammEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.FACHPROGRAMM}/records/${id}`);
  }

  // --- RAHMENPROGRAMM ---
  static async getRahmenprogramm(): Promise<Rahmenprogramm[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.RAHMENPROGRAMM}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getRahmenprogrammEntry(id: string): Promise<Rahmenprogramm | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.RAHMENPROGRAMM}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createRahmenprogrammEntry(fields: Rahmenprogramm['fields']) {
    return callApi('POST', `/apps/${APP_IDS.RAHMENPROGRAMM}/records`, { fields });
  }
  static async updateRahmenprogrammEntry(id: string, fields: Partial<Rahmenprogramm['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.RAHMENPROGRAMM}/records/${id}`, { fields });
  }
  static async deleteRahmenprogrammEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.RAHMENPROGRAMM}/records/${id}`);
  }

  // --- TEILNEHMER ---
  static async getTeilnehmer(): Promise<Teilnehmer[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMER}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getTeilnehmerEntry(id: string): Promise<Teilnehmer | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.TEILNEHMER}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createTeilnehmerEntry(fields: Teilnehmer['fields']) {
    return callApi('POST', `/apps/${APP_IDS.TEILNEHMER}/records`, { fields });
  }
  static async updateTeilnehmerEntry(id: string, fields: Partial<Teilnehmer['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.TEILNEHMER}/records/${id}`, { fields });
  }
  static async deleteTeilnehmerEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.TEILNEHMER}/records/${id}`);
  }

  // --- BEGLEITPERSONEN ---
  static async getBegleitpersonen(): Promise<Begleitpersonen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.BEGLEITPERSONEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getBegleitpersonenEntry(id: string): Promise<Begleitpersonen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.BEGLEITPERSONEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createBegleitpersonenEntry(fields: Begleitpersonen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.BEGLEITPERSONEN}/records`, { fields });
  }
  static async updateBegleitpersonenEntry(id: string, fields: Partial<Begleitpersonen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.BEGLEITPERSONEN}/records/${id}`, { fields });
  }
  static async deleteBegleitpersonenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.BEGLEITPERSONEN}/records/${id}`);
  }

  // --- VERANSTALTUNGSANMELDUNG ---
  static async getVeranstaltungsanmeldung(): Promise<Veranstaltungsanmeldung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getVeranstaltungsanmeldungEntry(id: string): Promise<Veranstaltungsanmeldung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createVeranstaltungsanmeldungEntry(fields: Veranstaltungsanmeldung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records`, { fields });
  }
  static async updateVeranstaltungsanmeldungEntry(id: string, fields: Partial<Veranstaltungsanmeldung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records/${id}`, { fields });
  }
  static async deleteVeranstaltungsanmeldungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.VERANSTALTUNGSANMELDUNG}/records/${id}`);
  }

}