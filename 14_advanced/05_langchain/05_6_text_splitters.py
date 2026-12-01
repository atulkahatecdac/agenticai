# Two ways to cut text into chunks:
#   1. by size     - every ~150 characters, whatever the topic
#   2. by meaning  - wherever the topic changes
# The text below has three unrelated topics, so you can see where each one cuts.

from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_experimental.text_splitter import SemanticChunker
from langchain_huggingface import HuggingFaceEmbeddings

text = (
    "Photosynthesis is how plants turn sunlight into energy. Chlorophyll in the "
    "leaves absorbs the light. The process makes glucose and releases oxygen. "
    "The stock market fell today after new inflation data. Tech stocks led the "
    "decline. Analysts expect interest rates to rise next month. "
    "To cook pasta, boil salted water first. Cook the pasta for about nine "
    "minutes. Toss it with olive oil, garlic and basil."
)

# 1. Cut by size
print("--- 1. By size (150 characters) ---")
splitter = RecursiveCharacterTextSplitter(chunk_size=150, chunk_overlap=20)
for chunk in splitter.split_text(text):
    print("  *", chunk)

# 2. Cut by meaning
print("\n--- 2. By meaning ---")
embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
splitter = SemanticChunker(embeddings, breakpoint_threshold_type="standard_deviation",
                           breakpoint_threshold_amount=0.7)
for chunk in splitter.split_text(text):
    print("  *", chunk)
