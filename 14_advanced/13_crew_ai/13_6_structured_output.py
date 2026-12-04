# 13_6 - Handing work on in a fixed shape.
# The Case Checker must return a CaseDecision (checked fields), not free text.
# Our code reads the fields and picks the next step; the writer gets exactly what it needs.

from dotenv import load_dotenv
from pydantic import BaseModel
from crewai import Agent, Task, Crew

load_dotenv(override=True)

# The facts for Asha's case (from shop.db and the policy in module 10)
FACTS = ("Customer: Asha Rao. Order 102: Mouse, Rs. 799, delivered 2026-11-20. "
         "Mouse policy: return period 7 days, warranty 6 months from delivery. Today is 2026-12-04. "
         "Problem: the mouse stopped working.")


# Step 1 - The shape we want back
class CaseDecision(BaseModel):
    customer: str
    product: str
    can_return: bool        # still inside the return period?
    under_warranty: bool    # still inside the warranty?
    action: str             # "refund", "replacement" or "none"


# Step 2 - The checker must fill that shape (output_pydantic)
checker = Agent(role="Case Checker", goal="Check a support case against the policy",
                backstory="You work out dates carefully and use only the facts you are given.",
                llm="gpt-4o-mini")
check_task = Task(description=f"{FACTS}\nDecide what the shop should do. "
                              "action must be one word: refund, replacement or none.",
                  expected_output="A CaseDecision", agent=checker, output_pydantic=CaseDecision)
Crew(agents=[checker], tasks=[check_task]).kickoff()

# Step 3 - Our code reads real fields: no text to pick apart
decision = check_task.output.pydantic
print(decision.model_dump_json(indent=2))

if decision.action == "none":
    print("\nNothing to offer: pass the case to a person.")
else:
    # Step 4 - The writer gets the fields it needs
    writer = Agent(role="Reply Writer", goal="Write short, friendly replies to customers",
                   backstory="You use only the facts you are given.", llm="gpt-4o-mini")
    reply_task = Task(description=f"Write to {decision.customer} about the {decision.product}. "
                                  f"We offer: {decision.action}. Return period over: {not decision.can_return}.",
                      expected_output="At most 3 sentences, signed 'The Shop Team'", agent=writer)
    print("\n" + str(Crew(agents=[writer], tasks=[reply_task]).kickoff()))
