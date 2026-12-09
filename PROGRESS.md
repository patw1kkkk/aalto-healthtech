# Progress

## Implemented

- Home flows from the neural hero into an About section with the supplied dinner photograph, community mission and five vertically aligned discipline examples with line icons. A single row of sponsor logos sits between About and Events and aligns with the event grid edges. The homepage events section pairs three stacked category cards with a static, equal-height Next Up referral on wide screens and stacks them on mobile. All four cards have permanent 1.5px diagonal blue-to-red outlines, with an inward hover transition on the three category cards. The referral includes a barcode, user-supplied red and blue artwork, matching event links and white signature. The shared footer uses the page background, with the newsletter, wordmark and mission beside Explore and Community and a compact copyright row below.
- Events leads with the next scheduled event, then shows upcoming and past lists with date-based archiving, category filters and contextual registration requests. Careers has a searchable and filterable job board. About has a mission and board section, and the old board URL still resolves. Contact has an enquiry form, volunteer roles and ways to join.
- The secondary pages share the homepage’s typography and content gutters. Careers has a full-width black intro and a single search and filter panel with responsive job cards. Events, About and Contact use spacing to separate feature artwork, listings and page sections.
- The contact and newsletter forms validate and save to local SQLite when run with the Python server. The public GitHub Pages demo validates the forms and provides feedback in the browser without sending or storing data. The homepage artwork supports reduced motion.
- The Students × Healthtech headline fades in on load with a blue-to-red gradient on the ×, and navbar link labels briefly scramble on mouse hover. Both effects respect reduced motion.
- Desktop hero fibres respond to mouse movement with depth parallax and a slight local shift that tapers with distance from the cursor. Desktop vascular labels briefly scramble all but one letter, one visible label at a time, starting shortly after the first label appears. The mobile hero fills the initial small viewport below the navbar and uses a dedicated red and blue SVG with occasional signals behind the headline, description and actions.
- Glowing red and blue fibres trace the outer homepage gutters, frame Get involved and wind from the left edge of the shared footer toward the center. Slow signals pass along one visible strand at a time with randomized pauses, and reduced motion keeps the fibres static.
- The single-line monospace Get involved headline types in on first view with a red underscore cursor that blinks briefly after the final character. The red ECG stays visible over the lab image while a brighter highlight sweeps along the waveform every three seconds. Reduced motion shows the full headline and a static ECG.

## Known limits

- The footer business ID and email are placeholders. The footer and homepage Get involved LinkedIn links open LinkedIn’s homepage until the organisation profile is confirmed.
- The five homepage sponsor logos are placeholders pending confirmation of sponsor identities and artwork.
- Homepage artwork, event dates, job listings, board profiles and portraits, volunteer roles and the contact email are preview content. Job links open general careers pages and board links run LinkedIn name searches.
- Contact and newsletter submissions are stored locally. Email delivery and event confirmations are unimplemented. A registration request is saved as an enquiry.
- The homepage’s featured event and date are hardcoded. The Events page archives past dates automatically, so the homepage feature can go stale separately.

## Remaining work before a public launch

- Replace homepage placeholders with final artwork and photography when supplied. Confirm and replace preview programme, job, board, volunteer and contact details. Add the relevant live application, registration and profile links. Keep the homepage feature current alongside the programme.
- Decide how the published site will handle enquiries, newsletter subscriptions and event registrations. Verify the full submission and delivery paths once deployed.
