import { useEffect, useState } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import type {
  Veranstaltung,
  Fachprogramm,
  Rahmenprogramm,
  Teilnehmer,
  Begleitpersonen,
  Veranstaltungsanmeldung
} from '@/types/app';
import { APP_IDS } from '@/types/app';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  Users,
  CalendarDays,
  UserCheck,
  UserPlus,
  TrendingUp,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  FileText,
  Activity
} from 'lucide-react';
import { format, parseISO, isFuture, isPast, isToday } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

// Dashboard für Veranstaltungsmanagement
export default function Dashboard() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State für alle Daten
  const [veranstaltungen, setVeranstaltungen] = useState<Veranstaltung[]>([]);
  const [fachprogramme, setFachprogramme] = useState<Fachprogramm[]>([]);
  const [rahmenprogramme, setRahmenprogramme] = useState<Rahmenprogramm[]>([]);
  const [teilnehmer, setTeilnehmer] = useState<Teilnehmer[]>([]);
  const [begleitpersonen, setBegleitpersonen] = useState<Begleitpersonen[]>([]);
  const [anmeldungen, setAnmeldungen] = useState<Veranstaltungsanmeldung[]>([]);

  // Dialog State für neue Anmeldung
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    veranstaltung: '',
    vorname: '',
    nachname: '',
    email: '',
    telefon: '',
    organisation: '',
    fachprogramm: '',
    rahmenprogramm: '',
    ernaehrung: '',
    beduerfnisse: '',
    begleitperson: false,
    begleitperson_vorname: '',
    begleitperson_nachname: '',
    begleitperson_beziehung: '',
    begleitperson_rahmenprogramm: '',
    begleitperson_ernaehrung: ''
  });

  // Daten laden
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);

      const [v, f, r, t, b, a] = await Promise.all([
        LivingAppsService.getVeranstaltung(),
        LivingAppsService.getFachprogramm(),
        LivingAppsService.getRahmenprogramm(),
        LivingAppsService.getTeilnehmer(),
        LivingAppsService.getBegleitpersonen(),
        LivingAppsService.getVeranstaltungsanmeldung(),
      ]);

      setVeranstaltungen(v);
      setFachprogramme(f);
      setRahmenprogramme(r);
      setTeilnehmer(t);
      setBegleitpersonen(b);
      setAnmeldungen(a);
    } catch (err) {
      console.error('Fehler beim Laden der Daten:', err);
      setError('Daten konnten nicht geladen werden. Bitte versuchen Sie es später erneut.');
    } finally {
      setLoading(false);
    }
  }

  // KPI Berechnungen
  const kpis = {
    totalVeranstaltungen: veranstaltungen.length,
    upcomingVeranstaltungen: veranstaltungen.filter(v =>
      v.fields.startdatum && isFuture(parseISO(v.fields.startdatum))
    ).length,
    totalTeilnehmer: teilnehmer.length,
    totalAnmeldungen: anmeldungen.length,
    totalBegleitpersonen: begleitpersonen.length,
    totalFachprogramme: fachprogramme.length,
    totalRahmenprogramme: rahmenprogramme.length,
  };

  // Kommende Veranstaltungen
  const upcomingEvents = veranstaltungen
    .filter(v => v.fields.startdatum && isFuture(parseISO(v.fields.startdatum)))
    .sort((a, b) => {
      if (!a.fields.startdatum || !b.fields.startdatum) return 0;
      return parseISO(a.fields.startdatum).getTime() - parseISO(b.fields.startdatum).getTime();
    })
    .slice(0, 3);

  // Aktuelle/Heutige Veranstaltungen
  const todayEvents = veranstaltungen.filter(v =>
    v.fields.startdatum && isToday(parseISO(v.fields.startdatum))
  );

  // Funktion: Teilnehmerzahl pro Veranstaltung
  function getTeilnehmerCount(veranstaltungId: string): number {
    return teilnehmer.filter(t => {
      const vId = extractRecordId(t.fields.veranstaltung);
      return vId === veranstaltungId;
    }).length;
  }

  // Funktion: Anmeldungen pro Veranstaltung
  function getAnmeldungenCount(veranstaltungId: string): number {
    return anmeldungen.filter(a => {
      const vId = extractRecordId(a.fields.veranstaltung);
      return vId === veranstaltungId;
    }).length;
  }

  // Funktion: Auslastung berechnen
  function getAuslastung(veranstaltungId: string, maxTeilnehmer?: number): number {
    if (!maxTeilnehmer || maxTeilnehmer === 0) return 0;
    const count = getTeilnehmerCount(veranstaltungId) + getAnmeldungenCount(veranstaltungId);
    return Math.round((count / maxTeilnehmer) * 100);
  }

  // Handle Form Submit
  async function handleSubmitAnmeldung(e: React.FormEvent) {
    e.preventDefault();

    try {
      // Validierung
      if (!formData.veranstaltung || !formData.vorname || !formData.nachname || !formData.email) {
        toast({
          title: 'Fehler',
          description: 'Bitte füllen Sie alle Pflichtfelder aus.',
          variant: 'destructive',
        });
        return;
      }

      // Erstelle Anmeldung
      const anmeldungData: Veranstaltungsanmeldung['fields'] = {
        veranstaltung: createRecordUrl(APP_IDS.VERANSTALTUNG, formData.veranstaltung),
        teilnehmer_vorname: formData.vorname,
        teilnehmer_nachname: formData.nachname,
        teilnehmer_email: formData.email,
        teilnehmer_telefon: formData.telefon || undefined,
        teilnehmer_organisation: formData.organisation || undefined,
        fachprogramm_auswahl: formData.fachprogramm
          ? createRecordUrl(APP_IDS.FACHPROGRAMM, formData.fachprogramm)
          : undefined,
        rahmenprogramm_auswahl: formData.rahmenprogramm
          ? createRecordUrl(APP_IDS.RAHMENPROGRAMM, formData.rahmenprogramm)
          : undefined,
        teilnehmer_ernaehrung: formData.ernaehrung || undefined,
        teilnehmer_beduerfnisse: formData.beduerfnisse || undefined,
        begleitperson_vorhanden: formData.begleitperson,
        begleitperson_vorname: formData.begleitperson ? formData.begleitperson_vorname : undefined,
        begleitperson_nachname: formData.begleitperson ? formData.begleitperson_nachname : undefined,
        begleitperson_beziehung: formData.begleitperson ? formData.begleitperson_beziehung : undefined,
        begleitperson_rahmenprogramm: formData.begleitperson && formData.begleitperson_rahmenprogramm
          ? createRecordUrl(APP_IDS.RAHMENPROGRAMM, formData.begleitperson_rahmenprogramm)
          : undefined,
        begleitperson_ernaehrung: formData.begleitperson ? formData.begleitperson_ernaehrung : undefined,
      };

      await LivingAppsService.createVeranstaltungsanmeldungEntry(anmeldungData);

      toast({
        title: 'Erfolgreich',
        description: 'Anmeldung wurde erfolgreich erstellt.',
      });

      // Reset Form und Dialog schließen
      setFormData({
        veranstaltung: '',
        vorname: '',
        nachname: '',
        email: '',
        telefon: '',
        organisation: '',
        fachprogramm: '',
        rahmenprogramm: '',
        ernaehrung: '',
        beduerfnisse: '',
        begleitperson: false,
        begleitperson_vorname: '',
        begleitperson_nachname: '',
        begleitperson_beziehung: '',
        begleitperson_rahmenprogramm: '',
        begleitperson_ernaehrung: ''
      });
      setDialogOpen(false);

      // Reload Data
      loadData();
    } catch (err) {
      console.error('Fehler beim Erstellen der Anmeldung:', err);
      toast({
        title: 'Fehler',
        description: 'Anmeldung konnte nicht erstellt werden. Bitte versuchen Sie es erneut.',
        variant: 'destructive',
      });
    }
  }

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Activity className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="flex items-center gap-2 text-red-600 mb-2">
              <AlertCircle className="h-6 w-6" />
              <CardTitle>Fehler</CardTitle>
            </div>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={loadData} className="w-full">
              Erneut versuchen
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Veranstaltungsmanagement</h1>
            <p className="text-gray-600 mt-1">Übersicht über alle Veranstaltungen und Anmeldungen</p>
          </div>

          {/* Hauptaktion: Neue Anmeldung */}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="gap-2">
                <UserPlus className="h-5 w-5" />
                Neue Anmeldung
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Neue Veranstaltungsanmeldung</DialogTitle>
                <DialogDescription>
                  Erfassen Sie eine neue Anmeldung für eine Veranstaltung
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmitAnmeldung} className="space-y-4">
                {/* Veranstaltung */}
                <div>
                  <Label htmlFor="veranstaltung">Veranstaltung *</Label>
                  <Select
                    value={formData.veranstaltung}
                    onValueChange={(v) => setFormData({...formData, veranstaltung: v})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Veranstaltung auswählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {veranstaltungen.map(v => (
                        <SelectItem key={v.record_id} value={v.record_id}>
                          {v.fields.veranstaltungsname || 'Unbenannte Veranstaltung'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Teilnehmer Daten */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="vorname">Vorname *</Label>
                    <Input
                      id="vorname"
                      value={formData.vorname}
                      onChange={(e) => setFormData({...formData, vorname: e.target.value})}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="nachname">Nachname *</Label>
                    <Input
                      id="nachname"
                      value={formData.nachname}
                      onChange={(e) => setFormData({...formData, nachname: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">E-Mail *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="telefon">Telefon</Label>
                    <Input
                      id="telefon"
                      type="tel"
                      value={formData.telefon}
                      onChange={(e) => setFormData({...formData, telefon: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="organisation">Organisation</Label>
                    <Input
                      id="organisation"
                      value={formData.organisation}
                      onChange={(e) => setFormData({...formData, organisation: e.target.value})}
                    />
                  </div>
                </div>

                {/* Programmauswahl */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fachprogramm">Fachprogramm</Label>
                    <Select
                      value={formData.fachprogramm}
                      onValueChange={(v) => setFormData({...formData, fachprogramm: v})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Auswählen (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {fachprogramme
                          .filter(f => extractRecordId(f.fields.veranstaltung) === formData.veranstaltung)
                          .map(f => (
                            <SelectItem key={f.record_id} value={f.record_id}>
                              {f.fields.sitzungstitel || 'Unbenannte Sitzung'}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="rahmenprogramm">Rahmenprogramm</Label>
                    <Select
                      value={formData.rahmenprogramm}
                      onValueChange={(v) => setFormData({...formData, rahmenprogramm: v})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Auswählen (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        {rahmenprogramme
                          .filter(r => extractRecordId(r.fields.veranstaltung) === formData.veranstaltung)
                          .map(r => (
                            <SelectItem key={r.record_id} value={r.record_id}>
                              {r.fields.aktivitaetsname || 'Unbenannte Aktivität'}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Besondere Anforderungen */}
                <div>
                  <Label htmlFor="ernaehrung">Ernährungsanforderungen</Label>
                  <Textarea
                    id="ernaehrung"
                    value={formData.ernaehrung}
                    onChange={(e) => setFormData({...formData, ernaehrung: e.target.value})}
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="beduerfnisse">Besondere Bedürfnisse</Label>
                  <Textarea
                    id="beduerfnisse"
                    value={formData.beduerfnisse}
                    onChange={(e) => setFormData({...formData, beduerfnisse: e.target.value})}
                    rows={2}
                  />
                </div>

                {/* Begleitperson */}
                <div className="border-t pt-4">
                  <div className="flex items-center gap-2 mb-4">
                    <input
                      type="checkbox"
                      id="begleitperson"
                      checked={formData.begleitperson}
                      onChange={(e) => setFormData({...formData, begleitperson: e.target.checked})}
                      className="h-4 w-4"
                    />
                    <Label htmlFor="begleitperson" className="cursor-pointer">
                      Mit Begleitperson
                    </Label>
                  </div>

                  {formData.begleitperson && (
                    <div className="space-y-4 pl-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="bp_vorname">Vorname</Label>
                          <Input
                            id="bp_vorname"
                            value={formData.begleitperson_vorname}
                            onChange={(e) => setFormData({...formData, begleitperson_vorname: e.target.value})}
                          />
                        </div>
                        <div>
                          <Label htmlFor="bp_nachname">Nachname</Label>
                          <Input
                            id="bp_nachname"
                            value={formData.begleitperson_nachname}
                            onChange={(e) => setFormData({...formData, begleitperson_nachname: e.target.value})}
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="bp_beziehung">Beziehung zum Teilnehmer</Label>
                        <Input
                          id="bp_beziehung"
                          value={formData.begleitperson_beziehung}
                          onChange={(e) => setFormData({...formData, begleitperson_beziehung: e.target.value})}
                        />
                      </div>

                      <div>
                        <Label htmlFor="bp_rahmenprogramm">Rahmenprogramm</Label>
                        <Select
                          value={formData.begleitperson_rahmenprogramm}
                          onValueChange={(v) => setFormData({...formData, begleitperson_rahmenprogramm: v})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Auswählen (optional)" />
                          </SelectTrigger>
                          <SelectContent>
                            {rahmenprogramme
                              .filter(r => extractRecordId(r.fields.veranstaltung) === formData.veranstaltung)
                              .map(r => (
                                <SelectItem key={r.record_id} value={r.record_id}>
                                  {r.fields.aktivitaetsname || 'Unbenannte Aktivität'}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="bp_ernaehrung">Ernährungsanforderungen</Label>
                        <Textarea
                          id="bp_ernaehrung"
                          value={formData.begleitperson_ernaehrung}
                          onChange={(e) => setFormData({...formData, begleitperson_ernaehrung: e.target.value})}
                          rows={2}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Abbrechen
                  </Button>
                  <Button type="submit">
                    Anmeldung erstellen
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Veranstaltungen</CardTitle>
              <Calendar className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpis.totalVeranstaltungen}</div>
              <p className="text-xs text-gray-600 mt-1">
                {kpis.upcomingVeranstaltungen} bevorstehend
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Teilnehmer</CardTitle>
              <Users className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpis.totalTeilnehmer}</div>
              <p className="text-xs text-gray-600 mt-1">
                +{kpis.totalBegleitpersonen} Begleitpersonen
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Anmeldungen</CardTitle>
              <UserCheck className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpis.totalAnmeldungen}</div>
              <p className="text-xs text-gray-600 mt-1">
                Offene Registrierungen
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Programmpunkte</CardTitle>
              <CalendarDays className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {kpis.totalFachprogramme + kpis.totalRahmenprogramme}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                {kpis.totalFachprogramme} Fach + {kpis.totalRahmenprogramme} Rahmen
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Heute laufende Veranstaltungen */}
        {todayEvents.length > 0 && (
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-blue-900">Heute laufende Veranstaltungen</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {todayEvents.map(event => {
                  const auslastung = getAuslastung(event.record_id, event.fields.maximale_teilnehmerzahl);
                  return (
                    <div key={event.record_id} className="bg-white p-4 rounded-lg shadow-sm">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {event.fields.veranstaltungsname || 'Unbenannte Veranstaltung'}
                          </h3>
                          {event.fields.veranstaltungsort && (
                            <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                              <MapPin className="h-3 w-3" />
                              {event.fields.veranstaltungsort}
                            </div>
                          )}
                          {event.fields.startdatum && (
                            <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                              <Clock className="h-3 w-3" />
                              {format(parseISO(event.fields.startdatum), 'HH:mm', { locale: de })} Uhr
                            </div>
                          )}
                        </div>
                        <Badge variant={auslastung >= 90 ? 'destructive' : 'default'}>
                          {auslastung}% belegt
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Kommende Veranstaltungen */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-gray-600" />
                <CardTitle>Kommende Veranstaltungen</CardTitle>
              </div>
              <Badge variant="secondary">{upcomingEvents.length} bevorstehend</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {upcomingEvents.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CalendarDays className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Keine bevorstehenden Veranstaltungen</p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.map(event => {
                  const teilnehmerCount = getTeilnehmerCount(event.record_id);
                  const anmeldungenCount = getAnmeldungenCount(event.record_id);
                  const auslastung = getAuslastung(event.record_id, event.fields.maximale_teilnehmerzahl);

                  // Programmzähler
                  const fachCount = fachprogramme.filter(f =>
                    extractRecordId(f.fields.veranstaltung) === event.record_id
                  ).length;
                  const rahmenCount = rahmenprogramme.filter(r =>
                    extractRecordId(r.fields.veranstaltung) === event.record_id
                  ).length;

                  return (
                    <div key={event.record_id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg text-gray-900">
                            {event.fields.veranstaltungsname || 'Unbenannte Veranstaltung'}
                          </h3>
                          {event.fields.beschreibung && (
                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                              {event.fields.beschreibung}
                            </p>
                          )}
                        </div>
                        <Badge
                          variant={auslastung >= 90 ? 'destructive' : auslastung >= 70 ? 'default' : 'secondary'}
                        >
                          {auslastung}% Auslastung
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        {event.fields.startdatum && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            <span className="text-gray-700">
                              {format(parseISO(event.fields.startdatum), 'dd. MMM yyyy', { locale: de })}
                            </span>
                          </div>
                        )}

                        {event.fields.veranstaltungsort && (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-gray-500" />
                            <span className="text-gray-700">{event.fields.veranstaltungsort}</span>
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-gray-500" />
                          <span className="text-gray-700">
                            {teilnehmerCount + anmeldungenCount}
                            {event.fields.maximale_teilnehmerzahl && ` / ${event.fields.maximale_teilnehmerzahl}`}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-gray-500" />
                          <span className="text-gray-700">
                            {fachCount + rahmenCount} Programmpunkte
                          </span>
                        </div>
                      </div>

                      {/* Detaillierte Statistiken */}
                      <div className="mt-3 pt-3 border-t grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="text-gray-500">Teilnehmer:</span>
                          <span className="ml-1 font-medium">{teilnehmerCount}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Anmeldungen:</span>
                          <span className="ml-1 font-medium">{anmeldungenCount}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Begleitpersonen:</span>
                          <span className="ml-1 font-medium">
                            {begleitpersonen.filter(b =>
                              extractRecordId(b.fields.veranstaltung) === event.record_id
                            ).length}
                          </span>
                        </div>
                      </div>

                      {/* Warnungen bei hoher Auslastung */}
                      {auslastung >= 90 && (
                        <div className="mt-3 flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                          <AlertCircle className="h-4 w-4" />
                          <span>Achtung: Veranstaltung ist fast ausgebucht!</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Statistiken nach Veranstaltungen */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Fachprogramm Übersicht */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Fachprogramm-Sitzungen
              </CardTitle>
              <CardDescription>Übersicht der Fachprogramme</CardDescription>
            </CardHeader>
            <CardContent>
              {fachprogramme.length === 0 ? (
                <p className="text-center text-gray-500 py-4">Keine Fachprogramme vorhanden</p>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {fachprogramme.slice(0, 10).map(fp => {
                    const veranstaltungId = extractRecordId(fp.fields.veranstaltung);
                    const veranstaltung = veranstaltungId
                      ? veranstaltungen.find(v => v.record_id === veranstaltungId)
                      : null;

                    return (
                      <div key={fp.record_id} className="border-l-4 border-blue-500 pl-3 py-2">
                        <div className="font-medium text-sm">
                          {fp.fields.sitzungstitel || 'Unbenannte Sitzung'}
                        </div>
                        {fp.fields.referent && (
                          <div className="text-xs text-gray-600 mt-1">
                            Referent: {fp.fields.referent}
                          </div>
                        )}
                        {veranstaltung && (
                          <div className="text-xs text-gray-500 mt-1">
                            {veranstaltung.fields.veranstaltungsname}
                          </div>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-600">
                          {fp.fields.datum_uhrzeit && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(parseISO(fp.fields.datum_uhrzeit), 'dd.MM. HH:mm', { locale: de })}
                            </span>
                          )}
                          {fp.fields.dauer_minuten && (
                            <span>{fp.fields.dauer_minuten} Min.</span>
                          )}
                          {fp.fields.raum && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {fp.fields.raum}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Rahmenprogramm Übersicht */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5" />
                Rahmenprogramm-Aktivitäten
              </CardTitle>
              <CardDescription>Übersicht der Rahmenprogramme</CardDescription>
            </CardHeader>
            <CardContent>
              {rahmenprogramme.length === 0 ? (
                <p className="text-center text-gray-500 py-4">Keine Rahmenprogramme vorhanden</p>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {rahmenprogramme.slice(0, 10).map(rp => {
                    const veranstaltungId = extractRecordId(rp.fields.veranstaltung);
                    const veranstaltung = veranstaltungId
                      ? veranstaltungen.find(v => v.record_id === veranstaltungId)
                      : null;

                    return (
                      <div key={rp.record_id} className="border-l-4 border-green-500 pl-3 py-2">
                        <div className="font-medium text-sm">
                          {rp.fields.aktivitaetsname || 'Unbenannte Aktivität'}
                        </div>
                        {veranstaltung && (
                          <div className="text-xs text-gray-500 mt-1">
                            {veranstaltung.fields.veranstaltungsname}
                          </div>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-600">
                          {rp.fields.datum_uhrzeit && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(parseISO(rp.fields.datum_uhrzeit), 'dd.MM. HH:mm', { locale: de })}
                            </span>
                          )}
                          {rp.fields.ort && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {rp.fields.ort}
                            </span>
                          )}
                          {rp.fields.kosten && rp.fields.kosten > 0 && (
                            <Badge variant="secondary">€ {rp.fields.kosten.toFixed(2)}</Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Footer Info */}
        <Card className="bg-gray-100">
          <CardContent className="py-4">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>Dashboard aktualisiert</span>
              </div>
              <Button variant="outline" size="sm" onClick={loadData}>
                Aktualisieren
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
