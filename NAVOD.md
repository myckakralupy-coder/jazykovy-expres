# Jazykový expres – návod

Rodinná aplikace na němčinu a angličtinu. Běží v prohlížeči, dá se přidat na plochu telefonu a po prvním otevření funguje i bez internetu. Všechna data zůstávají ve vašich zařízeních. Nikam se neodesílají a nikdo za ně neplatí.

## Co je v balíčku

| Soubor | K čemu slouží |
|---|---|
| `index.html` | vzhled aplikace |
| `course.js` | znalostní databáze: 12 stanic pro každý jazyk, příběhy, rozhovory, gramatická příručka |
| `core.js`, `lesson.js`, `ui.js` | logika aplikace (lekce, opakování FSRS, profily, zálohy) |
| `sw.js` | offline režim |
| `manifest.webmanifest`, `icons/` | instalace na plochu |
| `fonts/` | písma Lexend a Barlow Condensed (licence SIL OFL, soubory licencí jsou přiložené) |
| `config.js` | volitelné nastavení automatické zálohy na Google Disk |
| `.nojekyll` | technický soubor pro GitHub Pages |

## 1. Zveřejnění zdarma na GitHub Pages

Offline režim a instalace na plochu potřebují adresu s `https`. GitHub Pages ji dá zdarma a natrvalo.

1. Na github.com klikněte na **+ → New repository**, jako název zadejte `jazykovy-expres`, zvolte **Public** a klikněte na **Create repository**.
2. Klikněte na **uploading an existing file**, přetáhněte všechny soubory a složky z balíčku a potvrďte **Commit changes**.
3. Otevřete **Settings → Pages**. V části *Build and deployment* nastavte **Source: Deploy from a branch**, **Branch: main** a složku **/ (root)** a klikněte na **Save**.
4. Za 1–2 minuty aplikace běží na adrese `https://VAS-UCET.github.io/jazykovy-expres/`.

Repozitář je veřejný, takže kdokoli uvidí kód aplikace. Vaše data v něm ale nejsou, zůstávají v telefonech.

## 2. Instalace do telefonu

**Android (Chrome):** otevřete adresu aplikace a klepněte na **Přidat na plochu** přímo v aplikaci. Případně zvolte v menu **⋮ → Instalovat aplikaci**.

**iPhone (Safari):** otevřete adresu v Safari, klepněte na **Sdílet** (čtvereček se šipkou, v novém iOS je pod tlačítkem ⋯), zvolte **Přidat na plochu** a potvrďte **Přidat**.

> Na iPhonu má aplikace na ploše vlastní úložiště, oddělené od Safari. Učte se proto vždy přes ikonu na ploše.

Po prvním otevření funguje aplikace bez internetu. Hlasy pro výslovnost jsou součástí telefonu. Kdyby některý chyběl, stáhnete ho v nastavení telefonu: Android → Převod textu na řeč, iPhone → Zpřístupnění → Mluvený obsah → Hlasy.

## 3. Celá rodina

- **Jeden tablet nebo počítač:** každý si vytvoří svůj profil a při spuštění vybere, kdo se učí.
- **Každý svůj telefon:** postup se ukládá v každém telefonu zvlášť. Do společného žebříčku si výsledky pošlete kódem: **Rodina → Poslat moje výsledky** (třeba přes WhatsApp) a na druhém telefonu **Rodina → Vložit výsledky**.
- **Rodinná výzva:** společný týdenní cíl v XP. Cíl změníte v **Rodina → Cíl**.

## 4. Zálohy (důležité)

- **Týdenní záloha:** jednou za týden aplikace po lekci sama nabídne zálohu. Na Androidu zvolte v nabídce Sdílet **Disk Google**, na iPhonu **Uložit do Souborů** (iCloud Drive). Zálohovat jde kdykoli i ručně: **Já → Zálohovat**.
- **Obnova** (nový nebo opravený telefon): nainstalujte aplikaci a zvolte **Obnovit ze zálohy** (na úvodní obrazovce) nebo **Já → Obnovit**. Tam vyberete soubor zálohy, případně vložíte kód zálohy.
- Obnova nic nesmaže: u každého člena si ponechá novější postup.

### Volitelně: automatická záloha na Google Disk

Po každé lekci se postup sám uloží do skryté složky aplikace na vašem Disku Google. Nastavení je zdarma a jednorázové, zabere asi 10 minut:

1. Otevřete <https://console.cloud.google.com>, vytvořte nový projekt (např. „Jazykovy expres“).
2. **APIs & Services → Library** → vyhledejte **Google Drive API** → **Enable**.
3. **Google Auth Platform** (dříve *OAuth consent screen*) → **Get started**. Vyplňte název aplikace a e-mail a jako typ zvolte **External**. V části **Audience → Test users** přidejte Google účty všech členů rodiny, kteří budou zálohovat.
4. **Clients → Create client** → typ **Web application**. Do **Authorized JavaScript origins** vložte `https://VAS-UCET.github.io` (bez cesty a bez lomítka na konci) a klikněte na **Create**.
5. Zkopírujte **Client ID** (končí na `.apps.googleusercontent.com`) a vložte ho do souboru `config.js` místo prázdných uvozovek u `googleClientId`. Soubor uložte na GitHub.
6. V aplikaci otevřete **Já → Google Disk → Připojit Google Disk** a přihlaste se.

Webová aplikace neumí zálohovat úplně na pozadí. Záloha proběhne po lekci, a když vyprší přihlášení (zhruba jednou denně), na okamžik se otevře okno Googlu.

## 5. Úpravy a rozšíření obsahu

Celý kurz je v souboru `course.js` jako čitelný text. Formát popisuje hlavička souboru:

```
#|13|Nová stanice|Hamburk|Londýn
L
w|kolo|das Fahrrad|bike/bicycle
s|Jedu na kole.|Ich fahre Fahrrad.|I am riding a bike./I ride a bike.
```

Vlastní slovíčka (třeba na písemku) přidáte i přímo v aplikaci: **Trasa → Vlastní slovíčka**.

Po úpravě souborů na GitHubu zvyšte v `sw.js` číslo verze (`expres-v1` → `expres-v2`). Telefony si pak při dalším spuštění s internetem stáhnou novou verzi.

## 6. AI (nepovinné)

Aplikace AI nepotřebuje. Pro volnou konverzaci připraví v **Mluvit → Volná konverzace** zadání přesně pro vaši úroveň. To vložíte do libovolného AI chatu (Claude, ChatGPT, Gemini). Když aplikaci otevřete uvnitř Claude, poběží konverzace, vysvětlení chyb, příběhy na míru a tvorba lekcí přímo v aplikaci.

## 7. Soukromí

- Postup, jména a statistiky se ukládají jen v zařízení.
- Data opustí zařízení, jen když sami zálohujete (do souboru, na svůj Google Disk) nebo když pošlete výsledky rodině.
- Aplikace nemá reklamy, sledování ani účty.
