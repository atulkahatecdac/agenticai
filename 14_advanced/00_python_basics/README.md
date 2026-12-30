# Module 00 – Python basics

For people who have never programmed. Each script shows one idea, in small numbered steps, and uses the course's
own shop (Asha Rao and her mouse, order 102). No API key and no AI are needed.

Run the scripts in order. Read a step, guess what it will print, then run it and check:

```bash
cd 14_advanced/00_python_basics
python 00_1_first_program.py
```

Scripts 00_1 to 00_22 and 00_24 to 00_26 need only Python itself. 00_23 also needs `pandas` and `matplotlib`, which
are in the repo's `requirements.txt` (module 01 shows how to install it).

| Script | What you learn |
|---|---|
| `00_1_first_program.py` | `print()`, notes with `#`, top to bottom |
| `00_2_variables_and_types.py` | Names for values; text, whole numbers, decimals, True/False |
| `00_3_maths.py` | `+ - * /`, whole boxes and leftovers, a bill with a discount |
| `00_4_text.py` | Joining, f-strings, tidying up, looking for a word |
| `00_5_ask_the_user.py` | `input()`, and turning text into a number |
| `00_6_decisions.py` | `if` / `elif` / `else`, `and`, `or`, `not` |
| `00_7_for_loops.py` | Do the same for every item; `range`, `break`, `continue` |
| `00_8_while_loops.py` | Repeat until done, with a limit on the tries |
| `00_9_lists.py` | Many values in order |
| `00_10_dictionaries.py` | Values with names; counting things |
| `00_11_list_of_dictionaries.py` | The shape most real data has – AI chats too |
| `00_12_tuples_and_sets.py` | A list that can't change; no repeats |
| `00_13_functions.py` | A small job with a name; `print` vs `return` |
| `00_14_functions_more.py` | Default values, inside vs outside, sorting with `lambda` |
| `00_15_modules.py` | `import`: Python's own modules, and ours (`shop_tools.py`) |
| `00_16_text_files.py` | Write, add to and read a text file |
| `00_17_csv_files.py` | Read and write a table (`data/sales.csv`) |
| `00_18_json.py` | The text format AI models and websites use |
| `00_19_errors.py` | `try` / `except`, and raising your own error |
| `00_20_classes.py` | A plan for making things of the same kind |
| `00_21_classes_that_build_on_others.py` | Reuse a class and change only what differs |
| `00_22_database.py` | Add, read, change and delete rows in SQLite |
| `00_23_tables_and_charts.py` | A first look at data with pandas, and a chart |
| `00_24_signs_you_will_see_later.py` | Type hints, docstrings and `@` lines |
| `00_25_mini_shop_helper.py` | Everything together: a shop helper without AI |
| `00_26_exercise_library.py` | Exercise on the WorldReads Library (no solution) |

The scripts write `my_notes.txt`, `mouse_sales.csv`, `order.json`, `practice.db` and `sales_chart.png` here. They are
made again on every run and are not in Git.
