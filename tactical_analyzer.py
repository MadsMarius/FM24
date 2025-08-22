"""
Taktisk Spilleranalyse for Bale 3-4-3/3-5-2 System
Analyserer og rangerer spillere basert på roller og egenskaper
"""

import pandas as pd
from role_config import ROLE_CONFIGS, POSITION_FILTERS, calculate_role_score, player_can_play_role
import numpy as np

class TacticalAnalyzer:
    def __init__(self, csv_file="players.csv"):
        """Initialiserer med spillerdata"""
        self.df = pd.read_csv(csv_file, encoding="utf-8-sig")
        self.role_scores = {}
        
        print(f"📊 Lastet {len(self.df)} spillere fra {csv_file}")
        
    def analyze_all_players(self):
        """Analyserer alle spillere for alle roller"""
        print("🔍 Analyserer spillere for alle roller...")
        
        for role_key, role_config in ROLE_CONFIGS.items():
            print(f"  Analyserer {role_config['name']}...")
            role_results = []
            
            for idx, player in self.df.iterrows():
                # Sjekk om spilleren kan spille rollen
                if not player_can_play_role(player, role_key):
                    continue
                
                # Beregn score
                score = calculate_role_score(player, role_key)
                
                # Skip spillere med veldig lav score (under 5.0)
                if score < 5.0:
                    continue
                
                player_info = {
                    'name': player['Name'],
                    'age': player['Age'],
                    'position': player['Position'],
                    'value': player['Transfer Value'],
                    'wage': player['Wage'],
                    'rating': player['Av Rat'],
                    'role_score': score,
                    'nationality': player['Nat']
                }
                
                role_results.append(player_info)
            
            # Sorter etter score (høyest først)
            role_results.sort(key=lambda x: x['role_score'], reverse=True)
            self.role_scores[role_key] = role_results
            
        print("✅ Analyse fullført!")
    
    def print_role_analysis(self, role_key, top_n=10):
        """Skriver ut analyse for en spesifikk rolle"""
        if role_key not in self.role_scores:
            print(f"❌ Rolle {role_key} ikke funnet")
            return
        
        role_config = ROLE_CONFIGS[role_key]
        players = self.role_scores[role_key]
        
        print(f"\n{'='*80}")
        print(f"🎯 {role_config['name'].upper()}")
        print(f"📝 {role_config['description']}")
        print(f"{'='*80}")
        
        print(f"\n📊 PRIMÆRE STATS (70%):")
        print(f"   {', '.join(role_config['primary_stats'])}")
        print(f"\n🔧 SEKUNDÆRE STATS (30%):")
        print(f"   {', '.join(role_config['secondary_stats'])}")
        
        print(f"\n🏆 TOP {min(top_n, len(players))} SPILLERE:")
        print(f"{'Rang':<4} {'Navn':<25} {'Alder':<5} {'Posisjon':<15} {'Score':<6} {'Rating':<7} {'Verdi':<12} {'Nasjon':<5}")
        print("-" * 80)
        
        for i, player in enumerate(players[:top_n], 1):
            name = player['name'][:23] if len(player['name']) > 23 else player['name']
            position = str(player['position'])[:13] if len(str(player['position'])) > 13 else str(player['position'])
            value = self._format_value(player['value'])
            rating = str(player['rating']) if player['rating'] else 'N/A'
            
            print(f"{i:<4} {name:<25} {player['age']:<5} {position:<15} {player['role_score']:<6} {rating:<7} {value:<12} {player['nationality']:<5}")
    
    def print_all_roles(self, top_n=5):
        """Skriver ut analyse for alle roller"""
        for role_key in ROLE_CONFIGS.keys():
            self.print_role_analysis(role_key, top_n)
    
    def find_best_xi(self, unavailable_players=None, match_importance="high"):
        """
        Finner beste startelleve basert på formasjonen og kampviktighet
        
        Args:
            unavailable_players: Liste med spillernavn som er utilgjengelige (skade/karantene)
            match_importance: "high" (derby/CL), "medium" (vanlig liga), "low" (cup mot svake lag)
        """
        if unavailable_players is None:
            unavailable_players = []
        
        # Konverter til lowercase for case-insensitive matching
        unavailable_lower = [name.lower() for name in unavailable_players]
        
        # Match importance emojis and descriptions
        importance_config = {
            "high": {"emoji": "🏆", "desc": "HØYVIKTIG KAMP (derby/CL/topplag)", "rotation": False},
            "medium": {"emoji": "⚽", "desc": "NORMAL LIGAKAMP", "rotation": True, "rotation_count": 2},
            "low": {"emoji": "🔄", "desc": "CUP/TRENINGSKAMP", "rotation": True, "rotation_count": 5}
        }
        
        config = importance_config.get(match_importance, importance_config["high"])
        
        print("\n" + "="*80)
        print(f"{config['emoji']} BESTE STARTELLEVE - BALE 3-4-3/3-5-2 SYSTEM")
        print(f"📊 KAMPVIKTIGHET: {config['desc']}")
        if unavailable_players:
            print(f"🚫 Ekskludert (skade/karantene): {', '.join(unavailable_players)}")
        if config.get('rotation'):
            print(f"🔄 Roterer {config.get('rotation_count', 2)} spillere for belastningshåndtering")
        print("="*80)
        
        best_xi = {}
        used_players = set()
        
        # Definer kjernestyrke (ALDRI roter disse i viktige kamper)
        core_stability_roles = {
            'sk_support': 'Keeper (stabilitet)',
            'cd_central': 'Sentral Stopper (leder/erfaring)', 
            'cm_support': 'Midtbanestyrende (rytme)',
            'cf_support': 'Målscorer/avgjører'
        }
        
        # Definer roller i rekkefølge av viktighet
        formation_roles = [
            ('sk_support', 'Keeper'),
            ('cd_central', 'Sentral Stopper'),
            ('bpd_side', 'Høyre Stopper'),
            ('bpd_side', 'Venstre Stopper'),
            ('wb_attack_left', 'Venstre Wingback'),
            ('wb_support_right', 'Høyre Wingback'),
            ('cm_defend', 'Defensiv Midtbane'),
            ('cm_support', 'Støttende Midtbane'),
            ('iw_attack_right', '🎯 BALE - Inverted Winger'),
            ('cf_support', 'False Nine'),
            ('af_left', 'Venstre Forward')
        ]
        
        # Definer hvilke roller som kan roteres basert på viktighet
        rotatable_roles = []
        if config.get('rotation'):
            # Roller sortert etter hvor trygt det er å rotere dem
            rotation_priority = [
                ('bpd_side', 'Sidestoppere'),
                ('wb_attack_left', 'Venstre Wingback'),
                ('wb_support_right', 'Høyre Wingback'),
                ('cm_defend', 'Defensiv Midtbane'),
                ('af_left', 'Venstre Forward'),
                ('iw_attack_right', 'Bale-rolle') # Kun i lavviktige kamper
            ]
            
            max_rotations = config.get('rotation_count', 2)
            # For medium viktighet: ikke roter Bale eller false nine
            if match_importance == "medium":
                rotatable_roles = [role for role, _ in rotation_priority[:4]][:max_rotations]
            # For low viktighet: kan rotere alle unntatt keeper og sentral stopper
            else:
                rotatable_roles = [role for role, _ in rotation_priority][:max_rotations]
        
        # Rotasjonsteller for debugging
        rotations_made = 0
        
        for role_key, position_name in formation_roles:
            if role_key not in self.role_scores:
                continue
            
            # Sjekk om denne rollen skal roteres
            should_rotate = (role_key in rotatable_roles and 
                           rotations_made < len(rotatable_roles))
            
            available_players = []
            for player in self.role_scores[role_key]:
                player_name_lower = player['name'].lower()
                # Sjekk om spilleren er tilgjengelig
                if (player['name'] not in used_players and 
                    player_name_lower not in unavailable_lower):
                    available_players.append(player)
            
            if not available_players:
                continue
                
            # Velg spiller basert på rotasjonsstrategi
            if should_rotate:
                # For rotasjon: velg 2. eller 3. beste spiller (hvis tilgjengelig)
                rotation_choice = min(1 + rotations_made, len(available_players) - 1)
                chosen_player = available_players[rotation_choice] if rotation_choice < len(available_players) else available_players[0]
                rotations_made += 1
                
                # Marker som rotert for output
                position_display = f"{position_name} 🔄"
            else:
                # Velg beste spiller som vanlig
                chosen_player = available_players[0]
                
                # Marker kjernestyrke
                if role_key in core_stability_roles:
                    position_display = f"{position_name} 💎"
                else:
                    position_display = position_name
            
            best_xi[position_display] = chosen_player
            used_players.add(chosen_player['name'])
        
        # Skriv ut startelleve
        print(f"\n{'Posisjon':<25} {'Spiller':<25} {'Alder':<5} {'Score':<6} {'Rating':<7} {'Verdi':<12}")
        print("-" * 85)
        
        total_score = 0
        player_count = 0
        
        for position, player in best_xi.items():
            name = player['name'][:23] if len(player['name']) > 23 else player['name']
            value = self._format_value(player['value'])
            rating = str(player['rating']) if player['rating'] else 'N/A'
            
            print(f"{position:<25} {name:<25} {player['age']:<5} {player['role_score']:<6} {rating:<7} {value:<12}")
            total_score += player['role_score']
            player_count += 1
        
        if player_count > 0:
            avg_score = total_score / player_count
            print(f"\n📊 LAGSTATISTIKK:")
            print(f"   Gjennomsnittlig rollescores: {avg_score:.2f}")
            print(f"   Antall spillere: {player_count}")
            if config.get('rotation'):
                print(f"   Rotasjoner utført: {rotations_made}/{config.get('rotation_count', 2)}")
            
        # Forklaring av symboler
        print(f"\n📋 FORKLARING:")
        print(f"   💎 = Kjernestyrke (aldri roter)")
        print(f"   🔄 = Rotert spiller (2./3. valg)")
        print(f"   🎯 = Bale-rolle")
        
        # Vis kjernestyrke-filosofi
        if match_importance != "low":
            stable_core = [role for role in core_stability_roles.keys() if role not in rotatable_roles]
            if stable_core:
                print(f"\n💎 STABIL KJERNE BEHOLDT:")
                for role_key in stable_core:
                    if role_key in core_stability_roles:
                        print(f"   - {core_stability_roles[role_key]}")
        
        # Vis påvirkning av utilgjengelige spillere
        if unavailable_players:
            self._show_unavailable_impact(unavailable_players)
    
    def compare_players_for_role(self, role_key, player_names):
        """Sammenligner spesifikke spillere for en rolle"""
        if role_key not in self.role_scores:
            print(f"❌ Rolle {role_key} ikke funnet")
            return
        
        role_config = ROLE_CONFIGS[role_key]
        print(f"\n{'='*60}")
        print(f"🆚 SPILLERSAMMENLIGNING - {role_config['name']}")
        print(f"{'='*60}")
        
        found_players = []
        for player in self.role_scores[role_key]:
            if any(name.lower() in player['name'].lower() for name in player_names):
                found_players.append(player)
        
        if not found_players:
            print("❌ Ingen av de oppgitte spillerne funnet for denne rollen")
            return
        
        # Sorter etter score
        found_players.sort(key=lambda x: x['role_score'], reverse=True)
        
        print(f"\n{'Spiller':<25} {'Score':<6} {'Alder':<5} {'Posisjon':<15} {'Rating':<7}")
        print("-" * 63)
        
        for player in found_players:
            name = player['name'][:23] if len(player['name']) > 23 else player['name']
            position = str(player['position'])[:13] if len(str(player['position'])) > 13 else str(player['position'])
            rating = str(player['rating']) if player['rating'] else 'N/A'
            
            print(f"{name:<25} {player['role_score']:<6} {player['age']:<5} {position:<15} {rating:<7}")
    
    def _show_unavailable_impact(self, unavailable_players):
        """Viser påvirkningen av utilgjengelige spillere på lagoppstillingen"""
        print(f"\n⚠️  PÅVIRKNING AV UTILGJENGELIGE SPILLERE:")
        
        unavailable_lower = [name.lower() for name in unavailable_players]
        
        for role_key, role_config in ROLE_CONFIGS.items():
            if role_key not in self.role_scores:
                continue
                
            affected_players = []
            for player in self.role_scores[role_key][:3]:  # Sjekk top 3
                if player['name'].lower() in unavailable_lower:
                    affected_players.append(player)
            
            if affected_players:
                print(f"   {role_config['name']}:")
                for player in affected_players:
                    # Finn ranking
                    rank = next((i+1 for i, p in enumerate(self.role_scores[role_key]) 
                               if p['name'] == player['name']), '?')
                    print(f"     - {player['name']} (#{rank}, score: {player['role_score']}) 🚫")
        
        print(f"\n💡 TIP: Bruk analyzer.depth_chart() for å se alternative spillere")
    
    def injury_depth_analysis(self, unavailable_players):
        """
        Spesialanalyse som viser hvordan troppen påvirkes av skader/karantener
        """
        if not unavailable_players:
            print("ℹ️  Ingen spillere oppgitt som utilgjengelige")
            return
            
        unavailable_lower = [name.lower() for name in unavailable_players]
        
        print("\n" + "="*100)
        print("🚑 SKADE/KARANTENE ANALYSE")
        print(f"🚫 Utilgjengelige: {', '.join(unavailable_players)}")
        print("="*100)
        
        # Vis påvirkning per rolle
        print(f"\n📊 PÅVIRKNING PER ROLLE:")
        
        for role_key, role_config in ROLE_CONFIGS.items():
            if role_key not in self.role_scores:
                continue
                
            players = self.role_scores[role_key]
            available_players = [p for p in players if p['name'].lower() not in unavailable_lower]
            unavailable_count = len(players) - len(available_players)
            
            if unavailable_count > 0:
                status_emoji = "🔴" if len(available_players) == 0 else "⚠️" if len(available_players) == 1 else "✅"
                print(f"   {status_emoji} {role_config['name']}: {unavailable_count} utilgjengelig(e), {len(available_players)} igjen")
                
                # Vis de 3 beste tilgjengelige
                if available_players:
                    print(f"      Beste tilgjengelige:")
                    for i, player in enumerate(available_players[:3], 1):
                        print(f"        {i}. {player['name']} (score: {player['role_score']})")
                else:
                    print(f"      ❌ INGEN SPILLERE TILGJENGELIG!")
            else:
                print(f"   ✅ {role_config['name']}: Ingen påvirkning")
        
        # Foreslå alternativ startelleve
        print(f"\n🏆 ALTERNATIV STARTELLEVE (uten utilgjengelige):")
        self.find_best_xi(unavailable_players)
    
    def calculate_utility_score(self, player):
        """
        Beregner utility-score basert på hvor mange roller spilleren kan dekke
        """
        player_position = str(player['position']).strip()
        utility_score = 0
        roles_covered = []
        
        # Tell hvor mange roller spilleren kan dekke
        for role_key, allowed_positions in POSITION_FILTERS.items():
            if any(pos in player_position for pos in allowed_positions):
                utility_score += 1
                roles_covered.append(role_key)
        
        return utility_score, roles_covered
    
    def select_bench(self, starting_xi_names=None, unavailable_players=None, bench_size=7):
        """
        Velger en balansert benk basert på depth chart og utility-scoring
        
        Args:
            starting_xi_names: Liste med spillernavn som allerede er i startelleve
            unavailable_players: Liste med utilgjengelige spillere
            bench_size: Antall spillere på benken (standard: 7)
        
        Returns:
            Dict med benk-sammensetning og analyse
        """
        if not hasattr(self, 'role_scores') or not self.role_scores:
            print("⚠️  Må kjøre analyze_all_players() først!")
            return None
        
        if unavailable_players is None:
            unavailable_players = []
        if starting_xi_names is None:
            starting_xi_names = []
            
        unavailable_lower = [name.lower() for name in unavailable_players]
        starting_xi_lower = [name.lower() for name in starting_xi_names]
        
        # Kategoriser roller etter linje
        defensive_roles = ['sk_support', 'cd_central', 'bpd_side', 'wb_support_right', 'wb_attack_left']
        midfield_roles = ['cm_defend', 'cm_support'] 
        attacking_roles = ['iw_attack_right', 'cf_support', 'af_left']
        
        bench_candidates = []
        
        # Samle alle tilgjengelige spillere med utility-score (unike spillere)
        seen_players = set()
        for role_key, players in self.role_scores.items():
            for player in players:
                player_name_lower = player['name'].lower()
                
                # Skip utilgjengelige, startelleve-spillere og duplikater
                if (player_name_lower in unavailable_lower or 
                    player_name_lower in starting_xi_lower or
                    player_name_lower in seen_players):
                    continue
                
                seen_players.add(player_name_lower)
                
                # Beregn utility score
                utility_score, roles_covered = self.calculate_utility_score(player)
                
                # Kategoriser spilleren basert på alle roller de kan dekke
                # Keepere får egen kategori først
                if 'sk_support' in roles_covered:
                    category = 'keeper'
                else:
                    categories = []
                    if any(role in defensive_roles for role in roles_covered):
                        categories.append('defensive')
                    if any(role in midfield_roles for role in roles_covered):
                        categories.append('midfield')
                    if any(role in attacking_roles for role in roles_covered):
                        categories.append('attacking')
                    
                    # Velg primær kategori (defensive > midfield > attacking > other)
                    if 'defensive' in categories:
                        category = 'defensive'
                    elif 'midfield' in categories:
                        category = 'midfield'
                    elif 'attacking' in categories:
                        category = 'attacking'
                    else:
                        category = 'other'
                
                bench_candidate = {
                    'name': player['name'],
                    'age': player['age'],
                    'primary_role': role_key,
                    'role_score': player['role_score'],
                    'utility_score': utility_score,
                    'roles_covered': roles_covered,
                    'category': category,
                    'position': player['position'],
                    'rating': player['rating'],
                    'value': player['value']
                }
                
                bench_candidates.append(bench_candidate)
        
        # Sorter kandidater etter kombinert score (rolle-score + utility bonus)
        for candidate in bench_candidates:
            # Gi bonus for utility (hver ekstra rolle = +0.5 poeng)
            utility_bonus = (candidate['utility_score'] - 1) * 0.5
            candidate['combined_score'] = candidate['role_score'] + utility_bonus
        
        # Velg balansert benk
        selected_bench = []
        
        # 1. Alltid 2. keeper
        keepers = [c for c in bench_candidates if 'sk_support' in c['roles_covered']]
        if keepers:
            best_keeper = max(keepers, key=lambda x: x['role_score'])
            selected_bench.append(best_keeper)
            bench_candidates = [c for c in bench_candidates if c['name'] != best_keeper['name']]
        
        # 2. Defensive spillere (1-2 stk) - ekskluder keepere
        defensive_candidates = [c for c in bench_candidates 
                              if c['category'] == 'defensive' and 'sk_support' not in c['roles_covered']]
        defensive_candidates.sort(key=lambda x: x['combined_score'], reverse=True)
        selected_bench.extend(defensive_candidates[:2])
        bench_candidates = [c for c in bench_candidates if c not in defensive_candidates[:2]]
        
        # 3. Midtbane spillere (2-3 stk) 
        midfield_candidates = [c for c in bench_candidates if c['category'] == 'midfield']
        midfield_candidates.sort(key=lambda x: x['combined_score'], reverse=True)
        selected_bench.extend(midfield_candidates[:3])
        bench_candidates = [c for c in bench_candidates if c not in midfield_candidates[:3]]
        
        # 4. Offensive spillere (2 stk)
        attacking_candidates = [c for c in bench_candidates if c['category'] == 'attacking']
        attacking_candidates.sort(key=lambda x: x['combined_score'], reverse=True)
        selected_bench.extend(attacking_candidates[:2])
        bench_candidates = [c for c in bench_candidates if c not in attacking_candidates[:2]]
        
        # Fyll opp til ønsket størrelse med beste remaining candidates
        remaining_slots = bench_size - len(selected_bench)
        if remaining_slots > 0:
            remaining_candidates = [c for c in bench_candidates if c not in selected_bench]
            remaining_candidates.sort(key=lambda x: x['combined_score'], reverse=True)
            selected_bench.extend(remaining_candidates[:remaining_slots])
        
        return selected_bench[:bench_size]
    
    def print_bench_selection(self, starting_xi_names=None, unavailable_players=None, bench_size=7):
        """Skriver ut benk-analyse på en pen måte"""
        bench = self.select_bench(starting_xi_names, unavailable_players, bench_size)
        
        if not bench:
            print("❌ Kunne ikke velge benk")
            return
        
        print("\n" + "="*100)
        print("🪑 BENK SELECTION - BALANSERT TROPP")
        if unavailable_players:
            print(f"🚫 Ekskludert: {', '.join(unavailable_players)}")
        if starting_xi_names:
            print(f"⭐ Startelleve ekskludert: {len(starting_xi_names)} spillere")
        print("="*100)
        
        # Kategoriser benken
        categories = {
            'Keeper': [p for p in bench if p['category'] == 'keeper'],
            'Forsvar': [p for p in bench if p['category'] == 'defensive'],
            'Midtbane': [p for p in bench if p['category'] == 'midfield'], 
            'Angrep': [p for p in bench if p['category'] == 'attacking'],
            'Utility': [p for p in bench if p['category'] == 'other']
        }
        
        print(f"\n{'#':<2} {'Spiller':<25} {'Alder':<5} {'Score':<6} {'Utility':<7} {'Roller/Posisjoner':<35} {'Rating':<7}")
        print("-" * 100)
        
        bench_number = 1
        for category, players in categories.items():
            if not players:
                continue
                
            # Kategori header
            if category != 'Utility' or players:
                category_emoji = {'Keeper': '🧤', 'Forsvar': '🛡️', 'Midtbane': '⚽', 'Angrep': '🚀', 'Utility': '🔧'}
                print(f"\n{category_emoji.get(category, '📋')} {category.upper()}:")
                
            for player in players:
                name = player['name'][:23] if len(player['name']) > 23 else player['name']
                roles_text = f"{len(player['roles_covered'])} roller: {player['position']}"
                rating = str(player['rating']) if player['rating'] else 'N/A'
                
                print(f"{bench_number:<2} {name:<25} {player['age']:<5} {player['role_score']:<6} "
                      f"{player['utility_score']:<7} {roles_text:<35} {rating:<7}")
                bench_number += 1
        
        # Analyse
        print(f"\n📊 BENK ANALYSE:")
        total_utility = sum(p['utility_score'] for p in bench)
        avg_score = sum(p['role_score'] for p in bench) / len(bench)
        
        print(f"   Gjennomsnittlig score: {avg_score:.2f}")
        print(f"   Total utility coverage: {total_utility} roller")
        print(f"   Balanse: {len(categories['Keeper'])} keeper, {len(categories['Forsvar'])} forsvar, "
              f"{len(categories['Midtbane'])} midtbane, {len(categories['Angrep'])} angrep")
        
        # Gap coverage analyse
        vulnerable_roles = []
        depth_df = self.depth_chart()
        if depth_df is not None:
            vulnerable = depth_df[depth_df['Gap_Analysis'].str.contains('🚨|🔴', na=False)]
            if not vulnerable.empty:
                print(f"\n⚠️  DEKNING AV SÅRBARE POSISJONER:")
                for _, row in vulnerable.iterrows():
                    role_name = row['Role']
                    covering_bench = [p for p in bench if role_name.lower() in str(p['roles_covered']).lower()]
                    if covering_bench:
                        print(f"   ✅ {role_name}: Dekket av {len(covering_bench)} på benken")
                    else:
                        print(f"   ❌ {role_name}: INGEN DEKNING på benken!")
    
    def depth_chart(self, roles_to_analyze=None, unavailable_players=None):
        """
        Lager en depth chart som viser beste, 2. beste, og 3. beste spiller per rolle
        
        Args:
            roles_to_analyze: Liste av roller å analysere. Hvis None, bruker alle roller.
            unavailable_players: Liste med spillernavn som skal ekskluderes (skade/karantene)
        
        Returns:
            DataFrame med depth chart
        """
        if not hasattr(self, 'role_scores') or not self.role_scores:
            print("⚠️  Må kjøre analyze_all_players() først!")
            return None
        
        # Bruk alle roller hvis ikke spesifisert
        if roles_to_analyze is None:
            roles_to_analyze = list(ROLE_CONFIGS.keys())
        
        # Håndter utilgjengelige spillere
        if unavailable_players is None:
            unavailable_players = []
        unavailable_lower = [name.lower() for name in unavailable_players]
        
        depth_data = []
        
        for role_key in roles_to_analyze:
            if role_key not in self.role_scores:
                continue
                
            role_config = ROLE_CONFIGS[role_key]
            all_players = self.role_scores[role_key]
            
            # Filtrer ut utilgjengelige spillere
            players = [p for p in all_players if p['name'].lower() not in unavailable_lower]
            
            # Bare inkluder roller som har minst én tilgjengelig spiller
            if not players:
                continue
                
            row = {
                'Role': role_config['name'],
                'Best_Choice': '',
                'Best_Score': '',
                '2nd_Choice': '',
                '2nd_Score': '',
                '3rd_Choice': '',
                '3rd_Score': '',
                'Gap_Analysis': ''
            }
            
            # Fyll inn spillere (opptil 3)
            for i, player in enumerate(players[:3]):
                if i == 0:  # Beste spiller
                    row['Best_Choice'] = player['name']
                    row['Best_Score'] = player['role_score']
                elif i == 1:  # 2. beste
                    row['2nd_Choice'] = player['name']
                    row['2nd_Score'] = player['role_score']
                elif i == 2:  # 3. beste
                    row['3rd_Choice'] = player['name']
                    row['3rd_Score'] = player['role_score']
            
            # Gap-analyse
            if len(players) >= 2:
                gap = row['Best_Score'] - row['2nd_Score']
                if gap > 20:
                    row['Gap_Analysis'] = f"🚨 Sårbar ({gap:.1f}p gap)"
                elif gap > 10:
                    row['Gap_Analysis'] = f"⚠️  Risiko ({gap:.1f}p gap)"
                else:
                    row['Gap_Analysis'] = f"✅ God dekning ({gap:.1f}p gap)"
            elif len(players) == 1:
                row['Gap_Analysis'] = "🔴 Kun 1 spiller!"
            
            depth_data.append(row)
        
        return pd.DataFrame(depth_data)
    
    def squad_hierarchy_overview(self, unavailable_players=None):
        """
        Lager en oversikt over troppen med Best/Backup/Talent hierarki per posisjon
        
        Args:
            unavailable_players: Liste med spillernavn som skal ekskluderes
        
        Returns:
            Dict med hierarki per posisjon
        """
        if not hasattr(self, 'role_scores') or not self.role_scores:
            print("⚠️  Må kjøre analyze_all_players() først!")
            return None
        
        if unavailable_players is None:
            unavailable_players = []
        unavailable_lower = [name.lower() for name in unavailable_players]
        
        hierarchy_data = {}
        
        for role_key, role_config in ROLE_CONFIGS.items():
            if role_key not in self.role_scores:
                continue
                
            all_players = self.role_scores[role_key]
            # Filtrer ut utilgjengelige spillere
            players = [p for p in all_players if p['name'].lower() not in unavailable_lower]
            
            if not players:
                continue
                
            hierarchy = {
                'role_name': role_config['name'],
                'best': None,
                'backup': [],
                'talent': [],
                'gap_analysis': '',
                'recommendations': []
            }
            
            # Kategoriser spillere basert på score og alder
            for i, player in enumerate(players):
                player_info = {
                    'name': player['name'],
                    'age': player['age'],
                    'score': player['role_score'],
                    'rating': player['rating'],
                    'value': player['value'],
                    'position': player['position']
                }
                
                if i == 0:  # Beste spiller
                    hierarchy['best'] = player_info
                elif i < 3:  # Backup (2. og 3. beste)
                    hierarchy['backup'].append(player_info)
                elif player['age'] <= 23 and len(hierarchy['talent']) < 2:  # Talent
                    hierarchy['talent'].append(player_info)
            
            # Gap-analyse for oppgraderingsbehov
            if hierarchy['best'] and hierarchy['backup']:
                best_score = hierarchy['best']['score']
                backup_score = hierarchy['backup'][0]['score']
                gap = best_score - backup_score
                
                if gap > 20:
                    hierarchy['gap_analysis'] = f"🚨 Stort gap ({gap:.1f}p) - kritisk backup-behov"
                    hierarchy['recommendations'].append("Prioriter backup-innkjøp")
                elif gap > 10:
                    hierarchy['gap_analysis'] = f"⚠️  Moderat gap ({gap:.1f}p) - vurder oppgradering"
                    hierarchy['recommendations'].append("Vurder backup-forbedring")
                else:
                    hierarchy['gap_analysis'] = f"✅ God dekning ({gap:.1f}p)"
                    
                # Sjekk lønn vs verdi for salg-potensial
                if hierarchy['backup'] and len(hierarchy['backup']) > 1:
                    backup_scores = [p['score'] for p in hierarchy['backup']]
                    if max(backup_scores) - min(backup_scores) < 5:  # Like gode backups
                        hierarchy['recommendations'].append("Vurder salg av én backup (like kvalitet)")
            
            # Ungdomsutvikling-anbefaling
            if not hierarchy['talent']:
                hierarchy['recommendations'].append("Mangler talenter - vurder ungdomsinvestering")
            elif len(hierarchy['talent']) > 1:
                hierarchy['recommendations'].append("Godt talent-potensial - gi minutter")
            
            hierarchy_data[role_key] = hierarchy
        
        return hierarchy_data
    
    def print_squad_hierarchy(self, unavailable_players=None):
        """Skriver ut tropp-hierarki oversikt på en pen måte"""
        hierarchy = self.squad_hierarchy_overview(unavailable_players)
        
        if not hierarchy:
            print("❌ Ingen data å vise")
            return
        
        print("\n" + "="*120)
        print("👑 TROPP HIERARKI - BEST/BACKUP/TALENT OVERSIKT")
        if unavailable_players:
            print(f"🚫 Ekskludert: {', '.join(unavailable_players)}")
        print("="*120)
        
        for role_key, data in hierarchy.items():
            print(f"\n📍 {data['role_name'].upper()}")
            print("-" * 80)
            
            # Best player
            if data['best']:
                best = data['best']
                print(f"👑 BEST:    {best['name']:<20} (score: {best['score']:<5} | alder: {best['age']:<2} | rating: {best['rating'] or 'N/A'})")
            
            # Backup players
            if data['backup']:
                for i, backup in enumerate(data['backup'], 1):
                    print(f"🥈 BACKUP{i}: {backup['name']:<20} (score: {backup['score']:<5} | alder: {backup['age']:<2} | rating: {backup['rating'] or 'N/A'})")
            
            # Talent players
            if data['talent']:
                for i, talent in enumerate(data['talent'], 1):
                    print(f"🌟 TALENT{i}: {talent['name']:<20} (score: {talent['score']:<5} | alder: {talent['age']:<2} | rating: {talent['rating'] or 'N/A'})")
            
            # Gap analysis
            if data['gap_analysis']:
                print(f"📊 ANALYSE: {data['gap_analysis']}")
            
            # Recommendations
            if data['recommendations']:
                print(f"💡 ANBEFALINGER:")
                for rec in data['recommendations']:
                    print(f"   - {rec}")
        
        # Overordnede anbefalinger
        print(f"\n🎯 OVERORDNEDE PRIORITERINGER:")
        critical_gaps = [data for data in hierarchy.values() if '🚨' in data.get('gap_analysis', '')]
        talent_gaps = [data for data in hierarchy.values() if any('ungdom' in rec.lower() for rec in data.get('recommendations', []))]
        sale_opportunities = [data for data in hierarchy.values() if any('salg' in rec.lower() for rec in data.get('recommendations', []))]
        
        if critical_gaps:
            print(f"   🚨 Kritiske backup-behov: {len(critical_gaps)} posisjoner")
            for data in critical_gaps[:3]:  # Vis top 3
                print(f"      - {data['role_name']}")
        
        if talent_gaps:
            print(f"   👶 Ungdomsinvestering anbefalt: {len(talent_gaps)} posisjoner")
        
        if sale_opportunities:
            print(f"   💰 Salgsmuligheter: {len(sale_opportunities)} posisjoner")
    
    def print_depth_chart(self, roles_to_analyze=None, unavailable_players=None):
        """Skriver ut depth chart på en pen måte"""
        df = self.depth_chart(roles_to_analyze, unavailable_players)
        
        if df is None or df.empty:
            print("❌ Ingen data å vise")
            return
        
        print("\n" + "="*120)
        print("📊 DEPTH CHART - TROPP OVERSIKT")
        if unavailable_players:
            print(f"🚫 Ekskludert (skade/karantene): {', '.join(unavailable_players)}")
        print("="*120)
        
        # Skriv ut header
        print(f"{'Rolle':<30} {'Beste':<20} {'Score':<6} {'2. valg':<20} {'Score':<6} {'3. valg':<20} {'Score':<6} {'Analyse':<25}")
        print("-" * 120)
        
        for _, row in df.iterrows():
            role = row['Role'][:28] if len(row['Role']) > 28 else row['Role']
            best = row['Best_Choice'][:18] if len(str(row['Best_Choice'])) > 18 else str(row['Best_Choice'])
            second = row['2nd_Choice'][:18] if len(str(row['2nd_Choice'])) > 18 else str(row['2nd_Choice'])
            third = row['3rd_Choice'][:18] if len(str(row['3rd_Choice'])) > 18 else str(row['3rd_Choice'])
            
            # Formater scorer
            best_score = str(row['Best_Score']) if row['Best_Score'] else '–'
            second_score = str(row['2nd_Score']) if row['2nd_Score'] else '–'
            third_score = str(row['3rd_Score']) if row['3rd_Score'] else '–'
            
            print(f"{role:<30} {best:<20} {best_score:<6} {second:<20} {second_score:<6} {third:<20} {third_score:<6} {row['Gap_Analysis']:<25}")
        
        # Oppsummering
        print(f"\n📈 OPPSUMMERING:")
        total_roles = len(df)
        vulnerable_roles = len(df[df['Gap_Analysis'].str.contains('🚨|🔴', na=False)])
        good_coverage = len(df[df['Gap_Analysis'].str.contains('✅', na=False)])
        
        print(f"   Totalt roller analysert: {total_roles}")
        print(f"   Roller med god dekning: {good_coverage}")
        print(f"   Sårbare roller: {vulnerable_roles}")
        
        if vulnerable_roles > 0:
            print(f"\n🎯 PRIORITERINGER:")
            vulnerable_df = df[df['Gap_Analysis'].str.contains('🚨|🔴', na=False)]
            for _, row in vulnerable_df.iterrows():
                print(f"   - {row['Role']}: {row['Gap_Analysis']}")

    def _format_value(self, value):
        """Formaterer spillerverdi for visning"""
        if not value or value == '0':
            return 'Gratis'
        
        try:
            val = int(value)
            if val >= 1000000:
                return f"{val/1000000:.1f}M"
            elif val >= 1000:
                return f"{val/1000:.0f}K"
            else:
                return str(val)
        except:
            return str(value)

    def find_rotation_xi(self, unavailable_players=None, prioritize_youth=True, max_fatigue_level=None):
        """
        Finner roterende startelleve for cup-kamper med fokus på unge talenter og mindre belastning
        
        Args:
            unavailable_players: Liste med utilgjengelige spillere
            prioritize_youth: Om unge spillere skal prioriteres
            max_fatigue_level: Maksimalt fatigue-nivå å tillate
        """
        if unavailable_players is None:
            unavailable_players = []
            
        unavailable_lower = [name.lower() for name in unavailable_players]
        
        print("\n" + "="*80)
        print("🔄 ROTERENDE STARTELLEVE - CUP/TRENINGSKAMPER")
        if unavailable_players:
            print(f"🚫 Ekskludert: {', '.join(unavailable_players)}")
        if prioritize_youth:
            print("👶 Prioriterer unge talenter (under 23 år)")
        print("="*80)
        
        rotation_xi = {}
        used_players = set()
        
        # Definer roller i rekkefølge av viktighet
        formation_roles = [
            ('sk_support', 'Keeper'),
            ('cd_central', 'Sentral Stopper'),
            ('bpd_side', 'Høyre Stopper'),
            ('bpd_side', 'Venstre Stopper'),
            ('wb_attack_left', 'Venstre Wingback'),
            ('wb_support_right', 'Høyre Wingback'),
            ('cm_defend', 'Defensiv Midtbane'),
            ('cm_support', 'Støttende Midtbane'),
            ('iw_attack_right', '🎯 BALE - Inverted Winger'),
            ('cf_support', 'False Nine'),
            ('af_left', 'Venstre Forward')
        ]
        
        for role_key, position_name in formation_roles:
            if role_key not in self.role_scores:
                continue
            
            # Filtrer tilgjengelige spillere
            available_players = []
            for player in self.role_scores[role_key]:
                player_name_lower = player['name'].lower()
                
                # Skip utilgjengelige spillere
                if (player['name'] in used_players or 
                    player_name_lower in unavailable_lower):
                    continue
                    
                # Sjekk fatigue hvis spesifisert
                if max_fatigue_level:
                    # Dette er en placeholder - du kan implementere fatigue-sjekking her
                    pass
                
                available_players.append(player)
            
            if not available_players:
                continue
            
            # Velg spiller basert på kriterier
            if prioritize_youth:
                # Sorter etter alder først (yngre=bedre), så score
                available_players.sort(key=lambda x: (x['age'], -x['role_score']))
                
                # Velg yngste spiller med akseptabel score (min 60% av beste)
                best_score = available_players[0]['role_score'] if available_players else 0
                min_acceptable_score = best_score * 0.6
                
                young_candidates = [p for p in available_players 
                                  if p['age'] <= 23 and p['role_score'] >= min_acceptable_score]
                
                if young_candidates:
                    chosen_player = young_candidates[0]
                else:
                    # Fallback til beste tilgjengelige
                    available_players.sort(key=lambda x: x['role_score'], reverse=True)
                    chosen_player = available_players[0]
            else:
                # Vanlig prioritering etter score
                available_players.sort(key=lambda x: x['role_score'], reverse=True)
                chosen_player = available_players[0]
            
            rotation_xi[position_name] = chosen_player
            used_players.add(chosen_player['name'])
        
        # Skriv ut roterende startelleve
        print(f"\n{'Posisjon':<25} {'Spiller':<25} {'Alder':<5} {'Score':<6} {'Rating':<7} {'Status':<15}")
        print("-" * 90)
        
        total_score = 0
        total_age = 0
        player_count = 0
        youth_count = 0
        
        for position, player in rotation_xi.items():
            name = player['name'][:23] if len(player['name']) > 23 else player['name']
            rating = str(player['rating']) if player['rating'] else 'N/A'
            
            # Status basert på alder
            if player['age'] <= 20:
                status = "🌟 Talent"
                youth_count += 1
            elif player['age'] <= 23:
                status = "👶 Ung"
                youth_count += 1
            elif player['age'] <= 28:
                status = "💪 Erfaren"
            else:
                status = "🧓 Veteran"
            
            print(f"{position:<25} {name:<25} {player['age']:<5} {player['role_score']:<6} {rating:<7} {status:<15}")
            total_score += player['role_score']
            total_age += player['age']
            player_count += 1
        
        if player_count > 0:
            avg_score = total_score / player_count
            avg_age = total_age / player_count
            print(f"\n📊 ROTASJONSLAG STATISTIKK:")
            print(f"   Gjennomsnittlig score: {avg_score:.2f}")
            print(f"   Gjennomsnittlig alder: {avg_age:.1f} år")
            print(f"   Unge spillere (≤23): {youth_count}/{player_count}")
            print(f"   Erfaring vs Ungdom: {'Ungdomsfokusert' if youth_count >= player_count * 0.6 else 'Balansert' if youth_count >= player_count * 0.3 else 'Erfaringsfokusert'}")

def interactive_team_selection():
    """Interaktiv meny for laguttak"""
    analyzer = TacticalAnalyzer()
    
    print("\n" + "="*80)
    print("🎯 BALE TAKTISK LAGUTTAK - INTERAKTIV MENY")
    print("Basert på 3-4-3/3-5-2 hybrid formasjon")
    print("="*80)
    
    # Initialiser analyzer
    print("\n🔄 Laster spillerdata og analyserer...")
    analyzer.analyze_all_players()
    
    while True:
        print("\n" + "="*60)
        print("📋 VELG LAGUTTAK-TYPE:")
        print("="*60)
        print("1. 🏆 HØYVIKTIG KAMP - Derby/CL/topplag (beste XI)")
        print("2. ⚽ NORMAL LIGAKAMP - Balanse mellom kvalitet og rotasjon")
        print("3. 🔄 CUP/TRENINGSKAMP - Maksimal rotasjon og ungdomssatsing")
        print("4. 🚑 SKADE-JUSTERT XI - Beste lag uten utilgjengelige spillere")
        print("5. 👑 TROPP HIERARKI - Best/Backup/Talent oversikt")
        print("6. 📊 DEPTH CHART - Komplett tropp-oversikt")
        print("7. 🪑 BENCH SELECTION - Velg innbyttere")
        print("8. 🔍 DETALJERT ANALYSE - Alle roller og spillere")
        print("9. ❌ AVSLUTT")
        
        try:
            choice = input("\n👉 Velg alternativ (1-9): ").strip()
            
            if choice == "1":
                print("\n🏆 HØYVIKTIG KAMP - BESTE XI:")
                unavailable_input = input("Utilgjengelige spillere (kommaseparert, eller Enter for ingen): ").strip()
                unavailable = [name.strip() for name in unavailable_input.split(",") if name.strip()] if unavailable_input else []
                analyzer.find_best_xi(unavailable_players=unavailable, match_importance="high")
                
            elif choice == "2":
                print("\n⚽ NORMAL LIGAKAMP - BALANSERT ROTASJON:")
                unavailable_input = input("Utilgjengelige spillere (kommaseparert, eller Enter for ingen): ").strip()
                unavailable = [name.strip() for name in unavailable_input.split(",") if name.strip()] if unavailable_input else []
                analyzer.find_best_xi(unavailable_players=unavailable, match_importance="medium")
                
            elif choice == "3":
                print("\n🔄 CUP/TRENINGSKAMP - MAKSIMAL ROTASJON:")
                unavailable_input = input("Utilgjengelige spillere (kommaseparert, eller Enter for ingen): ").strip()
                unavailable = [name.strip() for name in unavailable_input.split(",") if name.strip()] if unavailable_input else []
                analyzer.find_best_xi(unavailable_players=unavailable, match_importance="low")
                
            elif choice == "4":
                print("\n🚑 SKADE-JUSTERT STARTELLEVE:")
                unavailable_input = input("Utilgjengelige spillere (kommaseparert): ").strip()
                if unavailable_input:
                    unavailable = [name.strip() for name in unavailable_input.split(",")]
                    analyzer.find_best_xi(unavailable_players=unavailable, match_importance="high")
                    analyzer.injury_depth_analysis(unavailable)
                else:
                    print("⚠️  Ingen utilgjengelige spillere oppgitt. Viser beste XI:")
                    analyzer.find_best_xi(match_importance="high")
                    
            elif choice == "5":
                print("\n👑 TROPP HIERARKI - BEST/BACKUP/TALENT:")
                unavailable_input = input("Utilgjengelige spillere (kommaseparert, eller Enter for ingen): ").strip()
                unavailable = [name.strip() for name in unavailable_input.split(",") if name.strip()] if unavailable_input else None
                analyzer.print_squad_hierarchy(unavailable_players=unavailable)
                
            elif choice == "6":
                print("\n📊 DEPTH CHART - TROPP OVERSIKT:")
                analyzer.print_depth_chart()
                
            elif choice == "7":
                print("\n🪑 BENCH SELECTION:")
                
                # Spør om startelleve
                xi_input = input("Startelleve spillere å ekskludere (kommaseparert, eller Enter for auto): ").strip()
                xi_players = [name.strip() for name in xi_input.split(",") if name.strip()] if xi_input else None
                
                # Spør om utilgjengelige
                unavailable_input = input("Utilgjengelige spillere (kommaseparert, eller Enter for ingen): ").strip()
                unavailable = [name.strip() for name in unavailable_input.split(",") if name.strip()] if unavailable_input else None
                
                # Spør om benk-størrelse
                size_input = input("Benk-størrelse (standard: 7): ").strip()
                bench_size = int(size_input) if size_input.isdigit() else 7
                
                analyzer.print_bench_selection(
                    starting_xi_names=xi_players,
                    unavailable_players=unavailable,
                    bench_size=bench_size
                )
                
            elif choice == "8":
                print("\n🔍 DETALJERT ANALYSE:")
                analyzer.print_all_roles(top_n=5)
                
            elif choice == "9":
                print("\n👋 Takk for at du brukte Bale Taktisk Laguttak!")
                break
                
            else:
                print("❌ Ugyldig valg. Velg et tall mellom 1-9.")
                
        except KeyboardInterrupt:
            print("\n\n👋 Avslutter...")
            break
        except Exception as e:
            print(f"❌ Feil: {e}")
            print("Prøv igjen...")

def main():
    """Hovedfunksjon som starter interaktiv meny"""
    interactive_team_selection()

if __name__ == "__main__":
    main()
