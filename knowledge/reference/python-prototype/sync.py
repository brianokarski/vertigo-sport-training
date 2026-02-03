#!/usr/bin/env python3
"""
Training Plan Sync
==================
Main script for syncing training plans to Intervals.icu.

Usage:
    python sync.py                          # Dry run, show example week
    python sync.py --live                   # Sync all weeks
    python sync.py --live --weeks=1-4       # Sync specific weeks
    python sync.py --live --start=2026-05-18  # Custom start date
    python sync.py --delete 2026-05-01 2026-10-31  # Delete events in range
"""

import sys
from datetime import datetime, timedelta

from api import (
    test_connection, create_event, delete_events_in_range, 
    date_offset, ConfigError
)
from workouts import (
    rest_day, recovery_run, endurance_run, 
    intervals, tempo, steady_state, long_run,
    race_simulation, race_day
)


# ============================================================
# DEFINE YOUR TRAINING PLAN HERE
# ============================================================
# 
# Each week is a list of (day_offset, name, description, category)
# day_offset: 0=Monday, 1=Tuesday, 2=Wednesday, 3=Thursday, 
#             4=Friday, 5=Saturday, 6=Sunday
#
# Use the workout functions from workouts.py:
#   rest_day()
#   recovery_run(duration_min)
#   endurance_run(duration_min)
#   intervals(reps, work_min, rest_min)
#   tempo(reps, work_min, rest_min)
#   steady_state(reps, work_min, rest_min)
#   long_run(duration_min)
#   race_simulation(name, duration_min)
#   race_day(name, notes)

def get_plan() -> dict:
    """
    Return the training plan as a dict of week_num -> list of workouts.
    
    Customize this function for your specific training plan.
    Ask Cursor AI to help parse your plan and fill this in.
    """
    return {
        # EXAMPLE: 4-week 10K plan
        # Replace with your actual plan
        
        1: [
            (0, *rest_day()),
            (1, *endurance_run(45)),
            (2, *recovery_run(30)),
            (3, *intervals(5, 3, 3)),
            (4, *rest_day()),
            (5, *endurance_run(60)),
            (6, *endurance_run(45)),
        ],
        2: [
            (0, *rest_day()),
            (1, *tempo(3, 8, 4)),
            (2, *recovery_run(30)),
            (3, *intervals(4, 3, 3)),
            (4, *rest_day()),
            (5, *long_run(75)),
            (6, *endurance_run(45)),
        ],
        3: [
            (0, *rest_day()),
            (1, *tempo(3, 10, 5)),
            (2, *recovery_run(30)),
            (3, *intervals(5, 3, 3)),
            (4, *rest_day()),
            (5, *long_run(90)),
            (6, *recovery_run(30)),
        ],
        4: [
            (0, *rest_day()),
            (1, *endurance_run(30)),
            (2, *recovery_run(20)),
            (3, *endurance_run(20)),
            (4, *rest_day()),
            (5, *race_day("Race Day - 10K", "Trust your training!")),
            (6, *rest_day()),
        ],
    }


# ============================================================
# SYNC LOGIC - No need to modify below this line
# ============================================================

def sync_week(week_num: int, start_monday: str, plan: dict, dry_run: bool = True) -> int:
    """Sync a single week of the plan."""
    workouts = plan.get(week_num, [])
    if not workouts:
        print(f"  Week {week_num} not found in plan")
        return 0
    
    week_offset = (week_num - 1) * 7
    week_start = date_offset(start_monday, week_offset)
    
    count = 0
    for day_offset, name, description, category in workouts:
        workout_date = date_offset(week_start, day_offset)
        day_name = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][day_offset]
        
        if dry_run:
            print(f"  {day_name} {workout_date}: {name}")
        else:
            create_event(
                workout_date, 
                name, 
                f"Week {week_num}\n\n{description}", 
                category
            )
            print(f"  {day_name} {workout_date}: {name}")
        count += 1
    
    return count


def sync_plan(start_monday: str, weeks: list = None, dry_run: bool = True):
    """Sync the full training plan."""
    plan = get_plan()
    
    if weeks is None:
        weeks = sorted(plan.keys())
    
    print(f"\n{'='*50}")
    print(f"Training Plan Sync")
    print(f"{'='*50}")
    print(f"Start: {start_monday}")
    print(f"Weeks: {weeks}")
    print(f"Mode: {'DRY RUN' if dry_run else 'LIVE'}")
    print(f"{'='*50}\n")
    
    total = 0
    for week_num in weeks:
        print(f"Week {week_num}:")
        count = sync_week(week_num, start_monday, plan, dry_run)
        total += count
        print()
    
    print(f"{'='*50}")
    if dry_run:
        print(f"DRY RUN - would create {total} events")
        print(f"\nTo sync for real, run:")
        print(f"  python sync.py --live --start={start_monday}")
    else:
        print(f"Created {total} events!")
    print(f"{'='*50}\n")


def show_example_format():
    """Show example workout format."""
    print("\nExample workout formats:")
    print("-" * 40)
    
    examples = [
        intervals(5, 3, 3),
        tempo(3, 10, 5),
        steady_state(2, 20, 5),
    ]
    
    for name, desc, _ in examples:
        print(f"\n{name}:")
        print(desc)


def main():
    # Parse arguments
    args = sys.argv[1:]
    
    # Handle delete command
    if "--delete" in args:
        idx = args.index("--delete")
        if idx + 2 < len(args):
            start = args[idx + 1]
            end = args[idx + 2]
            try:
                name = test_connection()
                print(f"Connected as: {name}")
                print(f"Deleting events from {start} to {end}...")
                count = delete_events_in_range(start, end)
                print(f"Deleted {count} events")
            except ConfigError as e:
                print(f"Error: {e}")
            return
        else:
            print("Usage: python sync.py --delete START_DATE END_DATE")
            return
    
    dry_run = "--live" not in args
    
    # Default start date (next Monday)
    today = datetime.now().date()
    days_until_monday = (7 - today.weekday()) % 7 or 7
    default_start = (today + timedelta(days=days_until_monday)).strftime("%Y-%m-%d")
    
    start_date = default_start
    weeks = None
    
    for arg in args:
        if arg.startswith("--start="):
            start_date = arg.replace("--start=", "")
        elif arg.startswith("--weeks="):
            week_range = arg.replace("--weeks=", "")
            if "-" in week_range:
                start_w, end_w = week_range.split("-")
                weeks = list(range(int(start_w), int(end_w) + 1))
            else:
                weeks = [int(week_range)]
    
    # Test connection
    try:
        name = test_connection()
        print(f"Connected as: {name}")
    except ConfigError as e:
        print(f"Configuration Error:\n{e}")
        return
    except Exception as e:
        print(f"Connection failed: {e}")
        return
    
    # Show format example on dry run
    if dry_run:
        show_example_format()
    
    # Sync
    sync_plan(start_date, weeks, dry_run)


if __name__ == "__main__":
    main()
