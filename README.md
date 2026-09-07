# Russel's DSTV Installations — website

A single-page marketing site for Russel's DSTV Installations. Static HTML, CSS
and vanilla JavaScript, with no build step and no dependencies.

## Services covered

**Home:** DStv installations, CCTV, alarms and security beams, gate motors and
electrical points.

**Business:** network points, boardroom setups, video call rooms, camera control
rooms.

**Also:** software development (websites, mobile apps, dashboards and systems).

## Contact details used on the page

| Field | Value |
| --- | --- |
| Phone / WhatsApp | 083 436 9135 |
| Email | russelsdstvinstallations@gmail.com |

These appear in the header, the contact section, the footer and the quote form.
To change them, update the visible text in `index.html` and the `PHONE` and
`EMAIL` constants near the bottom of `js/main.js`.

## Structure

```
index.html      all page content
css/styles.css  all styling, including the responsive rules
js/main.js      carousel, mobile menu, quote form
assets/         illustrations, drawn as SVG so they stay sharp at any size
```

## Running it

Open `index.html` in a browser. Nothing to install or compile.

## Publishing

Any static host works. For GitHub Pages, push this branch and enable Pages for
it in the repository settings under Settings → Pages.

## The quote form

The form does not use a server. It validates name, phone and service, then opens
either WhatsApp or the visitor's email app with the details already filled in.
Nothing is stored or transmitted by the page itself.
