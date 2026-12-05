# A callback is your own function that LangChain calls when something happens,
# for example when the model starts or finishes. Use it to log, time or count.

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_community.callbacks import get_openai_callback

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
prompt = ChatPromptTemplate.from_template("You are a shop support agent. Answer in one sentence: {question}")
chain = prompt | llm | StrOutputParser()


# Step 1: our own callback - print a line when the model starts and finishes
class StepLogger(BaseCallbackHandler):
    def on_llm_start(self, serialized, prompts, **kwargs):
        print("[model started] prompt:", prompts[0])

    def on_llm_end(self, response, **kwargs):
        print("[model finished] tokens:", response.llm_output["token_usage"]["total_tokens"])

print("--- 1. Watch each step ---")
answer = chain.invoke({"question": "Can I return a mouse?"}, config={"callbacks": [StepLogger()]})
print("Answer:", answer)

# Step 2: a ready-made callback - count tokens and cost over several calls
print("\n--- 2. Count tokens and cost ---")
with get_openai_callback() as counter:
    chain.invoke({"question": "Do you deliver on Sundays?"})
    chain.invoke({"question": "Can I pay in EMIs?"})
print("Calls:", counter.successful_requests, " Tokens:", counter.total_tokens, f" Cost: ${counter.total_cost:.6f}")
