import pandas as pd
from pathlib import Path
from io import StringIO

print("Starter script...")

def wage_pw(wage):
    if not isinstance(wage, str):
        return None
    
    # Fjern Kr-prefiks og p/w suffix
    cleaned = wage.replace("Kr ", "").replace("Kr", "").replace("kr", "")
    cleaned = cleaned.replace(" p/w", "").replace("p/w", "")
    # Fjern mellomrom og skilletegn
    return cleaned.replace(" ", "").replace(".", "").replace(",", "").strip()

def player_value(transfer_value):
    if not isinstance(transfer_value, str):
        return None

    # Fjern Kr-prefiks og mellomrom
    cleaned = transfer_value.replace("Kr ", "").replace("Kr", "").replace("kr", "")
    cleaned = cleaned.replace(" ", "").replace(",", "")
    # Håndter range-verdier - ta kun første verdi før "-"
    if "-" in cleaned:
        cleaned = cleaned.split("-")[0].strip()
    
    # Konverter K og M til faktiske tall
    if cleaned.endswith('M'):
        try:
            return str(int(float(cleaned[:-1]) * 1000000))
        except:
            return cleaned
    elif cleaned.endswith('K'):
        try:
            return str(int(float(cleaned[:-1].replace(".", "")) * 1000))
        except:
            return cleaned
    else:
        return cleaned.replace(".", "").strip()

# Les HTML-fila med riktig encoding
path = "/Users/madsmariusjohnsenoyen/Downloads/Untitled.html"
html_text = Path(path).read_text(encoding="utf-8")

# Parse tabeller fra teksten
tables = pd.read_html(StringIO(html_text))
df = tables[0]

# Normaliser NBSP til vanlig space for alle tekstkolonner
for col in df.select_dtypes(include="object").columns:
    df[col] = df[col].str.replace("\xa0", " ", regex=False)

if 'Wage' in df.columns:
    df['Wage'] = df['Wage'].apply(wage_pw)

if "Transfer Value" in df.columns:
    df["Transfer Value"] = df["Transfer Value"].apply(player_value)

df.to_csv("players.csv", index=False, encoding="utf-8-sig")

print("Ferdig! Lagret til players.csv")
