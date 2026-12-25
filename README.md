# Parcel tracker, run by Claude

Claude reads your order emails, checks the courier's page every 2 hours, and keeps an app and an iPhone widget up to date. It lives in your own Claude account. No server, no App Store.

![The app and the widget](pictures/app-and-widget.png)

## Get your own

1. Open the Claude app on your computer and go to the **Code** tab.
2. Paste this:

```text
Set up the parcel tracker from https://github.com/anshmehtamm/parcel-tracker for me. Clone it, read SKILL.md and follow it.
```

Did somebody send you the folder instead? Unzip it, open it in the **Code** tab, and say: *Set up this parcel tracker for me. Read SKILL.md and follow it.*

Claude asks you a few questions and builds your copy. Two things only you can do, and Claude explains both: connect your Gmail, and make a cloud environment that may open shop and courier pages.

## What you need

- A Claude plan with cloud scheduled tasks: Pro, Max, Ultra, Team or Enterprise. Every check uses a little of your plan.
- A Gmail that gets your order emails. Best is one that you use only for shopping.
- For the widget: an iPhone or iPad with iOS 26.4 or later and the newest Claude app.

To look first, download this folder and open `app/app.html` in a browser. It shows made-up parcels.

## What it does

- Finds your orders from any shop. Food delivery and groceries are left out.
- Hunts for the tracking number in the emails and on the shop's page, and asks you only when it cannot find it.
- Opens the courier's own page in a real browser and reads where the parcel is.
- Sends a notification when a parcel is out for delivery, has arrived or has a problem.
- Writes the message to the shop for you when something is late or missing.

![The sky is the status: blue on the way, gold today, coral late, green arrived](pictures/sky-is-the-status.png)

## What it does not do

- It never signs in, pays, or gets around an "are you human" check. Parcels of couriers that ask for one are followed by email.
- It was made and used in India. For another country Claude fills in your couriers during the setup. Some of their pages may refuse a cloud browser, and I have not tried them.

## Privacy

- Everything is private in your own Claude account. Nothing is sent to whoever made this.
- The task can read the whole mailbox that you give it, and it can open any website. That is why a mailbox only for orders is best.
- Do not share the link of your app: it shows your orders.

## What is inside

| File | What it is |
|---|---|
| `SKILL.md` | the steps that your Claude follows |
| `app/app.html` | the app. Couriers, language and currency are in one `SETTINGS` block |
| `widget/` | the iPhone widget |
| `task/task.md` | what Claude does every 2 hours, in plain English |
| `task/couriers-india.md` | the courier pages in India that work, and those that do not |

![How it works](pictures/how-it-works.png)

MIT licence. Icons by [Phosphor](https://phosphoricons.com), MIT licence.
