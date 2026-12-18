# Daytrip · product and milestones

Daytrip is a single-person food and everyday planning app for adults. It opens on the selected day. The original Blender collection lives under **Explore desk**. All core tasks are available with ordinary controls, including when 3D and motion are disabled.

## Milestones

| Milestone | Available | Limits |
| --- | --- | --- |
| M2 · One day | One event stream, local dates, new Today screen, quick food notes, shared week and month navigation, saved plans and logbook. Existing v1 and v2 data can migrate. | Calendar marks show presence by type. No scores or weight trend. |
| M4 · Food | Local ingredient lookup, editable menu examples, Monte Carlo ranges for three nutrients, correction history, experimental question selection, comparison lab, food imports, on-device photo label and barcode reading. | Small static reference set. No meal-image recognition or remote API. Portions in evaluation are synthetic. |
| M4b · Plans and journal | Weekly menu by slot, grocery grouping, scale and swap, movement and rest options with feedback, body and sleep check-ins, typed and ink pages, optional photos, voice, stickers and links. | Body notes remain qualitative. There are no calorie budgets, weight-loss targets, exercise offsets, automated progression or expenditure estimates. Physical Pencil validation remains open. |
| M10 · Native prototype | Capacitor project generator, Swift bridge for reviewing workouts and sleep and writing one confirmed sleep interval, local reminder, separate WidgetKit source. | Needs Xcode, signing, a widget extension target, permission tests and a review of storage on a real device. No steps, weight, background sync, or store distribution. |

## Everyday paths

| Intent | Path |
| --- | --- |
| Start quickly | Confirm adult status → Today → type a note → Add. Choose Settings → Save on this device before reloading if you want to keep the session. |
| Record a planned meal | Today → On the menu → plus. The saved moment appears immediately in Food, Your day and Calendar. |
| Look at a recipe | Food → enter a name → choose an optional match → review ingredients and provenance. Show ranges is opt-in. Skipping the correction is always possible. |
| Prepare a week | Food → Plan the week → choose preference and slot → swap individual ideas → Add week to plan → Add missing groceries. Open the pantry to check off items. |
| Eat out | Food → Menu helper → paste menu names → select ingredients and preferences → compare. Confirm preparation and dietary requirements with the venue. |
| Exchange recommendations | Our table → Make a card → review it → Share card. Friends can paste it in Receive card and edit before saving. No contact list or public timeline. |
| Plan movement | Move & Body → choose intention, time and equipment → Add to plan. Feedback is optional and uses this activity alone. Rest can be logged directly. |
| Journal | Journal → Open journal → choose a date → link an entry → type, draw, add photos or choose a sticker → Save page. Use the page arrows to turn pages. |
| Need a break | Support, Grounding and Low energy remain available. Logbook can pause history review. Plans stay accessible. |

## Art and interaction

Fraunces headings, DM Sans controls, quiet paper surfaces and silver, ceramic and rose accents carry between the day and the desk. The plate opens a rotatable model. The gym bag leads to movement, and the basket opens the food library. Use the clock, date, arrow keys, gestures or the command palette to travel the open desk. A pet never loses health, affection or artwork. Progress and play do not depend on food choices, body changes, workouts or consecutive days.

The systems lab distinguishes the deployed local store and rendering code from hypothetical cloud architecture. The food lab presents implemented retrieval and simulation separately from synthetic test cases. The only inputs from saved notes used by the food lab are structured answers to the optional ingredient question. No personal entries train the navigation game or the documentation search.
