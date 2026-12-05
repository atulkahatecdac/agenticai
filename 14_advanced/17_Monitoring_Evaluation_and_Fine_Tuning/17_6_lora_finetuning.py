# Fine-tuning cheaply with LoRA.
# We teach a small model (DistilBERT) to label sentences as negative, neutral or positive.
# LoRA freezes the model and trains only a few small extra parts - under 2% of the weights.
# Runs on a normal laptop CPU in a few minutes. No API key.

import os
import pandas as pd
import torch
from datasets import Dataset
from peft import LoraConfig, TaskType, get_peft_model
from transformers import AutoModelForSequenceClassification, AutoTokenizer, Trainer, TrainingArguments, DataCollatorWithPadding

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LABELS = ["negative", "neutral", "positive"]
TEST_SENTENCES = [
    "The instructor explained every concept clearly and answered all my questions.",
    "I found the assignments confusing and the deadlines unreasonable.",
    "The course consists of eight modules delivered over six weeks.",
]

# Step 1: Load 900 labelled sentences
df = pd.read_csv(os.path.join(BASE_DIR, "data", "sentiment_data.csv"))
df["label"] = df["sentiment"].str.lower().map(LABELS.index)
data = Dataset.from_pandas(df[["text", "label"]]).train_test_split(test_size=0.2, seed=42)

# Step 2: Load the small base model and its tokenizer
tokenizer = AutoTokenizer.from_pretrained("distilbert-base-uncased")
model = AutoModelForSequenceClassification.from_pretrained("distilbert-base-uncased", num_labels=3)
data = data.map(lambda batch: tokenizer(batch["text"], truncation=True), batched=True)


# Step 3: A small helper: what does the model say about our test sentences?
def show_predictions(title):
    print("\n" + title)
    for sentence in TEST_SENTENCES:
        inputs = tokenizer(sentence, return_tensors="pt")
        with torch.no_grad():
            label = LABELS[int(model(**inputs).logits.argmax())]
        print(f"  {label:>8}  {sentence}")

show_predictions("Before training (guesses):")

# Step 4: Add LoRA: freeze the model, add small trainable parts
lora_config = LoraConfig(
    task_type=TaskType.SEQ_CLS,
    r=8,                                   # size of the small parts
    lora_alpha=16,
    target_modules=["q_lin", "v_lin"],     # which layers get them
)
model = get_peft_model(model, lora_config)
model.print_trainable_parameters()

# Step 5: Train
trainer = Trainer(
    model=model,
    args=TrainingArguments(output_dir=os.path.join(BASE_DIR, "_lora_scratch"), num_train_epochs=3,
                           learning_rate=1e-3, per_device_train_batch_size=16,
                           save_strategy="no", report_to="none"),
    train_dataset=data["train"],
    eval_dataset=data["test"],
    data_collator=DataCollatorWithPadding(tokenizer),
)
trainer.train()

show_predictions("After training:")

# Step 6: Save only the small LoRA parts (a few MB, not the whole model)
model.save_pretrained(os.path.join(BASE_DIR, "lora_sentiment_adapter"))
print("\nSaved the adapter to lora_sentiment_adapter/")
