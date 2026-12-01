# A callback is your own function that LangChain calls when something happens:
# for example when the model starts, or when it finishes.
# Use it to log, time or count what your app does.

from dotenv import load_dotenv
from langchain_openai import ChatOpenAI
from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_community.callbacks import get_openai_callback

load_dotenv(override=True)

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
prompt = ChatPromptTemplate.from_template("Answer in one sentence: {question}")
chain = prompt | llm | StrOutputParser()


# 1. Our own callback: print a line at each step
print("--- 1. Watch each step ---")
class StepLogger(BaseCallbackHandler):
    def on_llm_start(self, serialized, prompts, **kwargs):
        print("[model started] prompt:", prompts[0])

    def on_llm_end(self, response, **kwargs):
        print("[model finished]")

answer = chain.invoke({"question": "What is a p-value?"}, config={"callbacks": [StepLogger()]})
print("Answer:", answer)

# 2. A ready-made callback: count tokens and cost
print("\n--- 2. Count tokens and cost ---")
with get_openai_callback() as counter:
    chain.invoke({"question": "What is linear regression?"})
    chain.invoke({"question": "What is a confidence interval?"})

print("Tokens used:", counter.total_tokens)
print(f"Cost: ${counter.total_cost:.6f}")
