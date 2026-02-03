# Intervals.icu Training Plan Sync

Sync training plans to [Intervals.icu](https://intervals.icu) with structured workout formatting that syncs to Garmin watches.

Built as a Cursor AI skill - open in Cursor and use natural language to parse and sync training plans.

## Features

- Parse training plans from PDFs or text files
- Format workouts with proper section headers for Garmin sync
- **HR zones** or **Daniels pace zones** for intensity
- Support for **miles** or **kilometers**
- Batch sync entire training blocks
- Delete and resync capabilities

## Quick Start

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/intervals-sync.git
cd intervals-sync
```

### 2. Install dependencies

```bash
pip install requests
```

### 3. Get your Intervals.icu credentials

1. Go to [intervals.icu](https://intervals.icu)
2. Navigate to **Settings > Developer**
3. Copy your **API Key**
4. Your **Athlete ID** is in your profile URL (looks like `i123456`)

### 4. Configure

Copy the example config and add your credentials:

```bash
cp config.py config.local.py
```

Edit `config.local.py`:

```python
ATHLETE_ID = "i123456"  # Your athlete ID
API_KEY = "your-api-key-here"

# Choose intensity mode: "hr" or "pace"
INTENSITY_MODE = "hr"

# Choose distance unit: "mi" or "km"
DISTANCE_UNIT = "mi"
```

### 5. Open in Cursor and sync

Open the folder in Cursor, then ask:

> "Read the training plan in plans/ and sync it to Intervals.icu. My race is on October 3rd."

## Intensity Modes

### HR Zones (default)

Uses standard 5-zone heart rate model:

| Zone | Effort |
|------|--------|
| Z1 HR | Recovery |
| Z2 HR | Endurance |
| Z3 HR | Steady State |
| Z4 HR | Tempo/Threshold |
| Z5 HR | VO2max/Intervals |

### Daniels Pace Zones

Uses Jack Daniels' Running Formula paces. Find your paces at [runsmartproject.com/calculator](https://runsmartproject.com/calculator/).

| Zone | Name | Use For |
|------|------|---------|
| E | Easy | Recovery, long runs |
| M | Marathon | Goal marathon pace |
| T | Threshold | Tempo runs, threshold work |
| I | Interval | VO2max intervals, 3-5K pace |
| R | Repetition | Speed work, strides |

To use pace zones, edit `config.local.py`:

```python
INTENSITY_MODE = "pace"
DISTANCE_UNIT = "mi"  # or "km"

# Enter your paces (per mile or per km based on DISTANCE_UNIT)
DANIELS_PACES = {
    "E": "9:00-9:30",   # Easy
    "M": "8:15",        # Marathon
    "T": "7:45",        # Threshold
    "I": "7:15",        # Interval
    "R": "6:45",        # Repetition
}
```

## Usage

### With Cursor AI (Recommended)

Just ask naturally:

> "Parse my marathon training plan and sync it starting next Monday"

> "Delete all events in June and resync weeks 5-8"

> "Add a 50K race simulation on August 15"

Cursor will ask you about your preferred intensity mode (HR or pace) and distance unit.

### Command Line

```bash
# Dry run - preview without syncing
python sync.py

# Live sync
python sync.py --live

# Sync specific weeks
python sync.py --live --weeks 1-4

# Custom start date
python sync.py --live --start 2026-05-18
```

## Workout Format

Workouts use section headers that Intervals.icu parses for Garmin sync:

### HR Zone Example

```
Warmup
- 15m Z2 HR

Intervals 5x
- 3m Z5 HR
- 3m Z1 HR recovery

Cooldown
- 15m Z2 HR
```

### Pace Zone Example

```
Warmup
- 1mi E Pace

Intervals 5x
- 0.5mi I Pace
- 90s E Pace recovery

Cooldown
- 1mi E Pace
```

### Section Types

| Section | Use For |
|---------|---------|
| `Warmup` | Easy warmup |
| `Run` | Steady effort |
| `Intervals Nx` | High intensity repeats |
| `Tempo Nx` | Threshold repeats |
| `Steady State Nx` | Aerobic repeats |
| `Cooldown` | Easy cooldown |

### Intensity Mapping

| Workout Type | RPE | HR Zone | Daniels Pace |
|--------------|-----|---------|--------------|
| Recovery | 4-5 | Z1-Z2 HR | E |
| Endurance | 5-6 | Z2 HR | E |
| Steady State | 7 | Z3 HR | M |
| Tempo | 8-9 | Z4 HR | T |
| Intervals | 10 | Z5 HR | I |
| Strides | - | Z4 HR | R |

## Project Structure

```
intervals-sync/
├── .cursorrules      # Cursor AI skill definition
├── .gitignore
├── LICENSE
├── README.md
├── config.py         # Default config (copy to config.local.py)
├── api.py            # Intervals.icu API client
├── workouts.py       # Workout templates
├── sync.py           # Main sync script
└── plans/            # Put training plans here
    └── example-plan.txt
```

## API Reference

### Create Event

```python
from api import create_event

create_event(
    date="2026-05-18",
    name="Tempo Run (3x10min)",
    description="""Warmup
- 15m Z2 HR

Tempo 3x
- 10m Z4 HR
- 5m Z1 HR recovery

Cooldown
- 15m Z2 HR""",
    category="WORKOUT"
)
```

### Delete Events

```python
from api import delete_events_in_range

count = delete_events_in_range("2026-05-01", "2026-10-31")
print(f"Deleted {count} events")
```

### Workout Templates

```python
from workouts import intervals, tempo, steady_state, endurance_run

# 5x3min intervals with 3min rest
name, desc, cat = intervals(reps=5, work_min=3, rest_min=3)

# 3x10min tempo with 5min rest
name, desc, cat = tempo(reps=3, work_min=10, rest_min=5)

# 2x30min steady state
name, desc, cat = steady_state(reps=2, work_min=30, rest_min=5)

# Distance-based intervals (uses DISTANCE_UNIT from config)
name, desc, cat = intervals_distance(reps=6, work_dist=0.5)  # 6x800m
```

## Troubleshooting

### 422 Error - Invalid date format
The API needs datetime format. The script handles this automatically.

### 400 Error - Invalid category
Use only `WORKOUT` or `NOTE` as categories.

### Workouts not syncing to Garmin
Make sure workouts have section headers (`Warmup`, `Intervals 5x`, etc.)

### Connection failed
Check that `config.local.py` exists with valid credentials.

## Contributing

PRs welcome! Please:

1. Fork the repo
2. Create a feature branch
3. Make your changes
4. Submit a PR

## License

MIT - see [LICENSE](LICENSE)

## Acknowledgments

- [Intervals.icu](https://intervals.icu) for the excellent training platform and API
- [Jack Daniels' Running Formula](https://runsmartproject.com/calculator/) for pace zone methodology
- Built for use with [Cursor](https://cursor.com) AI
