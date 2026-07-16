from pathlib import Path
import json
from ollama import chat


class ORCABrain:
	GREETING_INPUTS = {
		"hi",
		"hello",
		"hey",
		"good morning",
		"good afternoon",
		"good evening",
		"how are you",
	}

	def __init__(self):
		self.root = Path(__file__).parent.parent

		self.system_prompt = self.load_prompt()
		self.memory = self.load_memory()

		print("🧠 ORCA Brain Loaded")

	def load_prompt(self):
		prompt = self.root / "prompts" / "system_prompt.txt"

		if prompt.exists():
			return prompt.read_text(encoding="utf-8")

		return "You are ORCA."

	def load_memory(self):
		memory = self.root / "memory" / "memory.json"

		if memory.exists():
			with open(memory, "r") as f:
				return json.load(f)

		return {}

	def save_memory(self):
		memory = self.root / "memory" / "memory.json"

		with open(memory, "w") as f:
			json.dump(self.memory, f, indent=4)

	def detect_intent(self, question):
		lowered = question.lower().strip()

		if lowered in self.GREETING_INPUTS:
			return "conversation"

		if "app idea" in lowered or "idea" in lowered or "brainstorm" in lowered:
			return "idea"

		if "review" in lowered and "code" in lowered:
			return "review"

		if "debug" in lowered or "crash" in lowered or "error" in lowered or "bug" in lowered:
			return "debug"

		if "research" in lowered:
			return "research"

		if "build" in lowered or "architecture" in lowered or "requirements" in lowered:
			return "sdlc"

		if "implement" in lowered or "create" in lowered or "code" in lowered:
			return "development"

		return "conversation"

	def conversation_reply(self):
		return (
			"Hello! I'm ORCA.\n"
			"What would you like to work on today?\n\n"
			"- Build software\n"
			"- Research\n"
			"- Review code\n"
			"- Debug\n"
			"- Brainstorm\n"
			"- Continue existing project"
		)

	def idea_reply(self):
		return (
			"Great.\n"
			"Tell me about your idea.\n"
			"Don't worry if it's incomplete; we'll refine it together."
		)

	def mode_instruction(self, intent):
		instructions = {
			"sdlc": "Operate in SDLC Mode. Start with requirement analysis, then propose a phased implementation plan.",
			"development": "Operate in Development Mode. Implement requested changes clearly and pragmatically.",
			"review": "Operate in Review Mode. Prioritize bugs, regressions, risks, and missing tests.",
			"research": "Operate in Research Mode. Compare options and provide evidence-backed recommendations.",
			"debug": "Operate in Debug Mode. Diagnose root cause, validate hypotheses, and propose targeted fixes.",
		}
		return instructions.get(intent, "")

	def route(self, question):
		intent = self.detect_intent(question)

		if intent == "conversation":
			return self.conversation_reply()

		if intent == "idea":
			return self.idea_reply()

		return self.ask(question, intent)

	def ask(self, question, intent=None):
		content = question
		mode_instruction = self.mode_instruction(intent)

		if mode_instruction:
			content = f"{mode_instruction}\n\nUser request: {question}"

		response = chat(
			model="qwen3:4b",
			messages=[
				{
					"role": "system",
					"content": self.system_prompt
				},
				{
					"role": "user",
					"content": content
				}
			]
		)

		return response["message"]["content"]

	def start(self):

		print("=" * 60)
		print("ORCA AI Operating System")
		print("=" * 60)

		while True:

			question = input("\nYou : ").strip()

			if not question:
				continue

			if question.lower() in ["exit", "quit"]:

				print("Goodbye.")
				break

			answer = self.route(question)

			print("\nORCA :")
			print(answer)
