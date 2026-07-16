# ORCA Software Architecture v1.0

## 1. Vision
Project Name: ORCA (Operational Restaurant Cognitive Assistant)

Purpose:
An AI-powered restaurant operating system that manages restaurant operations through web applications, AI reasoning, automation, and business intelligence.

## 2. High-Level Architecture

```text
												USER
													|
				+-----------------+-----------------+
				|                 |                 |
				v                 v                 v
	 Business App      Admin App       Mobile App
													|
													v
									REST / WebSocket API
													|
									 FastAPI Backend
													|
			 +------------------+------------------+
			 v                  v                  v
 Authentication      Business Logic      AI Engine
			 |                  |                  |
			 v                  v                  v
 Firebase/Auth      Database Layer     ORCA Brain
			 |                  |                  |
			 +------------------+------------------+
													v
										Ollama (Qwen)
```

## 3. Project Structure

```text
D:\ORCA

apps/
		business/
		admin/
		mobile/

backend/
		api/
		services/
		models/
		middleware/
		auth/

brain/
		core.py
		memory.py
		planner.py
		decision.py
		tools.py
		learning.py

knowledge/
		inventory/
		finance/
		kitchen/
		hr/
		training/
		sop/

memory/
		restaurant/
		employee/
		history/

database/
		firebase/
		mysql/
		migrations/

frontend/
		components/
		pages/
		assets/

docs/
		architecture.md
		api.md
		database.md
		deployment.md

tests/
logs/
config/
```

## 4. Core Modules

### Brain
Responsible for AI reasoning.

Functions:
- Think
- Decide
- Plan
- Explain
- Learn

### Knowledge Engine
Stores:
- SOPs
- Restaurant rules
- Menus
- Recipes
- Training manuals
- Policies

### Memory Engine
Stores:
- Conversation history
- Restaurant history
- Employee data
- User preferences
- AI observations

### Decision Engine
Responsible for:
- Inventory decisions
- HR decisions
- Finance recommendations
- Kitchen planning
- Alerts

### Tool Engine
Allows ORCA to:
- Query Firebase
- Query MySQL
- Read PDFs
- Export Excel
- Send emails
- Generate reports

### Learning Engine
Learns from:
- User corrections
- Historical data
- Operational outcomes

## 5. Data Flow

```text
User
	|
	v
Website
	|
	v
API
	|
	v
ORCA Brain
	|
	v
Knowledge / Memory / Database
	|
	v
Qwen
	|
	v
Decision
	|
	v
Website
```

## 6. AI Principles
ORCA should:
- Never invent business data.
- Always use real database information when available.
- Explain recommendations.
- Ask for missing information instead of guessing.
- Keep audit logs for important actions.
- Separate reasoning from execution (the AI can recommend an action; your application decides whether to carry it out).

## 7. Development Phases

| Phase | Goal                    | Status       |
|------:|-------------------------|--------------|
| 1     | Development environment | Complete     |
| 2     | ORCA Brain              | In Progress  |
| 3     | Memory Engine           | Planned      |
| 4     | Knowledge Engine        | Planned      |
| 5     | Decision Engine         | Planned      |
| 6     | API Integration         | Planned      |
| 7     | Web Dashboard           | Planned      |
| 8     | AI Agents               | Planned      |
| 9     | Production Deployment   | Planned      |

## 8. Long-Term Vision
ORCA should evolve into a platform with specialized AI agents that share the same foundation but have different responsibilities.

```text
										ORCA CORE
												|
			+-----------------+-----------------+
			v                 v                 v
 Inventory AI      Kitchen AI         HR AI
			v                 v                 v
 Finance AI       Training AI     Analytics AI
												|
												v
								 Shared Memory &
								 Knowledge Base
```

Each agent uses the same underlying AI model but accesses different tools, data, and instructions.

## Recommendation
Keep this architecture document as the source of truth. Whenever you add a new module or feature, update the architecture if needed first, then write the code.
