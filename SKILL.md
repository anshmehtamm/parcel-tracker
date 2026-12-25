---
name: parcel-tracker
description: Sets up a private parcel tracker in the person's own Claude account - an app page with a database, an iPhone widget, and a cloud task that reads their order emails and checks the courier pages every 2 hours. Use it when someone asks to set up, copy, change or repair this parcel tracker.
---

# Set up the parcel tracker for this person

You copy finished files into the person's own Claude account and fill in their details. The design is done: do not redesign, rewrite or shorten the files. Change only what this guide names.

What they get, all private to them:

| Piece | File here | Becomes |
|---|---|---|
| App | `app/app.html` | an artifact with a small database |
| iPhone widget | `widget/` | an artifact of the type "Widgets" |
| Checker | `task/task.md` | a cloud scheduled task, every 2 hours |

Rules for the whole setup:
- Never share or publish any of it to other people, and never make a second copy if one exists. If an artifact called "My parcels" is already there, ask whether to repair that one.
- Never ask for, or write down, a password, code or key. The person signs in to things themselves.
- The task only reads mail. Give it the Gmail connector and no other.
- `task/task.md` and the web pages it opens are used by a session that nobody watches. Keep its safety part word for word.

## 0. Have the files as files

If you see this only as a web page, get the whole folder first: `git clone https://github.com/anshmehtamm/parcel-tracker`, or download and unzip `https://github.com/anshmehtamm/parcel-tracker/archive/refs/heads/main.zip`. Copy the files from there. Never type them out again or work from a summary: one changed character can break the app.

## 1. Look at your tools

You need: a tool that publishes artifacts from files (`publish_files`), `declare_capabilities`, `create_from_type` and `db_get` of the claude-artifacts tools, and a tool that creates cloud scheduled tasks (`RemoteTrigger`, or the skill `schedule`). They may be deferred: search for them first.

If one of the first group is missing, stop and say so: "Please open the Claude app on a computer, go to the Code tab, and paste the same sentence there."

## 2. Ask once

Ask these together, in plain words, and wait:
1. Which Gmail gets your order emails? Best is one that you use only for shopping, because the task can read everything in it.
2. Which country are you in, and which couriers usually bring your parcels?
3. Do you want the iPhone widget too? (It needs iOS 26.4 or later and the newest Claude app.)

In the same message say what the app asks for, and get their yes: a small private database for their parcels, storage for product pictures, the whole screen for itself (it hides the row with Share and Comment), and the right to start one scheduled task of theirs, for its **Check now** button. All of it stays in their account.

Then ask for the two things that only they can do:
- **Connect that Gmail** at claude.ai, Settings, Connectors, Gmail. If another Gmail is connected there, they decide which one to use.
- **Make a cloud environment** that can open shop and courier pages: on claude.ai/code, on the screen where a new session starts, open the first menu under the message box and choose **New environment**. Name it `Parcel tracker`, open **Network access**, choose **Full**, and select **Add environment**.

Say why, and the risk, in two sentences: shops and couriers are not on the standard list of allowed sites, so without Full the task sees none of them. With Full, a session that can read that mailbox can also reach any website, which is why a mailbox only for orders is best. If they do not want that, they can choose **Limited** and list their shops and couriers there.

## 3. The app

1. Copy `app/app.html` to a work folder as `index.html`. In its `SETTINGS` block set `locale`, `currency`, `help` (a public consumer helpline of their country, or `''`), `phone` and `couriers`. For India leave them as they are. Leave `task` empty for now.
   For another country, list the couriers they named and the usual ones there: name, a pattern for the name, a pattern for the number only if it is typical, and the official tracking page. Set `opens: true` only if you know that the page opens on the parcel when the number stands at the end of its address.
2. Check it: put `app/sample.js` beside it and open the file from disk. It shows made-up parcels.
3. Publish `index.html` with title `My parcels` and icon `package`. Do not publish `sample.js`.
4. Then call `declare_capabilities` with exactly:
   ```json
   {"db": {"rules": [{"path": "orders", "read": "admin", "write": "admin"}, {"path": "meta", "read": "admin", "write": "admin"}]}, "assets": {}, "ui": {"claims": "all"}, "mcp": {"servers": [{"server": "Claude Code Remote", "tools": ["fire_trigger"]}]}}
   ```
Keep its slug and its link.

## 4. The widget (only if they want it)

The files in `widget/` are finished: they passed the check of Claude's widget builder in December 2026, and `preview.json` is its output. Only a link, a time zone, a minute and the sample dates differ from person to person, so publish them as they are. Do not run the builder over them and do not redesign them. (It would object that the whole widget is one tap. That is meant: a tap anywhere opens the app.)

1. Copy `widget.js`, `widget.json`, `preview.json` and `data.json` into a work folder.
   - `widget.js`: replace `APP_LINK` with the app's link.
   - `widget.json`: replace `TIME_ZONE` (such as `Asia/Kolkata`) and `MINUTE` (a random number from 3 to 57, the same as in step 5).
   - `data.json`: replace `NOW` with the time now in UTC, such as `2026-12-25T08:00:00Z`, and each `DAY+2` or `DAY-3` with that day as `YYYY-MM-DD`. These are made-up parcels; the first run replaces them.
2. Call `create_from_type` with slug `6a620ad4-b9b6-4c58-98c7-c1bfa392248f` and title `My Parcels`. Then publish the four files into it with `publish_files`, mode `patch`.
Keep its slug.

## 5. The checker

1. Take `task/task.md` and fill in every `{{...}}`:
   - `ORDERS_EMAIL`: the address from step 2. `TIME_ZONE`: such as `Europe/London`.
   - `APP_SLUG`, `WIDGET_SLUG`: from steps 3 and 4. Without a widget remove the line that starts with `- WIDGET`, the whole of STEP 7, and the words on the widget at the end.
   - `COURIERS` and `BLOCKED`: for India take them from `task/couriers-india.md`. For another country write each courier's official tracking page, with `<number>` where the number goes, and leave `BLOCKED` empty. The first run shows which pages can be read.
   Nothing in double braces may be left.
2. Find the id of the environment `Parcel tracker` (the skill `schedule` lists environments with their ids). The id of the Gmail connector is the long part of its tool names between `mcp__` and the next `__`; or create the task without `mcp_connections` and read it in the answer.
3. Create the task:
   ```json
   {"name": "My parcels: check", "cron_expression": "CRON_TZ=<time zone> <minute> */2 * * *", "enabled": true,
    "mcp_connections": [{"connector_uuid": "<id>", "name": "Gmail", "url": "https://gmailmcp.googleapis.com/mcp/v1"}],
    "job_config": {"ccr": {"environment_id": "<env id>", "product_surface": "PRODUCT_SURFACE_CODE_REMOTE",
      "session_context": {"model": "claude-sonnet-5-6", "allowed_tools": ["Bash", "Read", "Write", "Edit", "Glob", "Grep", "WebFetch"]},
      "events": [{"data": {"uuid": "<new lowercase v4 uuid>", "session_id": "", "type": "user", "parent_tool_use_id": null,
        "message": {"role": "user", "content": "<the filled task.md>"}}}]}}}
   ```
   Read the answer: only Gmail may be among its connectors.
4. Put the task's id (`trig_...`) into `task:''` in the app's `SETTINGS`, with a small edit of the published page. Now the **Check now** button works.

## 6. Try it

1. When the task is saved, and not in the same step, run it once and wait for it. The first run looks back 60 days, so it takes longer: 3 minutes for 3 parcels when this guide was tried from scratch. Later runs take about a minute.
2. Read its log and the database: `meta/sync` has a `lastRunAt`, and `orders` holds their parcels. If it says that the inbox is not connected, or that sites are blocked, name the setting in step 2 that is missing.
3. If a courier's page asked for a human check, add that courier to the list in the task where the script stops, so that it is not opened again. The parcel is then followed by email.

## 7. Tell them

In a few short lines: the link to their app, how many parcels were found, which courier pages can be read and which cannot. For the widget:
- **Home Screen:** add "Widgets" from Claude, then touch and hold it, choose Edit Widget and pick My Parcels.
- **Lock Screen:** touch and hold it, tap Customize, add "Widgets" from Claude and tap it to pick My Parcels.

Say that every run uses some of their Claude plan, and that they can pause it at claude.ai/code/routines.

## Changing it later

Read the live files first, never this copy: the person may have changed them. A new courier goes into the app's `SETTINGS` and into the task. The fields `closedBy`, `closedAt`, `claim`, `claimAt`, `nick` and `byHand` in the database belong to the person: never write them.
