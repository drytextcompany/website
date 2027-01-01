# Longhand: how the daily pieces are written

The daily Longhand task reads this file before it drafts. Edit it freely: change a rule here and
the next draft follows it. Kept in source/, so it is never served on the website.

## The arrangement

- One new piece is drafted each morning, dated three days ahead, and published on its date.
  Granth does not need to approve pieces (agreed 3 October 2026), but can still edit or delete
  any draft before its date.
- Byline: Granth Hirapara.
- Every drafted piece carries `"drafted_by": "Claude"` in its header. The build ignores it. Delete
  that line when you have read and approved a piece; nothing else changes.
- To stop: tell Claude to stop, or pause the "Publish the day's Longhand piece" scheduled task.

## Who it is for

Founders, marketing heads and small-business owners in India (Ahmedabad and Gujarat first,
anywhere after that) who have to get words written and are not writers. They read on a phone.
Each piece should leave them able to do one thing better this week, and make it obvious that
we are the people to call when they would rather not.

## Voice (copy the existing pieces, not this list)

- Dry, specific, sure of itself. Short declarative sentences. One joke a section at most, and
  it should be an observation, not a pun stuck on.
- Concrete Indian examples: a dentist in Navrangpura, a mother on WhatsApp after dinner, a
  hoarding on SG Highway, a CA's LinkedIn. Rupees as `&#8377;4,800`, lakhs and crores, Indian
  comma placement (`&#8377;8,00,000`).
- British and Indian spelling: recognise, colour, programme, per cent.
- Opinions stated as opinions. Advice the reader can check by reading a draft.
- Every claim either testable or obviously an opinion.

## Hard rules

- **No dashes of any kind** as punctuation: no em dash, en dash, `&mdash;`, `&ndash;`, or a
  spaced hyphen. Use commas, full stops, colons or parentheses. Hyphens inside words
  (five-page, follow-up) are fine.
- **Never invent facts about The Dry Text Co.** No made-up clients, projects, results, quotes,
  numbers, conversations or "last month a client asked us" stories. Facts about us may only come
  from this repo: `source/site.html` (About, services, team), `source/pages/services-*.html`
  (prices), `source/work.json`, `source/mails.json`, the case studies in `source/pages/work-*.html`,
  and the Longhand pieces already written. When a piece would be better with a real story, write
  it without one.
- No invented statistics or studies. No "research shows". No market prices unless they are
  already stated in an existing piece or service page.
- Never criticise a real, named Indian brand or person. Praise is fine if it is common knowledge.
- None of the nine words from "Nine words that make every Indian brand sound the same"
  (seamless, robust, bespoke, curated, passionate, synergy, disrupt, solutions, and the
  "We don't just X, we Y" shape). Also none of: delve, elevate, unlock, unleash, navigate (except
  literally), landscape (except literally), game-changer, leverage, journey (except literally),
  "in today's fast-paced world", "let's dive in", "in conclusion", "whether you're a X or a Y".
- No exclamation marks. No emoji.
- Do not use "not X, but Y" or "It isn't X. It's Y." more than once a piece; it is the easiest
  shape to overuse.
- 650 to 1,000 words of prose. Read time on the meta line: words divided by 140, rounded.

## The shape of a piece

Copy the newest piece in `source/pages/longhand-*.html` exactly for markup. In short:

- Header JSON: `path` (`/longhand/<slug>`), `parent` (`/longhand`), `kind` (`note`), `date`,
  `author`, `drafted_by`, `crumb` (two to four words), `title_short` (the human title), `title`
  (search title, ending `| The Dry Text Co.`, under 70 characters before the pipe), `desc` (under
  160 characters), `blurb` (under 120 characters).
- File name: `source/pages/longhand-<short-slug>.html`.
- Eyebrow `Longhand &middot; <category>`. Categories so far: what things cost, cold mail,
  language, brand voice, ghostwriting, website copy, working together, words. Add new ones
  sparingly.
- `h1` ending in a full stop, a `lede` of one or two sentences, the `nt-meta` line (Granth
  Hirapara, the date written as "6 October 2026", read time), and a lowercase `note` in the
  margin.
- Three margin notes in every piece: the one in the header, one beside the prose (a `p
  class="note"` as the last child of the prose section's `.row`, after the prose `div`) and one
  beside the closing CTA (last child of that `.row`). Each is a different joke about that piece's
  subject: funny, specific, one short line, no capital letters, no dashes, curly quotes as
  entities, and never a claim about the agency that isn't true.
- One `prose` section with `h2` subheads (the first `h2` carries the id the section's
  `aria-labelledby` points to), exactly one `p class="pull"`, lists where they help.
- Two or three internal links in the prose: to Longhand pieces already published (or due
  before this piece's date), service pages, `/work` or `/contact`.
- A closing CTA section: an `h2` question and two links, `/contact` as the button and one
  relevant page as the `pen-link`.
- Curly quotes as `&ldquo;` `&rdquo;`; straight apostrophes are fine in prose.

## Topics

Pick the first unticked topic that does not repeat or overlap a published piece. Tick it
(`[x]` and the date) in the same commit as the draft. A timely topic with a window takes
priority when the draft's date falls inside that window. When fewer than five remain, add five
new ones at the bottom in the same spirit: practical, specific to writing for Indian businesses,
answerable without inventing anything about us.

Already published: what content writing costs; 27 cold mails; Gujarati or English; what brand
voice is; what a LinkedIn ghostwriter does; the About page test; how to brief a writer; what a
website costs; nine overused words.

- [x] Your homepage headline has one job (3 October 2026)
- [x] How to write a WhatsApp broadcast people don't mute (4 October 2026)
- [x] Copywriter or content writer: which one you actually need (5 October 2026)
- [x] How to give feedback on a draft, so round two is the last (6 October 2026)
- [x] How long an Instagram caption should be (7 October 2026)
- [x] Writing the Google Business Profile description, the most read paragraph you'll never think about (website copy) (8 October 2026)
- [x] Why every Diwali post looks the same, and how to write one that doesn't (social) (20 October 2026; Diwali confirmed as 8 November 2026)
- [x] How to ask a customer for a testimonial you can actually use (words) (9 October 2026)
- [x] The cold mail first line: what to write before they decide to delete (cold mail) (10 October 2026)
- [x] Do you need a tagline? (brand voice) (11 October 2026)
- [x] Hinglish in brand copy: when it works and when it's a costume (language) (12 October 2026)
- [x] Writing an FAQ page from the questions people actually ask (website copy) (13 October 2026)
- [x] Exclamation marks, and other ways copy sounds nervous (words) (15 October 2026)
- [x] Writing a product description for an Indian D2C brand (website copy) (16 October 2026)
- [x] How many revisions should a writer include, and what counts as one (working together) (17 October 2026)
- [x] Email subject lines that get opened without lying (cold mail) (18 October 2026)
- [x] Company page or founder profile: where a B2B brand should post on LinkedIn (ghostwriting) (14 October 2026)
- [x] Writing a hoarding: seven words at sixty kilometres an hour (advertising) (19 October 2026)
- [x] The Contact page: the last page before money, and the least written (website copy) (21 October 2026)
- [x] How to write a job post that good people answer (words) (22 October 2026)
- [x] Writing a case study when the client won't let you name them (working together) (23 October 2026)
- [x] Should your website show prices? (what things cost) (25 October 2026)
- [x] Brochures: does anyone read them, and what to put in the one they do (words) (26 October 2026)
- [x] Writing for doctors, lawyers and CAs without sounding like a pamphlet (words) (27 October 2026)
- [x] The small words on a website: buttons, error messages, empty states (website copy) (28 October 2026)
- [x] Writing a price increase message customers don't leave over (words) (24 October 2026)
- [x] The menu is copy: writing a cafe or restaurant menu people order from (words) (29 October 2026)
- [x] A company profile for a tender or vendor registration, without the mission statement (words) (30 October 2026)
- [x] Writing an event invitation people actually turn up to: the launch, the seminar, the webinar (words) (31 October 2026)
- [x] The back of the pack: what to write on the box after the ingredients (words) (1 November 2026)
- [x] The WhatsApp Business away message and quick replies, written so they don't sound like a machine (words) (2 November 2026)
- [x] The line under your name on LinkedIn: what a founder's headline should say (ghostwriting) (5 November 2026)
- [x] Writing a Reel script: the first two seconds, and what to say in the rest (social) (6 November 2026)
- [x] Naming your service packages so customers can tell them apart (website copy) (7 November 2026)
- [x] Writing an apology to a customer when you got it wrong (words) (8 November 2026)
- [x] Following up on a quote after the silence, without sounding desperate (words) (11 November 2026)
- [x] Replying to Google reviews, the kind ones and the angry ones (words) (3 November 2026)
- [x] The service page: what to put on it when everyone offers the same service (website copy) (4 November 2026)
- [x] The cover note on a quotation: the lines above the price (words) (13 November 2026)
- [x] A founder's LinkedIn post when there is nothing to announce (ghostwriting) (15 November 2026)
- [x] Payment reminders that get the invoice paid without souring the client (words) (16 November 2026)
- [x] Writing a press release a local reporter will actually use (words) (17 November 2026)
- [x] The sale post: announcing a discount without "hurry, limited period" (social) (19 November 2026)
- [x] The WhatsApp catalogue: product names and the two lines under each (website copy) (23 November 2026)
- [x] The founder bio for a speaker introduction, a panel or a press note (words) (26 November 2026)
- [x] The Instagram bio: 150 characters that say what you sell and where (social) (28 November 2026)
- [x] Asking a happy client for a referral without making it awkward (words) (29 November 2026)
- [x] Order confirmations and delivery updates customers actually read (words) (30 November 2026)
- [x] The notices on a clinic or shop wall: what people read while they wait (words) (9 November 2026)
- [x] A one-page business summary for a bank loan or an investor meeting (words) (10 November 2026)
- [x] The out-of-stock and "back soon" message: what to tell customers when you cannot deliver (words) (12 November 2026)
- [x] A small search or Instagram ad: the headline and the one line under it (advertising) (14 November 2026)
- [x] A YouTube video title and description for a business channel, so the right people find it (social) (18 November 2026)
- [x] The visiting card: what to print on the front, the back, and what to leave off (words) (20 November 2026)
- [x] Writing a newsletter for a small business that customers open past the third issue (words) (21 November 2026)
- [x] Replying to "price?" in your Instagram and WhatsApp messages (words) (22 November 2026)
- [x] The two lines under your link on Google: writing a meta description (website copy) (24 November 2026)
- [x] Telling customers you have moved, changed your timings or shut for a holiday (words) (25 November 2026)
- [x] Writing a property listing without "luxurious" and "world-class" (words) (27 November 2026)
- [x] The team page: short staff bios people actually read (website copy) (1 December 2026)
- [x] The IVR and the hold message: the words people hear when they call you (words) (2 December 2026)
- [x] Writing an admissions notice for a school or coaching class (words) (3 December 2026)
- [x] The email signature and the out-of-office reply (words) (4 December 2026)
- [x] The scope section of a proposal, written so nobody argues about it later (working together) (5 December 2026)
- [x] Care labels and instructions: the small print customers actually follow (words) (6 December 2026)
- [x] The "How it works" section: three steps that make a service feel easy to buy (website copy) (7 December 2026)
- [x] A New Year message to clients that is not a greeting card (words) (30 December 2026)
- [x] A returns and refund policy customers can understand before they buy (website copy) (8 December 2026)
- [x] The welcome mail a new client gets after they say yes (working together) (9 December 2026)
- [x] The thank-you message after a first order, a first visit or a first meeting (words) (10 December 2026)
- [x] The shop sign: what goes above the shutter besides the name (advertising) (11 December 2026)
- [x] A WhatsApp group description and pinned rules for a customer community (words) (12 December 2026)
- [x] Saying no to a client or a job without burning the bridge (working together) (13 December 2026)
- [x] The appointment reminder for a clinic, a salon or a service visit, so people turn up (words) (14 December 2026)
- [x] Writing a gift hamper or corporate gifting note that doesn't read like a catalogue (words) (15 December 2026)
- [x] Telling existing customers you have renamed or rebranded, so they don't think you've been sold (words) (16 December 2026)
- [x] The notice that goes out when your website, app or phone line is down (words) (17 December 2026)
- [x] The lines at the bottom of a bill or receipt, under the total (words) (18 December 2026)
- [x] The "Why choose us" section, written without trusted, quality and experience (website copy) (19 December 2026)
- [x] Alt text and image captions on a business website: what to write for a photo (website copy) (20 December 2026)
- [x] A customer feedback form with questions people will actually answer (words) (31 December 2026)
- [x] The franchise or dealership enquiry page: what to tell someone who wants to open one (website copy) (21 December 2026)
- [x] The WhatsApp message to a customer you haven't heard from in a year (words) (22 December 2026)
- [x] The stall at an exhibition or trade fair: the banner, the standee and the handout (advertising) (23 December 2026)
- [x] A cancellation and rescheduling policy for a clinic, a class or a salon (words) (24 December 2026)
- [x] The landing page an ad sends people to: what goes on it, and what to leave off (website copy) (25 December 2026)
- [x] Briefing a designer or a printer, so the artwork comes back right the first time (working together) (26 December 2026)
- [x] The price list: a rate card people can read without calling you (words) (27 December 2026)
- [x] Writing to a supplier who got it wrong, so that it gets fixed (words) (28 December 2026)
- [x] The renewal message: telling a customer their plan is about to end (words) (29 December 2026)
- [x] One hour on 1 January: read every word your business shows a customer (words) (1 January 2027)
- [x] The size guide: helping someone buy clothes, shoes or furniture they can't touch (website copy) (3 January 2027)
- [x] The mail after a meeting: what was decided, who does what, and by when (working together) (4 January 2027)
- [ ] A notice to your own staff about a new rule, written so they follow it (words)
- [ ] The voice note: what to say in one minute, and when to type it instead (words)
- [ ] The comparison table: showing two of your own products side by side so people can pick (website copy)
- [ ] Signs inside a shop, a clinic or an office, so nobody has to ask the way (words)
- [ ] The estimate for a repair or a small job: saying what it covers before the work starts (words)
- [ ] The product launch message to existing customers, before the public post (words)
- [ ] The warranty card: what is covered, for how long, and who to call (words)
- [ ] Handing a customer over to a new person when someone leaves your team (working together)
- [ ] The pre-order page: asking for money now for something that arrives later (website copy)
