# Project

Aalto Healthtech is a student-led community website for events, opportunities and collaboration across health and technology. The prototype runs locally and has a public static demo.

## Pages

| Page | Features |
| --- | --- |
| [Home](site/index.html) | Interactive neural hero on desktop and a mobile hero that fills the initial view beneath the navbar with its own decorative vascular artwork, an About introduction pairing a networking dinner photograph with the community mission and five discipline examples, a row of placeholder sponsor logos aligned with Events, an events section with three stacked event category links beside the static Next Up referral and framed artwork on wide screens, and a Get involved section with a steady red ECG trace with a highlight sweeping over it every three seconds and links to volunteer roles, community options and LinkedIn |
| [Events](site/events.html) | Next Up, upcoming events and past events. On load, past dates move to the archive using the Helsinki calendar date and the first remaining event moves to Next Up. Hackathons, Excursions, After Hours and Networking Events filter the two lists below Next Up. The `type` query parameter links to a category. The scan stays with its event when archived. Upcoming registration links open the contact form with the event prefilled. |
| [Careers](site/careers.html) | A job board with combined free-text, type and location filters above a responsive grid of sample internships, full-time, thesis and research cards. Application links go to the organisations’ careers sites. |
| [About us](site/about.html) | Mission, activities, community and a board section with portraits, roles and LinkedIn search links. The [old board page](site/board.html) redirects to `about.html#board`. |
| [Contact us](site/contact.html) | Contact details, enquiry form and a Get involved section with sample volunteer roles, events and newsletter links. Event and role links prefill the relevant enquiry. |

The wordmark links home, and the four subpages appear in the main navigation. Each navbar link briefly scrambles its visible label on mouse hover when motion is enabled. The five pages share a three-column footer with the newsletter signup, wordmark and mission on the left, and Explore and Community above the contact details on the right. At 800px and below, the wordmark and mission move above the newsletter, the contact details follow, and the Explore and Community groups are hidden. A copyright notice and Back to top link close the footer.

## Architecture

- Plain HTML, CSS and JavaScript under `site/`, with local assets and no build step. Shared styles and behavior live in [style.css](site/style.css) and [app.js](site/app.js), including the vascular strand styling and visibility-based signal timing for the homepage and shared footer SVGs. The homepage sections below the hero use [home.css](site/home.css), including the ECG highlight. [home.js](site/home.js) triggers the Get involved typing animation. [neural-hero.js](site/neural-hero.js) runs the hero canvas and shares its character substitution function with the navbar in `app.js`. [subpages.css](site/subpages.css) and [subpages.js](site/subpages.js) handle subpage layouts, filters and contact prefills.
- Content, navigation and footer markup are maintained in the HTML files. Events, jobs, board members and volunteer roles are edited directly on their respective pages.
- [server.py](server.py) uses Python 3’s standard library to serve `site/` over loopback and accept JSON at `POST /api/contact` and `POST /api/newsletter`. JavaScript sends the forms and reports the results inline. SQLite stores enquiries in `enquiries` and newsletter preferences in `subscribers`. Submitting the same newsletter email replaces its preferences. Data stays in the local database.

## Run locally

Run `python3 server.py` from the project root and open `http://127.0.0.1:8764/`. On macOS, [Start.command](Start.command) opens the running site or launches the server and browser. Use `--port` to change the port and `--database` to use a separate SQLite file when checking form submissions. The default database is `community.sqlite3` in the project root.

## Public demo

The [GitHub Pages workflow](.github/workflows/pages.yml) publishes only `site/` on pushes to `main`. It marks the deployed HTML as a demo so the forms give local feedback without posting data. The Python server and SQLite storage run locally.
