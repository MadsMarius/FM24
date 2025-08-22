# 🎯 Bale Taktisk Analyzer

Et avansert analysesystem for Football Manager 24 som scorer og rangerer spillere basert på en Gareth Bale-inspirert 3-4-3/3-5-2 hybrid formasjon.

## 🚀 Hvordan bruke

### ⚡ Kjapp start - Interaktiv meny
```bash
python3 tactical_analyzer.py
```

Dette starter en **interaktiv meny** der du kan velge:

1. **🏆 BESTE XI** - Maksimal kvalitet (ignorerer skader/fatigue)
2. **🔄 ROTERENDE XI** - Cup/treningskamper (prioriterer ungdom)  
3. **🚑 SKADE-JUSTERT XI** - Beste lag uten utilgjengelige spillere
4. **📊 DEPTH CHART** - Komplett tropp-oversikt
5. **🪑 BENCH SELECTION** - Velg innbyttere
6. **🔍 DETALJERT ANALYSE** - Alle roller og spillere

### 🎯 Situasjonsbasert laguttak

**For viktige kamper:** Velg "Beste XI" - du får det sterkeste laget  
**For cup-kamper:** Velg "Roterende XI" - gir unge spillere sjansen  
**Ved skader:** Velg "Skade-justert XI" - håndterer utilgjengelige spillere automatisk

### 🆕 Nyheter i versjon 2.0
- **🎮 Interaktiv meny** - Enkel navigasjon mellom alle funksjoner
- **🔄 Roterende XI** - Smart ungdomssatsing for cup-kamper  
- **🚑 Skadehåndtering** - Automatisk justering for utilgjengelige spillere
- **🪑 Bench selection** - Balanserte innbyttere basert på utility-scoring
- **📊 Forbedret depth chart** - Med gap-analyse og sårbarhetsvurdering

### Avansert bruk
```python
from tactical_analyzer import TacticalAnalyzer

# Initialiser analyzer
analyzer = TacticalAnalyzer()
analyzer.analyze_all_players()

# 📊 DEPTH CHART - Hovedfunksjonalitet
analyzer.print_depth_chart()  # Alle roller
analyzer.print_depth_chart(['iw_attack_right', 'cf_support'])  # Kun spesifikke roller

# Få DataFrame for videre analyse
df = analyzer.depth_chart()
print(df[df['Gap_Analysis'].str.contains('🚨')])  # Kun sårbare posisjoner

# Vis beste spillere for en rolle
analyzer.print_role_analysis('iw_attack_right', top_n=10)

# Sammenlign spillere
analyzer.compare_players_for_role('cf_support', ['Christian Saydee', 'Magnus Holte'])

# Finn beste startelleve
analyzer.find_best_xi()

# 🚑 SKADE/KARANTENE HÅNDTERING - Ny funksjonalitet!
# Ekskluder spillere fra startelleve
analyzer.find_best_xi(['Christian Saydee', 'Magnus Holte'])  

# Full analyse av hvordan skader påvirker troppen
analyzer.injury_depth_analysis(['Einar Kvernberg', 'Tobias Norbye'])

# Depth chart uten skadede spillere
analyzer.print_depth_chart(unavailable_players=['Christian Saydee'])

# 🪑 BENCH SELECTION - Ny funksjonalitet!
# Velg balansert benk automatisk
analyzer.print_bench_selection()

# Benk uten startelleve-spillere  
startelleve = ['Einar Kvernberg', 'Christian Saydee', 'Magnus Holte']
analyzer.print_bench_selection(starting_xi_names=startelleve, bench_size=7)
```

## 🔄 Roterende XI - Smart Ungdomssatsing

Det nye roterende XI-systemet er perfekt for cup-kamper og situasjoner hvor du vil gi unge spillere erfaring:

### 🎯 Roterings-logikk
- **Ungdomsprioritet**: Spillere ≤23 år prioriteres hvis de har akseptabel kvalitet (60% av beste)
- **Kvalitetssikring**: Faller aldri under 60% av beste spillers score i rollen
- **Erfaringsbalanse**: Veteraner beholdes på nøkkelposisjoner hvis nødvendig
- **Skade-hensyn**: Tar automatisk hensyn til utilgjengelige spillere

### 💡 Praktiske eksempler

```python
# Standard rotasjon (prioriterer ungdom)
analyzer.find_rotation_xi()

# Rotasjon uten ungdomsprioritet (balansert)
analyzer.find_rotation_xi(prioritize_youth=False)

# Rotasjon med utilgjengelige spillere
analyzer.find_rotation_xi(unavailable_players=['Christian Saydee', 'Einar Kvernberg'])
```

### 📋 Eksempel på output
```
🔄 ROTERENDE STARTELLEVE - CUP/TRENINGSKAMPER
👶 Prioriterer unge talenter (under 23 år)

Posisjon                  Spiller                   Alder Score  Rating  Status         
------------------------------------------------------------------------------------------
Keeper                    Sander Lønning            29    11.84  -       🧓 Veteran      
Sentral Stopper           Sjur Jarle Eik Forgaard   15     8.96  6.70    🌟 Talent       
Høyre Stopper             Eirik Rønnestad           16     7.40  6.80    🌟 Talent       
...

📊 ROTASJONSLAG STATISTIKK:
   Gjennomsnittlig score: 8.78
   Gjennomsnittlig alder: 17.1 år
   Unge spillere (≤23): 10/11
   Erfaring vs Ungdom: Ungdomsfokusert
```

### 🌟 Status-kategorier
- **🌟 Talent** (≤20 år) - Fremtidens stjerner
- **👶 Ung** (21-23 år) - Kommende spillere
- **💪 Erfaren** (24-28 år) - I sin prime
- **🧓 Veteran** (29+ år) - Erfarne ledere

## 🪑 Bench Selection - Smart Innbyttervalg

Systemet kan automatisk velge en balansert benk basert på dine prinsipper:

### 🎯 Logikken bak
- **Dekning per linje**: Minst én defensiv, midtbane, og offensiv spiller
- **Alltid 2. keeper**: Automatisk inkludert
- **Utility-scoring**: Prioriterer spillere som kan dekke flere roller
- **Gap-analyse**: Dekker sårbare posisjoner fra depth chart

### ⚡ Implementert balanse
- **1 keeper** (2. beste)
- **1-2 forsvarere** (CB/FB med høyest utility)
- **2-3 midtbanespillere** (defensiv + offensiv + utility)
- **1-2 angripere** (spiss/kant med fleksibilitet)

### 💡 Praktiske eksempler

```python
# Standard benk (7 spillere)
analyzer.print_bench_selection()

# Ekskluder startelleve fra benk
startelleve = ['Einar Kvernberg', 'Christian Saydee', 'Magnus Holte']
analyzer.print_bench_selection(starting_xi_names=startelleve)

# Tilpass benk-størrelse
analyzer.print_bench_selection(bench_size=5)  # Mindre tropp

# Kombinér med skadeanalyse
analyzer.print_bench_selection(
    starting_xi_names=startelleve, 
    unavailable_players=['Tobias Norbye'],
    bench_size=7
)
```

### 📋 Eksempel på output
```
🪑 BENK SELECTION - BALANSERT TROPP

#  Spiller                   Alder Score  Utility Roller/Posisjoner                   Rating 
----------------------------------------------------------------------------------------------------

🧤 KEEPER:
1  Sander Lønning            29    11.84  1       1 roller: GK                        -      

🛡️ FORSVAR:
2  Kjell Arve Åse Lunde      20    11.30  4       4 roller: D (C), DM                 6.71   
3  Jon-Helge Løining         22    11.27  1       1 roller: D/WB (R)                  6.75   

⚽ MIDTBANE:
4  Lars Remmem               26    11.57  2       2 roller: DM, M (C)                 6.81   
5  Henrik Berget             23    11.52  2       2 roller: M (C)                     6.77   
6  Johannes Nilssen          21     9.90  5       5 roller: AM (C)                    6.57   

🚀 ANGREP:
7  Christian Saydee          30    11.02  2       2 roller: ST (C)                    6.78   

📊 BENK ANALYSE:
   Gjennomsnittlig score: 11.20
   Total utility coverage: 17 roller
   Balanse: 1 keeper, 2 forsvar, 3 midtbane, 1 angrep
```

### 🎯 Utility-scoring forklart
- **Hver rolle spilleren kan dekke = +1 utility point**
- **Bonus for fleksibilitet = +0.5 poeng per ekstra rolle**
- **Johannes Nilssen (5 roller)** er mer verdifull enn en ren spesialist
- **Prioriterer spillere som dekker sårbare gap** fra depth chart

## 🚑 Skade & Karantene Håndtering

Systemet kan håndtere skader og karantener ved å ekskludere spillere fra analyser:

### 🎯 Hovedfunksjoner
- **Alternativ startelleve** - Finn beste lag uten skadede spillere
- **Skadeanalyse** - Se hvordan skader påvirker hver rolle
- **Depth chart med eksklusjoner** - Oversikt over tilgjengelige spillere

### 💡 Praktiske eksempler

```python
# Scenario: Christian Saydee og Magnus Holte er skadet
unavailable = ['Christian Saydee', 'Magnus Holte']

# 1. Finn alternativ startelleve
analyzer.find_best_xi(unavailable)

# 2. Se full påvirkning av skadene
analyzer.injury_depth_analysis(unavailable)

# 3. Depth chart kun med tilgjengelige spillere  
analyzer.print_depth_chart(unavailable_players=unavailable)
```

### 📋 Eksempel på output
```
🚑 SKADE/KARANTENE ANALYSE
🚫 Utilgjengelige: Christian Saydee, Magnus Holte

📊 PÅVIRKNING PER ROLLE:
   ⚠️ Complete Forward (Support): 1 utilgjengelig(e), 2 igjen
      Beste tilgjengelige:
        1. Hans-Jacob Bigseth (score: 10.46)
        2. Johannes Nilssen (score: 10.3)
   ⚠️ Advanced Forward - Venstre: 1 utilgjengelig(e), 2 igjen
      Beste tilgjengelige:
        1. Håvard Strand (score: 10.78)
        2. Andreas Berg (score: 9.45)
```

## 📊 Depth Chart - Tropp Oversikt

Depth Chart er kjernefunksjonaliteten som gir deg komplett oversikt over troppen:

### 🎯 Hva viser den?
- **Beste valg** - Høyest scorende spiller for hver rolle
- **2. valg** - Reserve/backup spilleren  
- **3. valg** - Tredje alternativ (hvis tilgjengelig)
- **Gap-analyse** - Hvor sårbar posisjonen er

### 🚨 Gap-analyse forklart
- **🚨 Sårbar (>20p gap)** - Stor kvalitetsforskjell, kritisk å oppgradere
- **⚠️ Risiko (>10p gap)** - Merkbar kvalitetsforskjell
- **✅ God dekning (<10p gap)** - Jevn konkurranse, god backup
- **🔴 Kun 1 spiller** - Ingen reserve, høy risiko ved skade

### 💡 Hvordan bruke resultatene
1. **Prioriter sårbare posisjoner** - Roller med 🚨 eller 🔴 status
2. **Vurder lån/salg** - Roller med god dekning kan tåle å miste spillere
3. **Planlegg treninger** - Fokuser på å utvikle 2./3. valg i sårbare roller
4. **Transfer planning** - Identifiser hvor du trenger forsterkning

### 📋 Eksempel på output
```
Rolle                          Beste                Score  2. valg              Score  3. valg              Score  Analyse                  
Inverted Winger (Attack) - H   Gareth Bale          92     Tobias Norbye        74     –                    –      ⚠️  Risiko (18.0p gap)
Complete Forward (Support)     Christian Saydee     88     Magnus Holte         65     Young Striker        55     🚨 Sårbar (23.0p gap)
Advanced Forward - Venstre     Striker Prospect     76     Academy Player       60     –                    –      ✅ God dekning (16.0p gap)
```

## 🎭 Roller i systemet

### 🎯 Bale-rollen: Inverted Winger (Attack) - Høyre
**Primære stats (70%):** Dribbling, Acceleration, Pace, Technique, Flair, Finishing, Long Shots
**Sekundære stats (30%):** Off the Ball, Composure, Vision

Den sentrale rollen i systemet - en høyre wingback som skjærer innover og skyter.

### ⚽ Complete Forward (Support) - False Nine
**Primære stats (70%):** First Touch, Passing, Vision, Decisions, Off the Ball
**Sekundære stats (30%):** Finishing, Strength, Technique

Binder sammen spillet og kobler med Bale.

### 🚀 Advanced Forward - Venstre
**Primære stats (70%):** Acceleration, Pace, Off the Ball, Finishing, Composure
**Sekundære stats (30%):** Heading, Technique, First Touch

Løper i bakrom og avslutter angrep.

### 🏃‍♂️ Wing-back (Support) - Høyre
**Primære stats (70%):** Crossing, Work Rate, Stamina, Off the Ball
**Sekundære stats (30%):** Dribbling, Acceleration, Pace

Serverer Bale og AF med innlegg.

### 🌪️ Wing-back (Attack) - Venstre
**Primære stats (70%):** Crossing, Acceleration, Pace, Work Rate, Off the Ball
**Sekundære stats (30%):** Dribbling, Stamina

Aggressiv wingback som skaper overfall.

### 🧱 Central Midfielder (Defend)
**Primære stats (70%):** Positioning, Teamwork, Work Rate, Decisions, Tackling, Marking
**Sekundære stats (30%):** Passing, Stamina, Strength

Defensiv midtbaneanker.

### 🧱 Central Midfielder (Support)
**Primære stats (70%):** Passing, Vision, Decisions, Work Rate, Stamina, Off the Ball, First Touch
**Sekundære stats (30%):** Tackling, Technique, Marking

Box-to-box rolle.

### 🛡️ Ball-Playing Defender - Side
**Primære stats (70%):** Passing, Composure, Vision, Positioning, Marking, Tackling
**Sekundære stats (30%):** First Touch, Technique, Decisions

Sidestoppere som starter oppbyggingen.

### 🛡️ Central Defender
**Primære stats (70%):** Positioning, Anticipation, Jumping Reach, Heading, Tackling
**Sekundære stats (30%):** Marking, Strength, Bravery, Concentration

Sentral stopper - ren forsvarer.

### 🧤 Sweeper Keeper (Support)
**Primære stats (70%):** Passing, Kicking, First Touch, Decisions, Positioning, Reflexes
**Sekundære stats (30%):** Throwing Out, Handling, One on Ones, Command of Area

Moderne keeper som deltar i oppbyggingen.

## 📊 Scoring-system

- **Primære stats:** 70% vekt - de viktigste egenskapene for rollen
- **Sekundære stats:** 30% vekt - støttende egenskaper
- **Posisjonsfilter:** Kun spillere som kan spille posisjonen vurderes
- **Minimumsscore:** 5.0 - spillere under dette vises ikke

## 📁 Filer

- `players.csv` - Spillerdata eksportert fra FM24
- `import_players.py` - Script for å importere og rense data
- `role_config.py` - Rollekonfigurasjoner og scoring-logikk
- `tactical_analyzer.py` - Hovedanalysemotor
- `bale_analyzer.py` - Interaktiv brukergrensesnitt
- `clean_players.py` - Enkel datarensing

## 🔧 Tilpasning

Du kan enkelt tilpasse systemet ved å endre `role_config.py`:

1. **Endre vekting:** Juster `primary_weight` og `secondary_weight` i `calculate_role_score()`
2. **Legge til nye roller:** Utvid `ROLE_CONFIGS` med nye rollekonfigurasjoner
3. **Endre stats:** Modifiser `primary_stats` og `secondary_stats` for eksisterende roller
4. **Posisjonsfiltre:** Oppdater `POSITION_FILTERS` for å endre hvilke posisjoner som kan spille hvilke roller

## 🎯 Beste spillere i systemet

Basert på din Sandnes Ulf-tropp:

- **🎯 Bale-rolle:** Einar Kvernberg (18) - 10.3 score
- **⚽ False Nine:** Christian Saydee (30) - 11.02 score  
- **🚀 AF Venstre:** Magnus Holte (26) - 13.12 score
- **🧱 Midtbane:** Adam Ingi Nikulásson (23) - 12.2 score
- **🛡️ Stopper:** Tobias Norbye (27) - 13.14 score

Systemet gir deg en gjennomsnittlig lagkvalitet på **11.19** - meget solid for nivået!
