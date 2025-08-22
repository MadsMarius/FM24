#!/usr/bin/env python3
"""
Demo av ny Squad Management Strategi
Basert på brukerens fantastiske squad management filosofi
"""

from tactical_analyzer import TacticalAnalyzer

def demo_strategi():
    """Demonstrerer de nye funksjonene med din strategi"""
    print("="*80)
    print("🎯 DEMO: SMART SQUAD MANAGEMENT STRATEGI")
    print("Implementert basert på din filosofi om kjernestyrke og rotasjon")
    print("="*80)
    
    # Initialiser analyzer
    analyzer = TacticalAnalyzer()
    analyzer.analyze_all_players()
    
    print("\n" + "="*60)
    print("🏆 SCENARIO 1: HØYVIKTIG KAMP (Derby/CL)")
    print("="*60)
    print("💎 Strategi: Beste XI med kjernestyrke intakt")
    analyzer.find_best_xi(match_importance="high")
    
    print("\n" + "="*60)
    print("⚽ SCENARIO 2: NORMAL LIGAKAMP")
    print("="*60)
    print("🔄 Strategi: 2 rotasjoner, men bevarer kjernestyrke")
    analyzer.find_best_xi(match_importance="medium")
    
    print("\n" + "="*60)
    print("🔄 SCENARIO 3: CUP MOT SVAKT LAG")
    print("="*60)
    print("👶 Strategi: Maksimal rotasjon + ungdomssatsing")
    analyzer.find_best_xi(match_importance="low")
    
    print("\n" + "="*60)
    print("👑 TROPP HIERARKI OVERSIKT")
    print("="*60)
    print("📊 Viser Best/Backup/Talent per posisjon + oppgraderingsråd")
    analyzer.print_squad_hierarchy()
    
    print("\n" + "="*60)
    print("🚑 SKADESCENARIO DEMO")
    print("="*60)
    print("📋 Simulerer at 3 nøkkelspillere er skadet...")
    
    # Simuler skader på nøkkelspillere (tar først fra listen)
    test_unavailable = ["Christian Saydee", "Adam Ingi Nikulásson", "Bilal Konteh"]
    
    print(f"🚫 Simulerte skader: {', '.join(test_unavailable)}")
    analyzer.find_best_xi(unavailable_players=test_unavailable, match_importance="high")
    analyzer.injury_depth_analysis(test_unavailable)

if __name__ == "__main__":
    demo_strategi()
