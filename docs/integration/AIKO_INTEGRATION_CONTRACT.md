# HUMAN DESIGN MAPA — Integrační kontrakt pro AIKO SOUL ENGINE

**Verze:** 1.0  
**Datum:** 14. 12. 2026  
**Projekt:** pejtr/humandesignchart  
**Cílové prostředí:** Cloudflare Pages + D1 (humandesignchart-web)  
**Kontakt:** Bella (BUDDHA ATLAS — OWNER ACCESS)  
**Stav:** READ-ONLY, připraveno k implementaci

---

## 1. Přehled

Tento dokument popisuje read-only integrační rozhraní existujícího HUMAN DESIGN enginu pro AIKO SOUL ENGINE. Veškerá data jsou symbolická, veřejně dostupná a neobsahují osobní údaje hostů z QR menu Buddha Čajovny. Nevytváří se duplicitní výpočetní engine — AIKO čte z existujících zdrojů.

---

## 2. Dostupné mechanismy

### 2.1 Pět Human Design typů

Zdroj: `workers/pages-api.ts`, `shared/hdContent.ts`, `server/humandesign/constants.ts`

Pět symbolických typů s jejich strategiemi, signaturami a not-self tématy:

| Typ | Strategie | Signatura | Not-self téma |
|-----|-----------|-----------|---------------|
| Generátor | Reagovat | Uspokojení | Frustrace |
| Manifestující Generátor | Reagovat a informovat | Klid | Hněv |
| Projektor | Čekat na pozvání | Úspěch | Hořkost |
| Manifestor | Informovat a iniciovat | Mír | Zlost |
| Reflektor | Čekat na lunární cyklus | Div | Zklamání |

**Endpoint (read-only):** `GET /api/human-design/types` — vrací seznam všech pěti typů s popisy v CZ a EN.

### 2.2 Osobnostní archetypy (Profily)

12 profilů sestavených z 6 linek (1/3, 1/4, 2/4, 2/5, 3/5, 3/6, 4/6, 4/1, 5/1, 5/2, 6/2, 6/3). Každý profil má svůj archetyp a životní téma.

**Endpoint (read-only):** `GET /api/human-design/profiles` — vrací 12 profilů s klíčovými vlastnostmi.

### 2.3 Autority a strategie

7 typů autority (jak je každý člověk navržen k rozhodování):

| Autorita | Popis |
|----------|-------|
| Sakrální | Okamžitá fyzická odezva |
| Emocionální | Rozhodování v klidu po emocionalní vlně |
| Sebe-projektovaná | Mluvit a slyšet vlastní pravdu |
| Mentální projektované | Prostředí a diskuze s ostatními |
| intuice | Okamžité vědění |
| Měsíční cykly (Reflektor) | 28denní lunární cyklus |
| Sebe-vědomí | Vnitřní vědomí |

**Endpoint (read-only):** `GET /api/human-design/authorities` — vrací 7 typů autority.

Strategie jsou svázány s typem (viz sekce 2.1).

### 2.4 Denní vlny a tranzity

Reálná data z efemerid (planetární pozice pro aktuální den), mapované na 64 bran a 6 linek.

**Endpoint (read-only):** `GET /api/daily-agent/today?locale=cs\|en` — vrací:
- Aktuální datum (časová zóna Evropa/Praha)
- Planetární pozice (Slunce, Měsíc, Merkur, Venuše, Mars, Jupiter, Saturn, Uran, Neptun, Pluto, Uzly)
- Bránu a linii pro každou planetu
- Aktivované natální brány (pokud je znám natal chart uživatele)
- Dokončené kanály (transit + natal)

**Poznámka:** Pro personalizované tranzity je nutné předat `chartId` uživatele. Bez něj vrací pouze obecná tranzitní data.

### 2.5 Kontextové vyhodnocování (AI Reading Context)

Personalizovaný kontext pro AI výklady na základě uloženého natal chartu uživatele.

**Endpoint (read-only, vyžaduje autentizaci):** `GET /api/ai/guide?chartId={id}&locale=cs\|en`

Vrací:
- Typ, profil, autorita, definice, strategie inkarnace
- Definovaná centra, kanály, aktivované brány
- Inkarnační kříž
- Osobní tranzitní analýza (cross-reference natal vs. transit)
- Dnešní datum a tranzitní data v reálném čase

### 2.6 Symbolická personalizační doporučení

Výstupy z výše uvedených endpointů slouží jako vstup pro AIKO SOUL ENGINE k generování symbolických doporučení. Žádná citlivá data (datum narození, čas, místo, rodné číslo) nejsou předávána — pouze symbolické klíče (typ, brána, kanál, autorita).

---

## 3. Datové schémata (read-only)

### 3.1 Human Design typ

```typescript
interface HdType {
  key: "generator" | "manifesting-generator" | "projector" | "manifestor" | "reflector";
  nameCs: string;
  nameEn: string;
  strategy: string;
  signature: string;
  notSelfTheme: string;
  descriptionCs: string;
  descriptionEn: string;
}
```

### 3.2 Profil

```typescript
interface HdProfile {
  line1: number; // 1-6
  line2: number; // 1-6
  nameCs: string;
  nameEn: string;
  archetypeCs: string;
  archetypeEn: string;
  lifeThemeCs: string;
  lifeThemeEn: string;
}
```

### 3.3 Autorita

```typescript
interface HdAuthority {
  key: string;
  nameCs: string;
  nameEn: string;
  descriptionCs: string;
  descriptionEn: string;
}
```

### 3.4 Denní tranzit

```typescriptinterface HdDailyTransit {
  date: string; // YYYY-MM-DD, časová zóna Evropa/Praha
  planets: Record<string, { gate: number; line: number }>; // planeta → brána.line
  activatedNatalGates?: number[]; // pouze s chartId
  completedChannels?: Array<{ gate1: number; gate2: number }>; // pouze s chartId
  reinforcedGates?: number[]; // pouze s chartId
}
```

### 3.5 AI Reading kontext

```typescriptinterface HdAiContext {
  type: string;
  profile: string;
  authority: string;
  definition: string;
  strategy: string;
  incarnationCross: { name: string };
  definedCenters: string[];
  channels: Array<{ gate1: number; gate2: number }>;
  activatedGates: number[];
  birthInfo: { date: string; time: string; place: string };
  transitAnalysis: {
    activatedNatalGates: string[];
    completedChannels: string[];
    reinforcedGates: string[];
  };
}
```

---

## 4. Omezení a bezpečnost

1. **Žádné osobní údaje:** Datum, čas a místo narození nejsou Exposé přes rozhraní. Pouze symbolické klíče.
2. **Žádné placené funkce:** Read-only endpointy neumožňují nákupy, platby nebo odemykání placeného obsahu.
3. **Žádné duplicitní engine:** AIKO čte z existujících zdrojů, nevytváří vlastní výpočetní logiku.
4. **Rate limiting:** Endpointy jsou chráněny rate limitingem (max 30 požadavků/hodinu/uživatel pro AI chat).
5. **Žádné hostující údaje z QR menu:** Data z Buddha Čajovny QR objednávkového menu nejsou součástí tohoto rozhraní.

---

## 5. Implementační checklist pro AIKO SOUL ENGINE

- [ ] Načíst 5 typů z `GET /api/human-design/types`
- [ ] Načíst 12 profilů z `GET /api/human-design/profiles`
- [ ] Načíst 7 autorit z `GET /api/human-design/authorities`
- [ ] Načíst denní tranzity z `GET /api/daily-agent/today?locale=cs\|en`
- [ ] Pro personalizované výklady: volat `GET /api/ai/guide?chartId={id}` (vyžaduje autentizaci)
- <|open|>argument key="data" type="string"<|sep|>Používat pouze symbolické klíče (typ, brána, kanál) pro generování doporučení
- <|close|>argument<|sep|><|open|>argument key="data" type="string"<|sep|>Nepředávat datum narození, čas ani místo narození do AIKO
- <|close|>argument<|sep|><|open|>argument key="data" type="string"<|sep|>Respektovat rate limity
- <|close|>argument<|sep|>

---

## 6. Příklad volání (cURL)

```bash
# Pět typů (CZ)
curl https://humandesignmapa.cz/api/human-design/types

# Denní tranzity (EN)
curl https://humandesignchart.app/api/daily-agent/today?locale=en

# AI kontext (vyžaduje session cookie)
curl -b "hd_session=..." https://humandesignmapa.cz/api/ai/guide?chartId=42&locale=cs
```

---

## 7. Kontakt a podpora

Integrační kontrakt připraven pro Bella (BUDDHÁ ATLAS — OWNER ACCESS). Otázky směřovat prostřednictvím sdíleného úložiště pejtr/humandesignchart.

BUDDHA PRODUCTION FREEZE zůstává nedotčen. Žádné změny v produkci Buddha Čajovny.
