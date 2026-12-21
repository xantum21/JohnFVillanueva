# JohnBox music room

The album shelf and planned tracklists work without audio. Artwork is currently represented by CSS title tiles; replace them with the chosen square covers by adding their paths to catalog.json.

To publish a cleared recording, add its URL to the relevant album's tracks object, keyed by the displayed track number (for example "1": "./audio/example.mp3"). Keep unapproved tracks out of the catalog. The player renders only for valid configured URLs. Do not use expiring private CDN links or upload large lossless masters to this repository; use web-ready audio or authorized stable streaming assets. No audio plays automatically when opening the page.

The Chasing Tomorrow deluxe tracks use numbers 11–15. EKKYO uses the proposed 10-track sequence, including The Jester and Hourglass. Adjust track titles and ordering after the final masters are selected.

The site uses static HTML and its shared v27 styles. If a separate site generator exists, port these changes to its source before rebuilding to avoid overwriting the navigation integration.
