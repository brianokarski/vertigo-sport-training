"""
Workout Templates
=================
Structured workout formats for Intervals.icu / Garmin sync.

Supports both HR zones and Daniels pace zones based on config.

IMPORTANT: Workouts must use section headers for Garmin to parse them:
- Warmup
- Run  
- Intervals Nx
- Tempo Nx
- Steady State Nx
- Cooldown

Each section contains steps like:
- 15m Z2 HR           (HR mode)
- 2mi E Pace          (Pace mode)
"""

from config import (
    INTENSITY_MODE, 
    DISTANCE_UNIT,
    HR_ZONES, 
    PACE_ZONES, 
    DANIELS_PACES
)


# =============================================================================
# INTENSITY HELPERS
# =============================================================================

def get_intensity(workout_type: str) -> str:
    """
    Get intensity string based on config mode (HR or Pace).
    
    Args:
        workout_type: One of recovery, endurance, steady_state, tempo, threshold, intervals, max
    
    Returns:
        Formatted intensity string (e.g., "Z2 HR" or "E Pace")
    """
    if INTENSITY_MODE == "pace":
        pace_zone = PACE_ZONES.get(workout_type, "E")
        pace_value = DANIELS_PACES.get(pace_zone, "")
        # Format: "7:45 Pace" or "E Pace" depending on if specific pace given
        if pace_value:
            return f"{pace_value} Pace"
        return f"{pace_zone} Pace"
    else:
        return HR_ZONES.get(workout_type, "Z2 HR")


def get_distance_unit() -> str:
    """Get the configured distance unit (mi or km)."""
    return DISTANCE_UNIT


def format_distance(value: float, unit: str = None) -> str:
    """
    Format a distance value with unit.
    
    Args:
        value: Distance value
        unit: Override unit (default uses config)
    
    Returns:
        Formatted string like "3mi" or "5km"
    """
    unit = unit or DISTANCE_UNIT
    if value == int(value):
        return f"{int(value)}{unit}"
    return f"{value}{unit}"


# =============================================================================
# BASIC WORKOUTS
# =============================================================================

def rest_day(note: str = "Complete rest day.") -> tuple:
    """
    Rest day - no workout.
    
    Args:
        note: Optional note text
    
    Returns:
        (name, description, category)
    """
    return ("Rest Day", note, "NOTE")


def recovery_run(duration_min: int) -> tuple:
    """
    Easy recovery run at recovery pace/HR.
    
    Args:
        duration_min: Total duration in minutes
    """
    intensity = get_intensity("recovery")
    return (
        f"Recovery Run ({duration_min}min)",
        f"""Run
- {duration_min}m {intensity}""",
        "WORKOUT"
    )


def endurance_run(duration_min: int) -> tuple:
    """
    Aerobic endurance run at easy pace/HR.
    
    Args:
        duration_min: Total duration in minutes
    """
    intensity = get_intensity("endurance")
    return (
        f"Endurance Run ({duration_min}min)",
        f"""Run
- {duration_min}m {intensity}""",
        "WORKOUT"
    )


def endurance_run_distance(distance: float) -> tuple:
    """
    Aerobic endurance run by distance.
    
    Args:
        distance: Distance in configured unit (mi or km)
    """
    intensity = get_intensity("endurance")
    unit = get_distance_unit()
    dist_str = format_distance(distance)
    return (
        f"Endurance Run ({dist_str})",
        f"""Run
- {dist_str} {intensity}""",
        "WORKOUT"
    )


def long_run(duration_min: int) -> tuple:
    """
    Long endurance run at easy pace/HR.
    
    Args:
        duration_min: Total duration in minutes
    """
    intensity = get_intensity("endurance")
    return (
        f"Long Run ({duration_min}min)",
        f"""Run
- {duration_min}m {intensity}""",
        "WORKOUT"
    )


def long_run_distance(distance: float) -> tuple:
    """
    Long endurance run by distance.
    
    Args:
        distance: Distance in configured unit (mi or km)
    """
    intensity = get_intensity("endurance")
    unit = get_distance_unit()
    dist_str = format_distance(distance)
    return (
        f"Long Run ({dist_str})",
        f"""Run
- {dist_str} {intensity}""",
        "WORKOUT"
    )


# =============================================================================
# INTERVAL WORKOUTS
# =============================================================================

def intervals(
    reps: int, 
    work_min: int, 
    rest_min: int, 
    warmup_min: int = 15, 
    cooldown_min: int = 15,
    name_prefix: str = "Intervals"
) -> tuple:
    """
    High intensity intervals at interval pace/Z5.
    
    Args:
        reps: Number of intervals
        work_min: Work interval duration in minutes
        rest_min: Rest/recovery between intervals in minutes
        warmup_min: Warmup duration (default 15)
        cooldown_min: Cooldown duration (default 15)
        name_prefix: Name prefix (e.g., "Intervals", "VO2max")
    
    Example:
        intervals(5, 3, 3)  # 5x3min with 3min rest
    """
    warmup = get_intensity("endurance")
    work = get_intensity("intervals")
    rest = get_intensity("recovery")
    cooldown = get_intensity("endurance")
    
    return (
        f"{name_prefix} ({reps}x{work_min}min)",
        f"""Warmup
- {warmup_min}m {warmup}

Intervals {reps}x
- {work_min}m {work}
- {rest_min}m {rest} recovery

Cooldown
- {cooldown_min}m {cooldown}""",
        "WORKOUT"
    )


def intervals_distance(
    reps: int,
    work_dist: float,
    rest_sec: int = 90,
    warmup_dist: float = 1,
    cooldown_dist: float = 1,
    name_prefix: str = "Intervals"
) -> tuple:
    """
    High intensity intervals by distance.
    
    Args:
        reps: Number of intervals
        work_dist: Work interval distance
        rest_sec: Rest/recovery in seconds (default 90)
        warmup_dist: Warmup distance (default 1)
        cooldown_dist: Cooldown distance (default 1)
        name_prefix: Name prefix
    
    Example:
        intervals_distance(6, 0.5)  # 6x800m (0.5mi) with 90s rest
    """
    warmup = get_intensity("endurance")
    work = get_intensity("intervals")
    rest = get_intensity("recovery")
    cooldown = get_intensity("endurance")
    unit = get_distance_unit()
    
    work_str = format_distance(work_dist)
    warmup_str = format_distance(warmup_dist)
    cooldown_str = format_distance(cooldown_dist)
    
    return (
        f"{name_prefix} ({reps}x{work_str})",
        f"""Warmup
- {warmup_str} {warmup}

Intervals {reps}x
- {work_str} {work}
- {rest_sec}s {rest} recovery

Cooldown
- {cooldown_str} {cooldown}""",
        "WORKOUT"
    )


def tempo(
    reps: int, 
    work_min: int, 
    rest_min: int,
    warmup_min: int = 15, 
    cooldown_min: int = 15
) -> tuple:
    """
    Tempo / threshold intervals at tempo pace/Z4.
    
    Args:
        reps: Number of tempo intervals
        work_min: Work interval duration in minutes
        rest_min: Rest/recovery between intervals in minutes
        warmup_min: Warmup duration (default 15)
        cooldown_min: Cooldown duration (default 15)
    
    Example:
        tempo(3, 10, 5)  # 3x10min tempo with 5min rest
    """
    warmup = get_intensity("endurance")
    work = get_intensity("tempo")
    rest = get_intensity("recovery")
    cooldown = get_intensity("endurance")
    
    return (
        f"Tempo ({reps}x{work_min}min)",
        f"""Warmup
- {warmup_min}m {warmup}

Tempo {reps}x
- {work_min}m {work}
- {rest_min}m {rest} recovery

Cooldown
- {cooldown_min}m {cooldown}""",
        "WORKOUT"
    )


def tempo_distance(
    reps: int,
    work_dist: float,
    rest_min: int = 3,
    warmup_dist: float = 1.5,
    cooldown_dist: float = 1
) -> tuple:
    """
    Tempo / threshold intervals by distance.
    
    Args:
        reps: Number of tempo intervals
        work_dist: Work interval distance
        rest_min: Rest between intervals (default 3)
        warmup_dist: Warmup distance (default 1.5)
        cooldown_dist: Cooldown distance (default 1)
    
    Example:
        tempo_distance(2, 3)  # 2x3mi tempo with 3min rest
    """
    warmup = get_intensity("endurance")
    work = get_intensity("tempo")
    rest = get_intensity("recovery")
    cooldown = get_intensity("endurance")
    
    work_str = format_distance(work_dist)
    warmup_str = format_distance(warmup_dist)
    cooldown_str = format_distance(cooldown_dist)
    
    return (
        f"Tempo ({reps}x{work_str})",
        f"""Warmup
- {warmup_str} {warmup}

Tempo {reps}x
- {work_str} {work}
- {rest_min}m {rest} recovery

Cooldown
- {cooldown_str} {cooldown}""",
        "WORKOUT"
    )


def steady_state(
    reps: int, 
    work_min: int, 
    rest_min: int = 5,
    warmup_min: int = 15, 
    cooldown_min: int = 10,
    endurance_min: int = 0
) -> tuple:
    """
    Steady state run with aerobic intervals at marathon pace/Z3.
    
    Args:
        reps: Number of steady state intervals
        work_min: Work interval duration in minutes
        rest_min: Rest between intervals (default 5)
        warmup_min: Warmup duration (default 15)
        cooldown_min: Cooldown duration (default 10)
        endurance_min: Additional endurance running (default 0)
    
    Example:
        steady_state(2, 30, 5)  # 2x30min SSR with 5min rest
    """
    warmup = get_intensity("endurance")
    work = get_intensity("steady_state")
    rest = get_intensity("recovery")
    endurance = get_intensity("endurance")
    cooldown = get_intensity("endurance")
    
    # Build SSR section
    if reps == 1:
        ssr_section = f"""Steady State
- {work_min}m {work}"""
    else:
        ssr_section = f"""Steady State {reps}x
- {work_min}m {work}
- {rest_min}m {rest} recovery"""
    
    # Build endurance section if needed
    endurance_section = ""
    if endurance_min > 0:
        endurance_section = f"""

Run
- {endurance_min}m {endurance}"""
    
    # Calculate total time for name
    total = warmup_min + (reps * work_min) + ((reps - 1) * rest_min) + endurance_min + cooldown_min
    
    return (
        f"Endurance + SSR ({total}min)",
        f"""Warmup
- {warmup_min}m {warmup}

{ssr_section}{endurance_section}

Cooldown
- {cooldown_min}m {cooldown}""",
        "WORKOUT"
    )


# =============================================================================
# SPECIAL WORKOUTS
# =============================================================================

def race_simulation(name: str, duration_min: int) -> tuple:
    """
    Race or training simulation.
    
    Args:
        name: Event name (e.g., "50K Race Simulation")
        duration_min: Total duration in minutes
    """
    warmup = get_intensity("endurance")
    cooldown = get_intensity("recovery")
    
    # Use a range for main effort
    if INTENSITY_MODE == "pace":
        main_effort = f"{DANIELS_PACES.get('E', 'E')}-{DANIELS_PACES.get('M', 'M')} Pace"
    else:
        main_effort = "Z2-Z3 HR"
    
    return (
        name,
        f"""Warmup
- 15m {warmup}

Run
- {duration_min - 30}m {main_effort}

Cooldown
- 15m {cooldown}

Race simulation - practice nutrition, pacing, and gear.""",
        "WORKOUT"
    )


def race_day(name: str, notes: str = "") -> tuple:
    """
    Race day event.
    
    Args:
        name: Race name (e.g., "Race Day - Marathon")
        notes: Additional notes/reminders
    """
    default_notes = """Trust your training. Run your race.

- Start conservative
- Stick to nutrition plan
- Stay present
- Enjoy it!"""
    
    return (
        name,
        f"""RACE DAY

{notes if notes else default_notes}""",
        "NOTE"
    )


def strides(
    base_duration_min: int = 30,
    num_strides: int = 6,
    stride_sec: int = 20
) -> tuple:
    """
    Easy run with strides.
    
    Args:
        base_duration_min: Base easy run duration
        num_strides: Number of strides (default 6)
        stride_sec: Stride duration in seconds (default 20)
    """
    endurance = get_intensity("endurance")
    stride = get_intensity("tempo")
    recovery = get_intensity("recovery")
    
    return (
        f"Easy Run + Strides ({base_duration_min}min)",
        f"""Run
- {base_duration_min - 10}m {endurance}

Strides {num_strides}x
- {stride_sec}s {stride}
- 60s {recovery} recovery

Cooldown
- 5m {endurance}""",
        "WORKOUT"
    )


def strides_distance(
    base_distance: float = 3,
    num_strides: int = 6,
    stride_meters: int = 100
) -> tuple:
    """
    Easy run with strides by distance.
    
    Args:
        base_distance: Base easy run distance
        num_strides: Number of strides (default 6)
        stride_meters: Stride distance in meters (default 100)
    """
    endurance = get_intensity("endurance")
    stride = get_intensity("tempo")
    recovery = get_intensity("recovery")
    
    base_str = format_distance(base_distance)
    cooldown_str = format_distance(0.5)
    
    return (
        f"Easy Run + Strides ({base_str})",
        f"""Run
- {base_str} {endurance}

Strides {num_strides}x
- {stride_meters}m {stride}
- 60s {recovery} recovery

Cooldown
- {cooldown_str} {endurance}""",
        "WORKOUT"
    )
