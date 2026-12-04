# 13_3 - Crew vs Flow.
#   A Crew is the team that does the work.
#   A Flow runs the whole app: it decides what happens next, and when to call a crew.
# This flow sorts each message. Support questions go to a crew; anything else gets a polite no.

from pathlib import Path
from dotenv import load_dotenv
from pydantic import BaseModel
from crewai import Agent, Task, Crew, LLM
from crewai.flow.flow import Flow, start, listen, router, or_

load_dotenv(override=True)

POLICY = (Path(__file__).parent.parent / "10_mcp" / "data" / "product_faq.txt").read_text(encoding="utf-8")
llm = LLM(model="gpt-4o-mini", temperature=0)


# Step 1 - The flow's shared state: every step can read and change it
class SupportState(BaseModel):
    message: str = ""
    kind: str = ""
    reply: str = ""


class SupportFlow(Flow[SupportState]):

    # Step 2 - Start: what kind of message is this?
    @start()
    def sort_message(self):
        answer = llm.call("Is this message a question for an electronics shop's customer support? "
                          f"Answer only yes or no.\nMessage: {self.state.message}")
        self.state.kind = "support" if "yes" in answer.lower() else "other"
        print("[sort_message]", self.state.kind)

    # Step 3 - Router: pick a path by returning a word
    @router(sort_message)
    def choose_path(self):
        return self.state.kind

    # Step 4a - A support question: hand it to a crew
    @listen("support")
    def answer_with_crew(self):
        writer = Agent(role="Support Writer", goal="Answer shop customers correctly and kindly",
                       backstory="You use only the shop policy you are given.", llm="gpt-4o-mini")
        task = Task(description=f"Policy:\n{POLICY}\nCustomer message: {self.state.message}\nReply to it.",
                    expected_output="At most 3 sentences, signed 'The Shop Team'", agent=writer)
        self.state.reply = str(Crew(agents=[writer], tasks=[task]).kickoff())

    # Step 4b - Anything else: a polite no, without calling the crew
    @listen("other")
    def say_no(self):
        self.state.reply = "Sorry, we can only help with questions about your orders and our products."

    # Step 5 - Both paths end here (or_ = "after either of these")
    @listen(or_(answer_with_crew, say_no))
    def finish(self):
        print("[finish]", self.state.reply)


# Step 6 - Two messages: one for support, one that is not
print("--- Message 1 ---")
SupportFlow().kickoff(inputs={"message": "How long is the warranty on a keyboard?"})

print("\n--- Message 2 ---")
SupportFlow().kickoff(inputs={"message": "Write me a poem about the sea."})
