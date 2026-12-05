# EXERCISE - module 17 (case study: WorldReads Library). No solution is given.
# Uses what this module taught: OpenTelemetry spans, Prometheus metrics, embedding drift,
# cost budgets, and turning traces into a fine-tuning dataset.
# Data: ../library_case/
#
# Problem 1 - spans
#   Wrap a small library assistant (find_member -> answer) in OpenTelemetry spans and send them
#   to Jaeger (as in 17_1). Add attributes: member_card, question_topic, tokens_used.
#
# Problem 2 - metrics
#   Expose library_questions_total{topic=...} and library_answer_seconds (a histogram) for
#   Prometheus (as in 17_2), and ask 10 questions. Which topic is asked most?
#
# Problem 3 - drift
#   The FAQ (library_faq.csv) is the knowledge base. LAST_MONTH questions all match it;
#   THIS_WEEK has a new topic. Measure the share of questions with no good match in each
#   week and print the ones the FAQ can't answer (as in 17_3).
#
# Problem 4 - a budget
#   The library can spend $1 a day on the assistant. With gpt-4o-mini prices, how many questions
#   is that, given your average tokens per question from Problem 1? Stop answering (with a
#   polite message) when today's spend reaches the budget.

LAST_MONTH = ["how long can I keep a book", "late fine per day", "renew online", "child card fine",
              "lost book cost", "opening hours sunday", "reserve a book", "card works at all branches"]
THIS_WEEK = ["how long can I keep a book", "book a study room for 3 hours", "study room wifi password",
             "late fine per day", "can I eat in the study room", "renew online", "cancel study room booking",
             "study room for a group of 6"]

# Problem 1 - TODO
# Problem 2 - TODO
# Problem 3 - TODO
# Problem 4 - TODO
