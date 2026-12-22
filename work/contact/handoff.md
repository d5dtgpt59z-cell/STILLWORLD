**Current build · Visible patrols and the game website** · [Play](outputs/STILLWORLD-First-Light.html) · [Website](outputs/index.html) · [Build hashes](outputs/STILLWORLD-First-Light/notes/checks/contact/delivery.json)

World travel now uses patrol homes on the survey. The old distance countdown is ignored on Continue. Walking or sailing no longer puts a new enemy in front of the player. A patrol can chase and must touch the player to start an automatic fight. Flight remains safe. Chapter I road patrols no longer respond to E from a distance. Story guardians and deliberate challenges keep their own controls.

[All three roads](outputs/STILLWORLD-First-Light/notes/checks/contact/roads.json) reached Cinderwick. [Sea and flight](outputs/STILLWORLD-First-Light/notes/checks/contact/report.json) verified open water, steering into the Glass Ray, a single payout, resuming travel and crossing the world seam. The source ZIP rebuilt byte for byte. Recheck with node tests/visible-contact.cjs, node tests/pursuit.cjs and the browser tests in tests/overland.py and tests/world-roads.py. NodeTerm Start and Continue passed on the existing URL.

The site uses outputs/index.html, outputs/stillworld/, six Back-Cover JPEGs and the First-Light HTML and player ZIP. The website package is scoped to smallworld/ on builtbymagnus.com. Its player uses the public origin’s own save. The local development server work/contact/serve.cjs directs Play Now to NodeTerm. Leave that server out of the public package.

