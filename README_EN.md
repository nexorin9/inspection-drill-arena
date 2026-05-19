# inspection-drill-arena

Flight Inspection Response Training Arena — Simulates the questioning logic of a medical insurance bureau flight inspector or hospital accreditation reviewer, allowing hospital department staff to practice responses online and receive structured feedback, with practice records archived for management review.

## Project Overview

This project aims to help hospital department staff prepare for medical insurance flight inspections and hospital accreditation reviews by providing a simulation training environment. Core features:

- **Flight Inspection Question Bank**: Covers common scenarios in medical insurance flight inspections (fund supervision, diagnosis and treatment standards, pricing and billing, etc.)
- **Accreditation Review Question Bank**: Covers hospital management, infection control, medical record quality, nursing management, pharmacy affairs, etc.
- **Interactive Training**: Multiple question types including multiple choice, true/false, and short answer, with time-limited responses
- **Intelligent Scoring**: Keyword matching + semantic similarity scoring, with structured feedback for short answer questions
- **Archive & Statistics**: SQLite local archiving, supporting department/personal query and CSV export
- **Visualization Dashboard**: HTML dashboard displaying practice trends, department comparisons, and weak area distribution
- **Weakness Recommendations**: Analyzes historical records to identify weak areas and recommend related regulations for additional practice

## Tech Stack

- **Question Bank Generator**: Python + Faker (simulated data generation)
- **Training Engine**: TypeScript / Node.js + TypeScript + inquirer + better-sqlite3
- **Scoring Engine**: Keyword matching + semantic similarity algorithm
- **Visualization Dashboard**: HTML + Chart.js + Express API

## Quick Start

### Prerequisites

- Node.js >= 18
- Python >= 3.9

### Installation

```bash
# Install Node.js dependencies
npm install

# Install Python dependencies (optional, for generating question banks)
pip install -r requirements.txt

# Generate question banks
npm run generate-questions
npm run generate-review
```

### Usage

```bash
# Start CLI training
npm run drill

# Start API server (for dashboard use)
npm run api

# Start visualization dashboard
npm run dashboard
```

## Directory Structure

```
inspection-drill-arena/
├── README.md
├── .gitignore
├── buymeacoffee.png
├── package.json
├── tsconfig.json
├── requirements.txt
├── data/                    # Question bank JSON files
│   ├── flying_inspection_questions.json
│   └── review_questions.json
├── src/                     # TypeScript source code
│   ├── cli.ts              # CLI main entry
│   ├── question_loader.ts  # Question bank loader
│   ├── scorer.ts           # Scoring engine
│   ├── database.ts         # SQLite archive
│   ├── prompt_handler.ts   # Interactive questioning
│   ├── rich_output.ts      # Color output
│   ├── report.ts           # Statistics report
│   ├── history.ts          # History query
│   ├── api_server.ts       # Express API
│   ├── question_manager.ts # Question bank management
│   ├── weakness_analyzer.ts # Weakness analysis
│   ├── progress_tracker.ts # Progress tracking
│   └── sprint_mode.ts      # Pre-exam sprint
├── public/                  # Frontend resources
│   ├── dashboard.html      # Visualization dashboard
│   └── live_dashboard.html # Live display
└── bin/                     # CLI entry scripts
```

## Command Reference

| Command | Description |
|---------|-------------|
| `npm run drill` | Start CLI training (main flow) |
| `npm run api` | Start Express API server |
| `npm run dashboard` | Start visualization dashboard |
| `npm run generate-questions` | Generate flight inspection question bank |
| `npm run generate-review` | Generate accreditation review question bank |
| `npm run manage` | Question bank management CLI |
| `npm run history` | View practice history |
| `npm run sprint` | Pre-exam sprint mode |

## License

MIT License