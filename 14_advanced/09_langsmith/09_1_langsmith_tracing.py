# Step 1 - Basic LangSmith tracing.
#
# With LANGSMITH_TRACING=true in .env, every LangChain call is recorded in
# LangSmith. @traceable records a Python function of our own as well.

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langsmith import traceable
from langchain_core.tracers.langchain import wait_for_all_tracers

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)

# Automatic tracing: a normal invoke() is recorded, nothing to add
response = llm.invoke("Explain comprehensive car insurance in one sentence.")
print("LLM answer:", response.content)


# Trace a function written by us
@traceable(name="insurance_question_preparation")
def prepare_question(question):
    cleaned = question.strip()
    return {"question": cleaned, "length": len(cleaned)}


print(prepare_question("  Is windscreen damage covered?  "))

# Wait until the traces have been sent to LangSmith
wait_for_all_tracers()
print("\nOpen LangSmith -> Tracing -> your project (LANGSMITH_PROJECT in .env)")
