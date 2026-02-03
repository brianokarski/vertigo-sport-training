"""
Athlete Configuration - Brian Okarski
======================================
Personal training zones and thresholds for Intervals.icu sync.

This file stores athlete-specific data that workout generators use
to create properly structured workouts with correct HR/pace targets.
"""

# =============================================================================
# ATHLETE PROFILE
# =============================================================================
ATHLETE_ID = "i424446"
ATHLETE_NAME = "Brian Okarski"

# =============================================================================
# HEART RATE DATA
# =============================================================================
MAX_HR = 185
THRESHOLD_HR = 175
RESTING_HR = 133  # HRRc Min HR

# Heart Rate Zones (Intervals.icu 7-zone system)
# Format: (zone_name, min_bpm, max_bpm, % of max)
HR_ZONES = {
    "Z1": {"name": "Recovery", "min": 0, "max": 147, "pct": "0-84%"},
    "Z2": {"name": "Aerobic", "min": 148, "max": 156, "pct": "85-89%"},
    "Z3": {"name": "Tempo", "min": 157, "max": 165, "pct": "90-94%"},
    "Z4": {"name": "SubThreshold", "min": 166, "max": 174, "pct": "95-99%"},
    "Z5": {"name": "SuperThreshold", "min": 175, "max": 179, "pct": "100-102%"},
    "Z6": {"name": "Aerobic Capacity", "min": 180, "max": 184, "pct": "103-105%"},
    "Z7": {"name": "Anaerobic", "min": 185, "max": 999, "pct": "106%+"},
}

# =============================================================================
# PACE DATA
# =============================================================================
THRESHOLD_PACE = "6:45"  # per mile
THRESHOLD_PACE_SEC = 405  # 6:45 in seconds

# Pace Zones (Intervals.icu)
# Format: (zone_name, min_pace, max_pace, % of threshold)
PACE_ZONES = {
    "Z1": {"name": "Zone 1", "pace": "8:43+", "pct": "0-77.5%"},
    "Z2": {"name": "Zone 2", "pace": "7:42-8:42", "pct": "78.5-87.7%"},
    "Z3": {"name": "Zone 3", "pace": "7:09-7:41", "pct": "88.7-94.3%"},
    "Z4": {"name": "Zone 4", "pace": "6:45-7:08", "pct": "95.3-100%"},
    "Z5": {"name": "Zone 5a", "pace": "6:32-6:44", "pct": "101-103.4%"},
    "Z6": {"name": "Zone 5b", "pace": "6:03-6:31", "pct": "104.4-111.5%"},
    "Z7": {"name": "Zone 5c", "pace": "<6:02", "pct": "112.5%+"},
}

# =============================================================================
# PFITZ ZONE MAPPING
# Pfitz uses different zone definitions - map to actual HR values
# =============================================================================
PFITZ_TO_HR = {
    # Pfitz Zone: (description, min_bpm, max_bpm, intervals_zones)
    "recovery": {
        "desc": "Recovery",
        "pct_max": "<76%",
        "bpm_range": (0, 141),
        "intervals_zone": "Z1",
    },
    "general_aerobic": {
        "desc": "General Aerobic", 
        "pct_max": "70-81%",
        "bpm_range": (130, 150),
        "intervals_zone": "Z1",
    },
    "endurance": {
        "desc": "Endurance",
        "pct_max": "74-84%",
        "bpm_range": (137, 155),
        "intervals_zone": "Z1-Z2",
    },
    "lactate_threshold": {
        "desc": "Lactate Threshold",
        "pct_max": "80-91%",
        "bpm_range": (148, 168),
        "intervals_zone": "Z2-Z4",
    },
    "vo2max": {
        "desc": "VO2max",
        "pct_max": "94-98%",
        "bpm_range": (174, 181),
        "intervals_zone": "Z4-Z6",
    },
}

# =============================================================================
# TEMPO/LT CALCULATIONS
# At threshold pace (6:45/mi), calculate distance for time-based tempos
# =============================================================================
def tempo_distance(minutes):
    """
    Calculate distance covered during tempo at threshold pace.
    
    Args:
        minutes: Duration of tempo effort
        
    Returns:
        Distance in miles (rounded to 1 decimal)
    """
    pace_per_mile_sec = THRESHOLD_PACE_SEC  # 6:45 = 405 seconds
    distance = (minutes * 60) / pace_per_mile_sec
    return round(distance, 1)

# Pre-calculated tempo distances
TEMPO_DISTANCES = {
    20: tempo_distance(20),  # 3.0 mi
    22: tempo_distance(22),  # 3.3 mi
    24: tempo_distance(24),  # 3.6 mi
    30: tempo_distance(30),  # 4.4 mi
    40: tempo_distance(40),  # 5.9 mi
}

# =============================================================================
# WORKOUT FORMAT HELPERS
# =============================================================================
def format_hr_target(zone_key):
    """Format HR target for Intervals.icu workout description."""
    zone = HR_ZONES.get(zone_key)
    if zone:
        return f"{zone['min']}-{zone['max']}bpm"
    return zone_key

def format_pace_target(zone_key):
    """Format pace target for Intervals.icu workout description."""
    zone = PACE_ZONES.get(zone_key)
    if zone:
        return f"{zone['pace']}/mi"
    return zone_key
