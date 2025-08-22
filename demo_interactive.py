#!/usr/bin/env python3
"""
Demo av det nye interaktive systemet
"""

from tactical_analyzer import TacticalAnalyzer

def demo_all_features():
    """Demonstrerer alle nye funksjoner raskt"""
    
    print("🎯 DEMO: Nye interaktive funksjoner")
    print("=" * 50)
    
    analyzer = TacticalAnalyzer()
    analyzer.analyze_all_players()
    
    print("\n1️⃣ BESTE XI (ren kvalitet):")
    analyzer.find_best_xi()
    
    print("\n2️⃣ ROTERENDE XI (ungdom-prioritert):")
    analyzer.find_rotation_xi()
    
    print("\n3️⃣ SKADE-JUSTERT XI:")
    analyzer.find_best_xi(['Christian Saydee', 'Einar Kvernberg'])
    
    print("\n4️⃣ DEPTH CHART (kort versjon):")
    analyzer.print_depth_chart(['iw_attack_right', 'cf_support', 'af_left'])
    
    print("\n5️⃣ BENCH SELECTION:")
    startelleve = ['Sander Lønning', 'Tobias Norbye', 'Andreas Nyhagen', 
                   'Kjell Arve Åse Lunde', 'Henrik André Støle-Hansen']
    analyzer.print_bench_selection(starting_xi_names=startelleve, bench_size=5)
    
    print("\n✅ DEMO KOMPLETT!")
    print("\nFor interaktiv meny, kjør: python3 tactical_analyzer.py")

if __name__ == "__main__":
    demo_all_features()
