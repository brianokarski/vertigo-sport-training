"""
Intervals.icu Configuration
===========================

SETUP:
1. Copy this file to config.local.py
2. Fill in your credentials in config.local.py
3. Never commit config.local.py (it's in .gitignore)

Get your credentials:
- Athlete ID: From your profile URL (e.g., "i123456")
- API Key: Settings > Developer > API Key
"""

import os

# Try to load from config.local.py first, then fall back to env vars
try:
    from config_local import *
except ImportError:
    # Your Intervals.icu Athlete ID (from your profile URL)
    ATHLETE_ID = os.getenv("INTERVALS_ATHLETE_ID", "")
    
    # Your API Key (from Settings > Developer)
    API_KEY = os.getenv("INTERVALS_API_KEY", "")


# =============================================================================
# INTENSITY MODE: Choose "hr" or "pace"
# =============================================================================
INTENSITY_MODE = "hr"  # Options: "hr" or "pace"


# =============================================================================
# DISTANCE UNIT: Choose "mi" or "km"
# =============================================================================
DISTANCE_UNIT = "mi"  # Options: "mi" or "km"


# =============================================================================
# HR ZONE MAPPING (used when INTENSITY_MODE = "hr")
# =============================================================================
# Format: workout_type -> zone string
HR_ZONES = {
    "recovery": "Z1-Z2 HR",      # RPE 4-5, easy
    "endurance": "Z2 HR",        # RPE 5-6, aerobic
    "steady_state": "Z3 HR",     # RPE 7, challenging aerobic
    "tempo": "Z4 HR",            # RPE 8-9, threshold
    "threshold": "Z4-Z5 HR",     # RPE 9, lactate threshold
    "intervals": "Z5 HR",        # RPE 10, VO2max
    "max": "Z5 HR",              # All out
}


# =============================================================================
# DANIELS PACE ZONES (used when INTENSITY_MODE = "pace")
# =============================================================================
# Based on Jack Daniels' Running Formula
# E = Easy, M = Marathon, T = Threshold, I = Interval, R = Repetition
#
# To find your paces, use: https://runsmartproject.com/calculator/
# Enter a recent race time to calculate your training paces.
#
# Format: "min:sec" per mile OR per km (based on DISTANCE_UNIT above)
# Example for a 4:00 marathon runner (mile paces):
#   E = 9:00-9:30, M = 8:15, T = 7:45, I = 7:15, R = 6:45

DANIELS_PACES = {
    # Easy pace - for recovery and long runs
    "E": "9:00-9:30",      # Easy
    
    # Marathon pace - goal race pace for marathon
    "M": "8:15",           # Marathon
    
    # Threshold pace - comfortably hard, ~1hr race pace
    "T": "7:45",           # Threshold / Tempo
    
    # Interval pace - 3-5K race pace, VO2max work
    "I": "7:15",           # Interval
    
    # Repetition pace - fast & controlled, 800m-mile race pace
    "R": "6:45",           # Repetition
}

# Pace zone mapping for workout types
PACE_ZONES = {
    "recovery": "E",        # Easy pace
    "endurance": "E",       # Easy pace
    "steady_state": "M",    # Marathon pace
    "tempo": "T",           # Threshold pace
    "threshold": "T",       # Threshold pace
    "intervals": "I",       # Interval pace
    "max": "R",             # Repetition pace
}


# =============================================================================
# DEFAULT SETTINGS
# =============================================================================
DEFAULT_TIME = "08:00:00"
