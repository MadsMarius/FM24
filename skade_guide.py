#!/usr/bin/env python3
"""
🚑 ENKEL GUIDE: Hvordan bruke skade/karantene funksjonaliteten

Kopier og lim inn denne koden i en Python-konsoll eller lagre som egen fil.
"""

from tactical_analyzer import TacticalAnalyzer

def skade_eksempel():
    """Praktisk eksempel på hvordan håndtere skader/karantener"""
    
    # 1. Initialiser analyzer
    print("🔄 Laster spillerdata...")
    analyzer = TacticalAnalyzer()
    analyzer.analyze_all_players()
    
    # 2. Definer utilgjengelige spillere
    # ENDRE DISSE NAVNENE til dine egne skadede/karantene spillere:
    utilgjengelige_spillere = [
        'Christian Saydee',    # Eksempel: Skadet
        'Einar Kvernberg'      # Eksempel: Karantene
    ]
    
    print(f"\n🚫 Utilgjengelige spillere: {utilgjengelige_spillere}")
    print("=" * 60)
    
    # 3. METODE 1: Få direkte startelleve-forslag
    print("\n🏆 METODE 1: Få alternativ startelleve")
    analyzer.find_best_xi(utilgjengelige_spillere)
    
    # 4. METODE 2: Full analyse av påvirkning
    print("\n🚑 METODE 2: Se full påvirkning av skadene")
    analyzer.injury_depth_analysis(utilgjengelige_spillere)
    
    # 5. METODE 3: Depth chart uten utilgjengelige
    print("\n📊 METODE 3: Depth chart kun tilgjengelige spillere")
    analyzer.print_depth_chart(unavailable_players=utilgjengelige_spillere)

def quick_start():
    """Rask start - bare endre spillernavn og kjør"""
    
    # ENDRE DISSE:
    skadede = ['Ditt Spillernavn 1', 'Ditt Spillernavn 2']
    
    analyzer = TacticalAnalyzer()
    analyzer.analyze_all_players()
    
    # Få raskt svar:
    print("🏆 ALTERNATIV STARTELLEVE:")
    analyzer.find_best_xi(skadede)

if __name__ == "__main__":
    print("🎯 SKADE/KARANTENE EKSEMPEL")
    print("=" * 50)
    
    # Kjør full eksempel
    skade_eksempel()
    
    print("\n" + "=" * 50)
    print("💡 TIPS FOR BRUK:")
    print("1. Endre spillernavn i 'utilgjengelige_spillere' lista")
    print("2. Kjør 'python3 skade_guide.py' for å teste")
    print("3. Bruk injury_depth_analysis() for detaljert analyse")
    print("4. Bruk find_best_xi() for rask startelleve")
