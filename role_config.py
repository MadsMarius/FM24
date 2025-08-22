"""
Rollekonfigurasjon for Bale 3-4-3/3-5-2 Hybrid System
Basert på ChatGPT sin taktiske analyse
"""

# Mapping fra CSV-kolonnenavn til interne stat-navn
STAT_MAPPING = {
    # Fysiske egenskaper
    'Acc': 'acceleration',
    'Pac': 'pace',
    'Sta': 'stamina',
    'Str': 'strength',
    'Agi': 'agility',
    'Bal': 'balance',
    'Jum': 'jumping_reach',
    
    # Tekniske ferdigheter
    'Tec': 'technique',
    'Dri': 'dribbling',
    'Fir': 'first_touch',
    'Pas': 'passing',
    'Cro': 'crossing',
    'Fin': 'finishing',
    'Lon': 'long_shots',
    'Fla': 'flair',
    'Hea': 'heading',
    'Thr': 'throwing',
    'Kic': 'kicking',
    
    # Mentale egenskaper
    'Dec': 'decisions',
    'Vis': 'vision',
    'Cmp': 'composure',
    'Cnt': 'concentration',
    'Det': 'determination',
    'OtB': 'off_the_ball',
    'Wor': 'work_rate',
    'Tea': 'teamwork',
    'Ant': 'anticipation',
    'Pos': 'positioning',
    'Bra': 'bravery',
    'Agg': 'aggression',
    'Ldr': 'leadership',
    
    # Defensive ferdigheter
    'Tck': 'tackling',
    'Mar': 'marking',
    
    # Keeper-spesifikke
    'Ref': 'reflexes',
    'Han': 'handling',
    'Cmd': 'command_of_area',
    '1v1': 'one_on_ones',
    'Aer': 'aerial_reach',
    'TRO': 'throwing_out'
}

# Rollekonfigurasjoner med primære (70%) og sekundære (30%) stats
ROLE_CONFIGS = {
    # 🎯 BALE - Inverted Winger (Attack) høyre
    'iw_attack_right': {
        'name': 'Inverted Winger (Attack) - Høyre',
        'description': 'Bale-rolle: Skjærer innover fra høyre, skyter og scorer',
        'primary_stats': ['dribbling', 'acceleration', 'pace', 'technique', 'flair', 'finishing', 'long_shots'],
        'secondary_stats': ['off_the_ball', 'composure', 'vision']
    },
    
    # ⚽ STRIKER - False Nine / Complete Forward Support
    'cf_support': {
        'name': 'Complete Forward (Support)',
        'description': 'False nine som binder sammen spillet og kobler med Bale',
        'primary_stats': ['first_touch', 'passing', 'vision', 'decisions', 'off_the_ball'],
        'secondary_stats': ['finishing', 'strength', 'technique']
    },
    
    # 🚀 LEFT FORWARD - Advanced Forward
    'af_left': {
        'name': 'Advanced Forward - Venstre',
        'description': 'Løper i bakrom og avslutter angrep',
        'primary_stats': ['acceleration', 'pace', 'off_the_ball', 'finishing', 'composure'],
        'secondary_stats': ['heading', 'technique', 'first_touch']
    },
    
    # 🏃‍♂️ RIGHT WINGBACK - Support
    'wb_support_right': {
        'name': 'Wing-back (Support) - Høyre',
        'description': 'Serverer Bale og AF med innlegg, overlapper',
        'primary_stats': ['crossing', 'work_rate', 'stamina', 'off_the_ball'],
        'secondary_stats': ['dribbling', 'acceleration', 'pace']
    },
    
    # 🌪️ LEFT WINGBACK - Attack
    'wb_attack_left': {
        'name': 'Wing-back (Attack) - Venstre',
        'description': 'Aggressiv wingback som skaper overfall på venstre side',
        'primary_stats': ['crossing', 'acceleration', 'pace', 'work_rate', 'off_the_ball'],
        'secondary_stats': ['dribbling', 'stamina']
    },
    
    # 🧱 CENTRAL MIDFIELD - Defend
    'cm_defend': {
        'name': 'Central Midfielder (Defend)',
        'description': 'Defensiv midtbaneanker som bryter opp spill',
        'primary_stats': ['positioning', 'teamwork', 'work_rate', 'decisions', 'tackling', 'marking'],
        'secondary_stats': ['passing', 'stamina', 'strength']
    },
    
    # 🧱 CENTRAL MIDFIELD - Support/BBM
    'cm_support': {
        'name': 'Central Midfielder (Support)',
        'description': 'Box-to-box rolle som kobler forsvar og angrep',
        'primary_stats': ['passing', 'vision', 'decisions', 'work_rate', 'stamina', 'off_the_ball', 'first_touch'],
        'secondary_stats': ['tackling', 'technique', 'marking']
    },
    
    # 🛡️ BALL-PLAYING DEFENDER - Side
    'bpd_side': {
        'name': 'Ball-Playing Defender - Side',
        'description': 'Sidestoppere som starter oppbyggingen',
        'primary_stats': ['passing', 'composure', 'vision', 'positioning', 'marking', 'tackling'],
        'secondary_stats': ['first_touch', 'technique', 'decisions']
    },
    
    # 🛡️ CENTRAL DEFENDER - Stopper/Cover
    'cd_central': {
        'name': 'Central Defender',
        'description': 'Sentral stopper - ren forsvarer',
        'primary_stats': ['positioning', 'anticipation', 'jumping_reach', 'heading', 'tackling'],
        'secondary_stats': ['marking', 'strength', 'bravery', 'concentration']
    },
    
    # 🧤 SWEEPER KEEPER
    'sk_support': {
        'name': 'Sweeper Keeper (Support)',
        'description': 'Moderne keeper som deltar i oppbyggingen',
        'primary_stats': ['passing', 'kicking', 'first_touch', 'decisions', 'positioning', 'reflexes'],
        'secondary_stats': ['throwing_out', 'handling', 'one_on_ones', 'command_of_area']
    }
}

# Posisjonsfiltre - hvilke posisjoner som kan spille hvilke roller
POSITION_FILTERS = {
    'iw_attack_right': ['AM (R)', 'M/AM (R)', 'M (R)', 'AM (RC)', 'AM (C)'],
    'cf_support': ['ST (C)', 'AM (C)', 'M/AM (C)'],
    'af_left': ['ST (C)', 'AM (L)', 'M/AM (L)', 'AM (LC)', 'AM (C)'],
    'wb_support_right': ['WB (R)', 'D/WB (R)', 'D (R)', 'D (RC)'],
    'wb_attack_left': ['WB (L)', 'D/WB (L)', 'D (L)', 'D (LC)'],
    'cm_defend': ['DM', 'M (C)', 'DM, M (C)', 'M/AM (C)'],
    'cm_support': ['M (C)', 'DM, M (C)', 'M/AM (C)', 'DM'],
    'bpd_side': ['D (C)', 'D (R)', 'D (L)', 'D (RC)', 'D (LC)'],
    'cd_central': ['D (C)', 'D (RC)', 'D (LC)'],
    'sk_support': ['GK']
}

def get_stat_value(player_row, stat_name):
    """Henter stat-verdi fra spillerrad"""
    csv_column = None
    for csv_col, internal_name in STAT_MAPPING.items():
        if internal_name == stat_name:
            csv_column = csv_col
            break
    
    if csv_column and csv_column in player_row:
        try:
            return float(player_row[csv_column])
        except (ValueError, TypeError):
            return 0.0
    return 0.0

def calculate_role_score(player_row, role_key, primary_weight=0.7, secondary_weight=0.3):
    """
    Beregner score for en spiller i en spesifikk rolle
    """
    if role_key not in ROLE_CONFIGS:
        return 0.0
    
    role_config = ROLE_CONFIGS[role_key]
    
    # Beregn primære stats (70%)
    primary_scores = []
    for stat in role_config['primary_stats']:
        stat_value = get_stat_value(player_row, stat)
        primary_scores.append(stat_value)
    
    primary_avg = sum(primary_scores) / len(primary_scores) if primary_scores else 0
    
    # Beregn sekundære stats (30%)
    secondary_scores = []
    for stat in role_config['secondary_stats']:
        stat_value = get_stat_value(player_row, stat)
        secondary_scores.append(stat_value)
    
    secondary_avg = sum(secondary_scores) / len(secondary_scores) if secondary_scores else 0
    
    # Vektet totalscore
    total_score = (primary_avg * primary_weight) + (secondary_avg * secondary_weight)
    
    return round(total_score, 2)

def player_can_play_role(player_row, role_key):
    """Sjekker om spilleren kan spille den gitte rollen basert på posisjon"""
    if role_key not in POSITION_FILTERS:
        return True
    
    player_position = str(player_row.get('Position', '')).strip()
    allowed_positions = POSITION_FILTERS[role_key]
    
    return any(pos in player_position for pos in allowed_positions)
