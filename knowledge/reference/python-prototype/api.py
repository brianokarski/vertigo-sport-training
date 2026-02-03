"""
Intervals.icu API Client
========================
Handles all communication with the Intervals.icu API.

API Docs: https://intervals.icu/api-docs.html
"""

import requests
from datetime import datetime, timedelta
from config import ATHLETE_ID, API_KEY, DEFAULT_TIME

BASE_URL = "https://intervals.icu/api/v1"


class ConfigError(Exception):
    """Raised when credentials are not configured."""
    pass


def get_auth():
    """Return auth tuple for API requests."""
    return ("API_KEY", API_KEY)


def check_config():
    """Verify credentials are configured."""
    if not ATHLETE_ID or not API_KEY:
        raise ConfigError(
            "Missing credentials. Please:\n"
            "1. Copy config.py to config.local.py\n"
            "2. Fill in ATHLETE_ID and API_KEY\n"
            "Or set INTERVALS_ATHLETE_ID and INTERVALS_API_KEY env vars"
        )


def test_connection() -> str:
    """
    Test API connection and return athlete name.
    
    Returns:
        Athlete name on success
        
    Raises:
        ConfigError: If credentials missing
        requests.HTTPError: If API request fails
    """
    check_config()
    
    url = f"{BASE_URL}/athlete/{ATHLETE_ID}"
    response = requests.get(url, auth=get_auth())
    response.raise_for_status()
    return response.json().get("name", ATHLETE_ID)


def create_event(
    date: str, 
    name: str, 
    description: str, 
    category: str = "WORKOUT", 
    workout_type: str = "Run"
) -> dict:
    """
    Create an event on Intervals.icu.
    
    Args:
        date: Date in YYYY-MM-DD format
        name: Workout name (e.g., "Tempo Run (3x10min)")
        description: Structured workout description with section headers
        category: WORKOUT or NOTE
        workout_type: Run, Ride, Swim, etc.
    
    Returns:
        Created event data from API
        
    Example:
        create_event(
            date="2026-05-18",
            name="Intervals",
            description='''Warmup
- 15m Z2 HR

Intervals 5x
- 3m Z5 HR
- 3m Z1 HR recovery

Cooldown
- 15m Z2 HR'''
        )
    """
    check_config()
    
    url = f"{BASE_URL}/athlete/{ATHLETE_ID}/events"
    
    # Ensure valid category
    if category not in ["WORKOUT", "NOTE"]:
        category = "NOTE"
    
    event = {
        "category": category,
        "start_date_local": f"{date}T{DEFAULT_TIME}",
        "name": name,
        "description": description,
        "type": workout_type,
        "show_on_ctl_line": True,  # Show on fitness chart
    }
    
    response = requests.post(url, json=event, auth=get_auth())
    response.raise_for_status()
    return response.json()


def get_events(start_date: str, end_date: str) -> list:
    """
    Get events in a date range.
    
    Args:
        start_date: Start date (YYYY-MM-DD)
        end_date: End date (YYYY-MM-DD)
    
    Returns:
        List of event dicts
    """
    check_config()
    
    url = f"{BASE_URL}/athlete/{ATHLETE_ID}/events"
    params = {"oldest": start_date, "newest": end_date}
    response = requests.get(url, params=params, auth=get_auth())
    response.raise_for_status()
    return response.json()


def get_event(event_id: int) -> dict:
    """Get a single event by ID."""
    check_config()
    
    url = f"{BASE_URL}/athlete/{ATHLETE_ID}/events/{event_id}"
    response = requests.get(url, auth=get_auth())
    response.raise_for_status()
    return response.json()


def delete_event(event_id: int) -> bool:
    """
    Delete an event by ID.
    
    Returns:
        True if deleted, False otherwise
    """
    check_config()
    
    url = f"{BASE_URL}/athlete/{ATHLETE_ID}/events/{event_id}"
    response = requests.delete(url, auth=get_auth())
    return response.status_code == 200


def delete_events_in_range(start_date: str, end_date: str) -> int:
    """
    Delete all events in a date range.
    
    Args:
        start_date: Start date (YYYY-MM-DD)
        end_date: End date (YYYY-MM-DD)
    
    Returns:
        Count of deleted events
    """
    events = get_events(start_date, end_date)
    deleted = 0
    for event in events:
        if delete_event(event.get("id")):
            deleted += 1
    return deleted


def date_offset(start_date: str, days: int) -> str:
    """
    Get date string offset by N days.
    
    Args:
        start_date: Base date (YYYY-MM-DD)
        days: Number of days to offset (can be negative)
    
    Returns:
        Offset date as YYYY-MM-DD string
    """
    start = datetime.strptime(start_date, "%Y-%m-%d")
    return (start + timedelta(days=days)).strftime("%Y-%m-%d")
