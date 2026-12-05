# Cost per call, budget per user.
# Every LLM reply says how many tokens it used. A callback turns that into money,
# adds it up per user, warns at 80%, and we refuse the next call at 100%.
# The budgets are tiny on purpose, so the free user runs out quickly.

from dotenv import load_dotenv
from langchain_core.callbacks import BaseCallbackHandler
from langchain_openai import ChatOpenAI

load_dotenv(override=True)

PRICE_IN, PRICE_OUT = 0.15, 0.60                 # gpt-4o-mini, $ per 1 million tokens
BUDGET = {"free": 0.0004, "pro": 0.05}           # $ per user per day
spent = {"asha": 0.0, "ravi": 0.00030}           # ravi already spent some today


# Step 1: A callback that prices every call and adds it to the user's total
class CostTracker(BaseCallbackHandler):
    def on_chat_model_start(self, serialized, messages, *, metadata=None, **kwargs):
        self.user, self.plan = metadata["user"], metadata["plan"]      # who is calling

    def on_llm_end(self, response, **kwargs):
        usage = response.generations[0][0].message.usage_metadata
        cost = (usage["input_tokens"] * PRICE_IN + usage["output_tokens"] * PRICE_OUT) / 1_000_000
        before = spent[self.user]
        spent[self.user] += cost
        if before < 0.8 * BUDGET[self.plan] <= spent[self.user]:
            print(f"   ALERT: {self.user} has used 80% of today's budget")


llm = ChatOpenAI(model="gpt-4o-mini", temperature=0, callbacks=[CostTracker()])


# Step 2: Check the budget BEFORE calling the LLM, so an over-budget call never happens
def ask(user, plan, question):
    if spent[user] >= BUDGET[plan]:
        return f"REFUSED - {user} has used today's ${BUDGET[plan]} budget"
    reply = llm.invoke(question, config={"metadata": {"user": user, "plan": plan}})
    return reply.content[:70] + "..."


# Step 3: Some traffic from two users
traffic = [
    ("asha", "pro", "In two sentences, what is a context window?"),
    ("ravi", "free", "Explain RAG in three sentences."),
    ("ravi", "free", "Give one example of RAG used by a bank."),
    ("asha", "pro", "List three uses of embeddings."),
    ("ravi", "free", "Give one example of RAG used by a school."),
]
for user, plan, question in traffic:
    print(f"[{user}/{plan}] {question}")
    print("   ->", ask(user, plan, question))

# Step 4: What each user spent
print()
for user, total in spent.items():
    print(f"{user}: ${total:.6f}")
