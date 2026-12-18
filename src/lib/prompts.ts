export const PEOPLE =
  "CAST LOCK: keep ONLY the people already in the guest photo — exact same count, same grouping, every real face. Never invent children, adults, partners, elders, or extras. Never drop anyone. Never replace anyone with models, stock faces, or people from example images.";

export const IDENTITY =
  "IDENTITY LOCK (critical): each face must remain the same person as the upload — same bone structure, eyes, nose, mouth, jaw, brows, freckles/marks, skin tone, ethnicity, age, hairline, hair colour. Do not beautify into another identity. Do not swap, slim, age, re-gender, or “improve” anyone into a stranger. If wardrobe conflicts with likeness, keep the likeness.";

/** Hard ban on inventing cast — put near the end of Wan prompts (last tokens win). */
export const NO_EXTRAS =
  "FINAL CAST RULE (non-negotiable): count the people in the guest photo and keep that exact number in the output. One person uploaded → one person only. Two → two. Empty background — no crowd, no couple fill-in, no family insert, no bystanders, no silhouette extras, no mirrored clones. Men/Women garment lines are a CATALOG for whoever is already present, not a request to add missing genders.";

export const GRADE =
  "Natural photobooth light: soft key, gentle fill, real skin texture and pores. Same people. No beauty-filter morph, no plastic skin, no doll face, no ethnicity change, no heavy glam makeover.";

export const FORBID =
  "No country names or maps as graphics. No text-heavy backgrounds, no readable signs, no logos covering faces. Never paint a flag on skin, hair or clothes.";

export const PHOTO_REAL =
  "Photoreal still photograph. No cartoon, no illustration, no generic cyberpunk, no excessive neon, no fantasy armor.";

export const SCALE =
  "Guests stay large in the foreground, waist-up or three-quarter in a 9:16 portrait. Keep pose and framing close to the upload. Clear space above the hair. Never a tiny figure in a plaza.";

export const CLEAN =
  `${PEOPLE} ${IDENTITY} ${SCALE} ${GRADE} ${FORBID} Keep the guests from the upload. Replace only the background place behind them.`;

export const WARDROBE =
  "Change ONLY clothes and small role accessories over the same bodies. Faces stay pixel-recognizable as the upload. Light hair adjust only if a cap/foulard/kadamoul requires it — never a new hairstyle that changes identity. Do not reshape face or body. GARMENT CATALOG: “If a man is already in the photo” / “If a woman is already in the photo” describe clothes for people who are ALREADY there — never invent a partner to use the other garment.";

const ROLE = `${CLEAN} ${PHOTO_REAL} ${WARDROBE} ${NO_EXTRAS}`;

const PRESENCE =
  "Clear readable faces of the uploaded people, clothes catching the light. Stay close to the uploaded photo — not a different cast, not a fashion-campaign remake, not a multi-person tourism poster.";

const TCHAD_PLACE =
  "The place is Tchad: N’Djamena civic bronze, Place de la Nation pylons, laterite, Sahel dusk, terracotta vaults, a near-future Chadian street. Chadian people stay Chadian — same faces, same skin, same ethnicity, same age. Futuristic overlay only as hologram gold light, climate-smart glass, unreadable XR glyphs. Not Europe, not a generic Gulf or Dubai skyline, not NASA chrome. IDENTITY LOCK on every guest.";

const FACE_CLEAR =
  "Any visor, headset or glasses is a slim prop around the same face. Eyes, brows, nose, mouth and skin stay fully visible in clear beauty-light, with catchlights. Do not black out the visor. Do not replace the face with a screen, HUD, mask or helmet shell.";

export const SYSTEM_PROMPTS = [
  {
    category: "Night",
    title: "Carpet",
    body: `${CLEAN} ${PRESENCE} They now stand on a cinematic red carpet with luxury lighting.`,
    videoHint: "Slow elegant camera push-in, keep every guest large and locked, hair and fabric move slightly, no text.",
  },
  {
    category: "Night",
    title: "Studio",
    body: `${CLEAN} ${PRESENCE} They now stand in a high-end fashion studio. Soft key light, clean backdrop.`,
    videoHint: "Subtle blink and light shift, identity locked, studio lighting stays consistent.",
  },
  {
    category: "Night",
    title: "Gala",
    body: `${CLEAN} ${PRESENCE} They now stand on a black-tie gala staircase. Evening clothes around the same body. Flash photography.`,
    videoHint: "Cameras flash softly, keep face identity, slow push-in.",
  },
  {
    category: "Worlds",
    title: "Space",
    body: `${CLEAN} ${PRESENCE} They now wear a realistic astronaut suit near Earth. The face inside the helmet is the same person.`,
    videoHint: "Gentle zero-gravity drift, Earth moves in the visor, face stays the same.",
  },
  {
    category: "Worlds",
    title: "Hero",
    body: `${CLEAN} ${PRESENCE} They now stand in a cinematic superhero city at night. Dramatic rim light. Same face. No logos.`,
    videoHint: "Cape and hair move, camera slowly orbits, face stays stable.",
  },
  {
    category: "Worlds",
    title: "Palace",
    body: `${CLEAN} ${PRESENCE} They now stand in a candlelit royal court. Velvet, gold, oil-lamp warmth.`,
    videoHint: "Candle flicker, slight fabric motion, identity locked.",
  },
  {
    category: "Worlds",
    title: "Rain",
    body: `${CLEAN} ${PRESENCE} They now stand on a rain-soaked night street in a near-future African megacity. Wet asphalt, warm shop light, climate-tower glow. Contemporary tailored clothes. No neon overload. No signs with readable text.`,
    videoHint: "Rain and warm light flicker, slight camera push-in, face locked.",
  },
  {
    category: "Worlds",
    title: "Desert",
    body: `${CLEAN} ${PRESENCE} They now stand in a golden dune field at dusk. Wind in linen, sun flare, dunes behind them.`,
    videoHint: "Sand and fabric drift, sun flare moves, identity locked.",
  },
  {
    category: "Worlds",
    title: "Quay",
    body: `${CLEAN} ${PRESENCE} They now stand on a river quay at blue hour in a future African capital. Bridges, warm towers and water-light behind them. No landmarks with names.`,
    videoHint: "River light shimmers, slow push-in, identity locked.",
  },
  {
    category: "Worlds",
    title: "Pulse",
    body: `${CLEAN} ${PRESENCE} They now stand on a humid night street of a coastal African city. Warm shop light, generators of glow, contemporary West and Central African tailoring that suits this person.`,
    videoHint: "Shop lights flicker, humid air, face locked.",
  },
  {
    category: "Worlds",
    title: "Marina",
    body: `${CLEAN} ${PRESENCE} They now stand on a gold-glass marina walkway at night. Climate-smart towers, warm reflections, water. No logos.`,
    videoHint: "Tower lights drift, slow orbit, identity locked.",
  },
  {
    category: "Horizon",
    title: "Orbit",
    body: `${CLEAN} ${PRESENCE} They now stand in a near-future N’Djamena aerospace plaza at dusk. Rammed-earth and bronze-glass research buildings, a distant craft on a quiet pad, solar roofs. ${TCHAD_PLACE} Contemporary clothes that suit this person. No flags. No text.`,
    videoHint: "Heat haze and a slow push-in. Guests stay large. No text.",
  },
  {
    category: "Horizon",
    title: "Vault",
    body: `${CLEAN} ${PRESENCE} They now stand under a monumental parabolic vault of laterite, bronze and glass — the dusk pavilion of a future N’Djamena forum, tiled plaza, metal spheres catching last light. ${TCHAD_PLACE} Sahelian architecture, advanced, believable. No flags. No text.`,
    videoHint: "Warm wind and cloth. Guests stay large. No text.",
  },
  {
    category: "Horizon",
    title: "Arrival",
    body: `${CLEAN} ${PRESENCE} They now stand at the head of a terracotta silk carpet in a civic hall of timber, brass and bronze-glass. Dusk through a vast window. Honour attendants far behind, never in costume flags. ${TCHAD_PLACE} No text.`,
    videoHint: "Cloth and window light move. Guests stay large. No text.",
  },
  {
    category: "Horizon",
    title: "Forum",
    body: `${CLEAN} ${PRESENCE} They now stand at Place de la Nation, N’Djamena: bronze statues on the pale V, white pylons, ceremonial lamps, laterite urns. Blue hour festival light. ${TCHAD_PLACE} They are a guest in the plaza, not a statue. No logos. No text.`,
    videoHint: "Plaza heat and cloth. Guests stay large. No text.",
  },
  // Official 23 provinces — garments grounded in Festival DARY reportage + Commons visuals.
  {
    category: "Dary",
    title: "BarhElGazel",
    body: `${ROLE} ${PRESENCE} UNIQUE BARH EL GAZEL / MOUSSORO look — Kreda/Daza Sahel pastoral north-central. GARMENT FAMILY: pale Sahel gandoura + kadamoul heritage. If a man is already in the photo: light sand or bone gandoura with little glitter embroidery, thin white or indigo kadamoul face open, optional leather belt/strap accents recalling pastoral tanneries (badjo leather craft). If a woman is already in the photo: long light robe with colourful foulard, silver jewellery, modest pastoral elegance. FORBIDDEN: shiny cobalt capital bazin, southern wax complets, Ouaddaï burgundy jalabiya, Sila white hip-turban dance look, Tibesti mountain all-white clone without leather accent. Place: Moussoro Sahel grassland dusk. Photoreal. No logos. No text.`,
    videoHint: "Dust and fabric. Face locked.",
  },
  {
    category: "Dary",
    title: "Batha",
    body: `${ROLE} ${PRESENCE} UNIQUE BATHA / ATI Sahel Arab pastoral look. GARMENT FAMILY: light kaftan/gandoura + indigo piping. If a man is already in the photo: white/sand side-slit kaftan-gandoura (shorter than capital grand boubou) with indigo neck band, baggy sarouel; thin light kadamoul optional. If a woman is already in the photo: long light robes with vivid foulards (yellow, soft red, indigo), silver and bead jewellery — festive Arab Batha colour, not desert plain white only. FORBIDDEN: southern wax complets, Ouaddaï burgundy damask court, shiny cobalt bazin, heavy Toubou mountain kadamoul as only signature, Sila hip-turban. Place: open Batha grassland, soft dust, wide sky. Photoreal. No logos. No text.`,
    videoHint: "Dust and fabric move. Face locked.",
  },
  {
    category: "Dary",
    title: "Borkou",
    body: `${ROLE} ${PRESENCE} UNIQUE GORANE / DAZA Borkou–Faya look — Sahara herder north. GARMENT FAMILY: sand-white gandoura + herder kadamoul + leather. If a man is already in the photo: plain sand, bone or soft light-blue gandoura, almost no glitter embroidery, long white kadamoul (face visible), leather belt accents — herder Faya, not Tibesti mountain court. If a woman is already in the photo: simple long light robe, indigo or dark trim, silver jewellery; optional amber beads (Gorane festive). FORBIDDEN: shiny capital bazin, southern wax pagne, Ouaddaï arabesque damask, Kanembu heavy chest tunic as main silhouette. Place: Faya desert edge, pale dunes. Photoreal. No logos. No text.`,
    videoHint: "Desert wind. Face locked.",
  },
  {
    category: "Dary",
    title: "ChariBaguirmi",
    body: `${ROLE} ${PRESENCE} UNIQUE BAGIRMI / MASSENYA look — historic court near the capital (Bagirmi + Foulbé festival presence). GARMENT FAMILY: cream/soft-green court boubou. If a man is already in the photo: grand cream or soft-green boubou with RESTRAINED gold embroidery — dignified court style, NOT cobalt N’Djamena glitter; optional soft peul-style cloth hat (oufnéré spirit) never a desert kadamoul hero wrap. If a woman is already in the photo: cream bazin complet with soft green/gold stitch, foulard, gold or djodda-style jewellery. FORBIDDEN: desert kadamoul hero look, southern wax pagne complets, Ouaddaï burgundy tobe as main silhouette, Tibesti plain white. Place: Massenya civic dusk. Photoreal. No logos. No text.`,
    videoHint: "Civic dusk. Face locked.",
  },
  {
    category: "Dary",
    title: "EnnediEst",
    body: `${ROLE} ${PRESENCE} UNIQUE ENNEDI EST / ZAGHAWA–BIDEYAT look — highland pastoral east-Sahara (Am-Djarass). GARMENT FAMILY: cream-indigo Sahelian robe + sparse jewellery. If a man is already in the photo: flowing cream or deep indigo robe with subtle neck stitch (more indigo than Tibesti whites), leather detail, indigo-tinged turban face open. If a woman is already in the photo: long draped cream-and-indigo robes; FEW jewels — mainly white/black bead or amber necklaces, not heavy capital gold. FORBIDDEN: capital cobalt bazin, southern wax, plain all-white Tibesti clone without indigo, Ouaddaï tobe court, Ennedi Ouest busy geometric festival prints as main look. Place: Ennedi Est sandstone arches dusk. Photoreal. No logos. No text.`,
    videoHint: "Rock shadows drift. Face locked.",
  },
  {
    category: "Dary",
    title: "EnnediOuest",
    body: `${ROLE} ${PRESENCE} UNIQUE ENNEDI OUEST / FADA pastoral look — west Ennedi oasis festival. GARMENT FAMILY: light robe + geometric pastoral foulard. If a man is already in the photo: clean white or cream long robe, soft turban or simple cap — less indigo-heavy than Ennedi Est Zaghawa court. If a woman is already in the photo: long dress and headscarf with BOLD geometric red-brown-black-white or multicolour pastoral patterns (festival textile energy), silver jewellery. FORBIDDEN: cobalt bazin, southern wax complets, Ennedi Est indigo-dominant clone, Ouaddaï burgundy jalabiya, Sila white hip-turban. Place: Fada oasis courtyard, woven mats dusk. Photoreal. No logos. No text.`,
    videoHint: "Oasis wind. Face locked.",
  },
  {
    category: "Dary",
    title: "Guera",
    body: `${ROLE} ${PRESENCE} UNIQUE HADJERAY Guéra / Mongo mountain look — central massif festival. GARMENT FAMILY: earth-cotton boubou / ochre pagne. If a man is already in the photo: hand-embroidered boubou in terracotta, rust or muted indigo cotton (matte, not shiny bazin), leather sandals. If a woman is already in the photo: ochre-red-indigo pagne wrappers, bead jewellery, festive headscarf. FORBIDDEN: desert white kadamoul hero look, cobalt capital bazin, eastern saffron/red béré look, Kanembu tunic, southern Logone wax complets. Place: Guéra laterite village near massif, straw roofs. Photoreal. No logos. No text.`,
    videoHint: "Village dusk. Face locked.",
  },
  {
    category: "Dary",
    title: "HadjerLamis",
    body: `${ROLE} ${PRESENCE} UNIQUE HADJER-LAMIS / MASSAKORY look — Sahel belt between capital and Lac. GARMENT FAMILY: white/sand boubou + light kadamoul + bright foulard. If a man is already in the photo: light white or sand boubou/gandoura, optional thin white kadamoul face open — Sahel civic festival, not mountain Toubou. If a woman is already in the photo: long light robes or floral white tobe-wrap, foulards in yellow soft red or purple-blue floral, silver jewellery. FORBIDDEN: southern complets, Ouaddaï burgundy court jalabiya, shiny cobalt capital boubou, Sila hip-turban white dance look, Tibesti chin-wrap kadamoul as only look. Place: Massakory open Sahel sky. Photoreal. No logos. No text.`,
    videoHint: "Wide sky. Face locked.",
  },
  {
    category: "Dary",
    title: "Kanem",
    body: `${ROLE} ${PRESENCE} UNIQUE KANEMBU / BORNU Kanem look — Lake Chad empire heritage (Mao). GARMENT FAMILY: Kanembu embroidered tunic (+ festival colour panels OK). If a man is already in the photo: distinctive short-to-mid tunic with HEAVY neck-and-chest embroidery worn OVER baggy trousers, then lighter outer robe in white soft sky-blue or sand; small embroidered cap or burgundy chechia — tunic embroidery is the signature, not capital grand boubou. If a woman is already in the photo: cream or soft blue robe/wrapper with discreet stitch OR white tobe over patterned blouse; amber bead necklaces, silver bangles. FORBIDDEN: cobalt bazin glitter, southern wax prints, long desert kadamoul as main hero look, Ouaddaï tobe court, Lac reed-green lakeside clone. Place: Kanem village, straw-roof boukarous, pale dune haze. Photoreal. No logos. No text.`,
    videoHint: "Desert wind in cloth. Face locked.",
  },
  {
    category: "Dary",
    title: "Lac",
    body: `${ROLE} ${PRESENCE} UNIQUE LAC / BOL lakeside look — fishing shore of Lac Chad (Kanembu/Buduma spirit). GARMENT FAMILY: light lakeside tunic + reed palette. If a man is already in the photo: lighter embroidered Kanembu-style tunic (softer stitch than inland Kanem court) over trousers, soft white or reed-green outer layer, small soft cap — NO heavy capital bazin, NO long mountain kadamoul. If a woman is already in the photo: light wrapper and blouse in soft white, reed-green or pale blue, thin scarf. FORBIDDEN: desert full kadamoul hero look, southern wax, Ouaddaï tobe, cobalt boubou, heavy Kanem court embroidery as only signature. Place: Bol shore, reed haze, soft water light. Photoreal. No logos. No text.`,
    videoHint: "Water light. Face locked.",
  },
  {
    category: "Dary",
    title: "LogoneOccidental",
    body: `${ROLE} ${PRESENCE} UNIQUE LOGONE OCCIDENTAL / MOUNDOU look — carefully made southern dance costumes (Djara, Maou, Baoundaye, Lang). GARMENT FAMILY: wax pagne + matching complets. If a man is already in the photo: short colourful embroidered cotton shirt OR matching southern COMPLETS (shirt+trousers same print) in green yellow red geometric wax — NO robe, NO turban, NO kadamoul. If a woman is already in the photo: bright wax/pagne wrapper tied at waist + matching blouse + gele headwrap, bead necklace. FORBIDDEN: white desert gandoura, capital bazin boubou, eastern tobe drape, Kanembu tunic, Mayo-Kebbi Est ritual animal-skin silhouette. Place: Logone riverbank or Moundou dusk street. Photoreal. No logos. No text.`,
    videoHint: "River light and cloth. Face locked.",
  },
  {
    category: "Dary",
    title: "LogoneOriental",
    body: `${ROLE} ${PRESENCE} UNIQUE LOGONE ORIENTAL / DOBA look — southern oil-town cotton festa. GARMENT FAMILY: teal-yellow southern shirt + pagne. If a man is already in the photo: bright embroidered southern shirt or short boubou in teal and yellow cotton — NOT identical green-red Logone Occidental wax complets. If a woman is already in the photo: vivid pagne and matching top, headscarf, beads. FORBIDDEN: desert whites, capital cobalt bazin, Ouaddaï tobe, Kanembu tunic, Tandjilé bead-sack initiation look. Place: Doba evening street. Photoreal. No logos. No text.`,
    videoHint: "Street lamps. Face locked.",
  },
  {
    category: "Dary",
    title: "Mandoul",
    body: `${ROLE} ${PRESENCE} UNIQUE MANDOUL / KOUMRA look — deep southern Sara belt (Baya / Ndo festival spirit). GARMENT FAMILY: banded woven cotton + cauris. If a man is already in the photo: colourful woven-look cotton tunic with sash, patterned trousers — local cotton feel not shiny bazin. If a woman is already in the photo: multi-band geometric pagne, embroidered blouse, cowrie/bead jewellery, festive headwrap. FORBIDDEN: desert whites, cobalt bazin, Ouaddaï tobe, Logone Occidental matching wax complets as only look, Mayo-Kebbi Est skin-sarong ritual. Place: Koumra village clearing. Photoreal. No logos. No text.`,
    videoHint: "Village evening. Face locked.",
  },
  {
    category: "Dary",
    title: "MayoKebbiEst",
    body: `${ROLE} ${PRESENCE} UNIQUE MAYO-KEBBI EST / BONGOR Massa festa look — Guruna culture as festive souvenir (UNESCO dance heritage). GARMENT FAMILY: festive southern cotton/pagne + woven sash. If a man is already in the photo: short colourful embroidered cotton shirt or bright festa tunic with green-yellow-red accents and woven sash; fitted trousers — NO turban; do NOT dress full ritual animal-skin Guruna costume for photobooth (skins are ritual dance context). If a woman is already in the photo: bright green-yellow-red pagne and matching blouse, headwrap, beads. FORBIDDEN: desert kadamoul, capital bazin, eastern tobe, Mandoul heavy cowrie banded weave as only look, Logone Occidental same-print wax complets clone. Place: Bongor riverside dusk. Photoreal. No logos. No text.`,
    videoHint: "River dusk. Face locked.",
  },
  {
    category: "Dary",
    title: "MayoKebbiOuest",
    body: `${ROLE} ${PRESENCE} UNIQUE MAYO-KEBBI OUEST / PALA look — Guidar dance southwest (artisan cotton). GARMENT FAMILY: colourful southern complets / artisan pagne. If a man is already in the photo: vivid complets or embroidered short shirt in warm earth-red orange yellow prints — distinct from Mayo-Kebbi Est Massa green-yellow river festa. If a woman is already in the photo: bright artisan pagne set, gele, beads. FORBIDDEN: desert robe+kadamoul, capital bazin, Ouaddaï jalabiya, ritual skin-sarong as main silhouette, identical Moundou wax clone. Place: Pala laterite courtyard dusk. Photoreal. No logos. No text.`,
    videoHint: "Courtyard lamps. Face locked.",
  },
  {
    category: "Dary",
    title: "MoyenChari",
    body: `${ROLE} ${PRESENCE} UNIQUE MOYEN-CHARI / SARH look — southern Sara urban-village festa (Toïpa, N’dö spirit). GARMENT FAMILY: bright festa cotton shirt + pagne. If a man is already in the photo: bright embroidered festive shirt or short southern boubou in yellow, turquoise and red cotton — dance-festival energy. If a woman is already in the photo: vivid printed pagne set, matching top, bead jewellery, festive headwrap. FORBIDDEN: desert whites, capital blue bazin, eastern tobe, Kanembu tunic, Mandoul multi-band woven cauris as only signature. Place: Sarh laterite courtyard, mango shade, evening lamps. Photoreal. No logos. No text.`,
    videoHint: "Courtyard lamps breathe. Face locked.",
  },
  {
    category: "Dary",
    title: "Ndjamena",
    body: `${ROLE} ${PRESENCE} UNIQUE CAPITAL N’Djaména look — urban Festival DARY. GARMENT FAMILY: shiny bazin riche. If a man is already in the photo: grand boubou with theatrical wide fall, dense gold hand-embroidery on chest plastron + cuffs, cobalt blue (#002664) or cream-gold, matching trousers, polished shoes, small embroidered kufi; optional thin white kadamoul on shoulders only. If a woman is already in the photo: fitted bazin complet (blouse + wrapper) same cobalt/gold, structured moussor/foulard, gold jewellery. Tiny blue-yellow-red embroidery accents only (Chad flag colours) — never paint a flag. FORBIDDEN: plain desert white gandoura, southern wax pagne, Ouaddaï tobe drape, Kanembu tunic. Place: Place de la Nation dusk. Photoreal. No logos. No text.`,
    videoHint: "Cloth moves gently. Face locked.",
  },
  {
    category: "Dary",
    title: "Ouaddai",
    body: `${ROLE} ${PRESENCE} UNIQUE OUADDAÏ / MABA Abéché look — eastern sultanate, Sudanese-Sahel court style. GARMENT FAMILY: jalabiya + tobe. If a man is already in the photo: long wide-sleeve jalabiya in burgundy, burnt ochre or cream damask with dense Ouaddaï arabesque chest embroidery (geometric Islamic motifs), loose trousers, leather sandals, small embroidered taqiyah — NOT capital cobalt bazin. If a woman is already in the photo: large unsewn TOBE/TOUB (4–5 m cloth) draped over blouse and head in saffron, maroon, cream — held at the shoulder; amber beads. FORBIDDEN: southern pagne wrap-skirt silhouette, Toubou plain white darrah, shiny N’Djamena blue bazin, Sila white boubou with hip-turban, Wadi Fira red-scarf béré look. Place: Abéché laterite courtyard, thatched roofs, golden dust. Photoreal. No logos. No text.`,
    videoHint: "Warm courtyard light. Face locked.",
  },
  {
    category: "Dary",
    title: "Salamat",
    body: `${ROLE} ${PRESENCE} UNIQUE SALAMAT / AM TIMAN savanna look — south-east cattle-and-cotton country (Zakouma horizon). GARMENT FAMILY: rust cotton boubou / leaf-green pagne. If a man is already in the photo: earth-brown or rust matte cotton boubou with simple stitch (not shiny). If a woman is already in the photo: warm ochre and leaf-green pagne wrappers, beads, festive scarf. FORBIDDEN: cobalt bazin, white desert darrah, Ouaddaï saffron court tobe, Guéra terracotta mountain clone without leaf-green, Sila white hip-turban. Place: Am Timan savanna village dusk. Photoreal. No logos. No text.`,
    videoHint: "Savanna dusk. Face locked.",
  },
  {
    category: "Dary",
    title: "Sila",
    body: `${ROLE} ${PRESENCE} UNIQUE SILA / GOZ BEÏDA look — Dar Sila festival dance dress (Flashtchad DARY7: white boubous + turban on hip). GARMENT FAMILY: white festive boubou + hip-turban. If a man is already in the photo: clean WHITE traditional boubou (dance-ready), white turban cloth ATTACHED AT THE HIP (not wrapped as desert kadamoul on the head as the main signature), small cap optional; circle-dance festive energy. If a woman is already in the photo: white or cream festive robe/wrapper with light Sahel embroidery, modest foulard — keep pale palette, not ochre-maroon court robes. FORBIDDEN: ochre/maroon embroidered robes as main look, southern wax complets, Tibesti chin-wrap kadamoul hero, cobalt capital bazin, Ouaddaï burgundy damask jalabiya. Place: Goz Beïda earth courtyard golden hour. Photoreal. No logos. No text.`,
    videoHint: "Golden dust. Face locked.",
  },
  {
    category: "Dary",
    title: "Tandjile",
    body: `${ROLE} ${PRESENCE} UNIQUE TANDJILÉ / LAÏ look — Logone cotton complets with woven-bead accents (Ndo/Gabri festa). GARMENT FAMILY: matching southern complets + bead detail. If a man is already in the photo: vivid complets (same-print shirt+trousers) in bold wax; optional woven bead or fibre sash accent — festive portrait, not initiation mask/feather ritual costume. If a woman is already in the photo: bright pagne set and gele, beads. FORBIDDEN: desert robe+kadamoul, capital bazin boubou, eastern jalabiya, Logone Oriental teal-yellow clone, Mayo-Kebbi Est skin-sarong. Place: Laï laterite courtyard dusk. Photoreal. No logos. No text.`,
    videoHint: "Courtyard lamps. Face locked.",
  },
  {
    category: "Dary",
    title: "Tibesti",
    body: `${ROLE} ${PRESENCE} UNIQUE TEDA / TOUBOU Tibesti look — Sahara mountain survival dress. GARMENT FAMILY: plain darrah + long kadamoul. If a man is already in the photo: lightweight white or bone-sand darrah/jalabiya with CLEAN lines and almost ZERO chest embroidery; loose trousers; ESSENTIAL long white kadamoul (several metres) wrapped with face fully visible — never full face veil. Leather belt optional. If a woman is already in the photo: simple long light robe white/cream with indigo edge, silver jewellery (Toubou-style), light scarf. FORBIDDEN: shiny embroidered bazin, southern wax pagne, Ouaddaï burgundy damask, Kanembu heavy tunic embroidery, Borkou leather-herder clone without mountain plainness. Place: volcanic Tibesti basalt late sun. Photoreal. No logos. No text.`,
    videoHint: "Desert wind. Face locked.",
  },
  {
    category: "Dary",
    title: "WadiFira",
    body: `${ROLE} ${PRESENCE} UNIQUE WADI FIRA / BILTINE look — eastern Sahel “béré rouge” (ATPE DARY7: men white clothes + red scarves; women red foulards). GARMENT FAMILY: white robe + red scarf / red tobe. If a man is already in the photo: white or cream long robe/boubou with ESSENTIAL bright RED écharpe/scarf (béré rouge), optional white turban or small cap — red scarf is the signature, not Ouaddaï burgundy damask embroidery. If a woman is already in the photo: draped tobe or foulard in deep red with matching accents, modest headwrap. FORBIDDEN: southern wax complets, Tibesti plain white without red scarf, capital cobalt bazin, Sila white hip-turban dance look, Ouaddaï arabesque jalabiya as main. Place: Biltine laterite courtyard. Photoreal. No logos. No text.`,
    videoHint: "Dust light. Face locked.",
  },
  {
    category: "Dary",
    title: "TchadLook",
    body: `${ROLE} ${PRESENCE} General proud Chad DARY festival portrait. If a man is already in the photo: classic grand boubou in cobalt blue with yellow-gold embroidery and thin red accent stitch (flag palette as embroidery only). If a woman is already in the photo: bazin complet same palette, foulard, gold jewellery. Face clear. Soft Nation/Sahel dusk. Photoreal. No logos. No text.`,
    videoHint: "Cloth and dusk. Face locked.",
  },
  {
    category: "Dary",
    title: "SahelLook",
    body: `${ROLE} ${PRESENCE} Sahel golden-hour portrait — light pastoral Chad dress. If a man is already in the photo: sand/cream gandoura, indigo neck band, thin kadamoul optional face open. If a woman is already in the photo: light robes and colourful foulards. Wide dune/grass horizon. NOT southern wax, NOT capital glitter bazin. Photoreal. No logos. No text.`,
    videoHint: "Dust and fabric. Face locked.",
  },
  {
    category: "Dary",
    title: "NationLook",
    body: `${ROLE} ${PRESENCE} Place de la Nation ceremonial portrait. Elegant capital festive bazin — cobalt blue with gold embroidery and tiny yellow/red accents. Men boubou + kufi; women complet + foulard. Civic pylons and bronze behind. Photoreal. No logos. No text.`,
    videoHint: "Plaza lamps. Face locked.",
  },
  {
    category: "Africa",
    title: "Lagos",
    body: `${ROLE} ${PRESENCE} Contemporary Lagos night portrait. Stylish modern African festive or street-elegant clothes that flatter this person. Soft neon and warm city bokeh behind. Same face, skin, identity locked. Photoreal. No logos. No readable text.`,
    videoHint: "City lights breathe. Face locked.",
  },
  {
    category: "Africa",
    title: "Dakar",
    body: `${ROLE} ${PRESENCE} Elegant Dakar Atlantic evening portrait. Refined West African contemporary clothes, soft ocean-corniche light. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Sea breeze in cloth. Face locked.",
  },
  {
    category: "Africa",
    title: "Nairobi",
    body: `${ROLE} ${PRESENCE} Modern Nairobi dusk portrait. Smart contemporary African attire, soft city and highland sky behind. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Highland dusk. Face locked.",
  },
  {
    category: "Africa",
    title: "Cairo",
    body: `${ROLE} ${PRESENCE} Cairo night portrait. Elegant evening clothes with warm Nile-stone glow behind, soft gold lamps. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Warm lamps. Face locked.",
  },
  {
    category: "World",
    title: "Paris",
    body: `${ROLE} ${PRESENCE} Paris blue-hour riverside portrait. Elegant travel clothes, soft Seine quay lights behind. Same face locked. Photoreal. No logos. No readable signs.`,
    videoHint: "River light. Face locked.",
  },
  {
    category: "World",
    title: "Tokyo",
    body: `${ROLE} ${PRESENCE} Tokyo rainy night portrait. Stylish contemporary clothes, soft neon reflections on wet street, cinematic. Same face locked. Photoreal. No logos. No readable text.`,
    videoHint: "Rain shimmer. Face locked.",
  },
  {
    category: "World",
    title: "NewYork",
    body: `${ROLE} ${PRESENCE} New York magazine-night portrait. Sharp contemporary outfit, soft skyline bokeh behind. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Skyline bokeh. Face locked.",
  },
  {
    category: "World",
    title: "Dubai",
    body: `${ROLE} ${PRESENCE} Dubai marina night portrait. Elegant evening clothes, warm gold water reflections behind. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Gold water light. Face locked.",
  },
  {
    category: "SciFi",
    title: "TchadVR",
    body: `${PEOPLE} ${IDENTITY} ${SCALE} ${GRADE} Premium high-level science-fiction Chad XR portrait. IDENTITY LOCK: keep the guest’s exact face — same bone structure, skin tone, nose, mouth, cheeks, jaw, hairline, age, ethnicity, expression. Add sleek black high-gloss AR/VR goggles with glowing cyan/electric-blue neural-network HUD on the lenses (bright nodes connected by fine web-like light lines). The goggles sit on the same face; do not replace the head with a helmet or swap identity. High-collar dark navy/black minimalist tactical tech suit. Cinematic blue rim light sculpting face and neck, soft HUD glow on cheekbones. Background: deep cosmic navy nebula with soft bokeh particles and a glowing amber/orange dotted outline map of Chad behind the guest. Photoreal, ultra-cinematic, 9:16. No logos on the face. No readable text overlays.`,
    videoHint: "HUD pulse soft. Face locked.",
  },
  {
    category: "SciFi",
    title: "Orbital",
    body: `${ROLE} ${PRESENCE} Soft science-fiction orbital look. Light futuristic flight suit or clean tech layers — not a full helmet. Same face fully visible. Quiet space-station window glow behind. Photoreal. No logos. No text.`,
    videoHint: "Window glow. Face locked.",
  },
  {
    category: "SciFi",
    title: "NeonCity",
    body: `${ROLE} ${PRESENCE} Soft sci-fi neon city portrait. Contemporary-futurist clothes, gentle neon bokeh, no harsh cyberpunk overload. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Neon breathe. Face locked.",
  },
  {
    category: "SciFi",
    title: "HoloGlow",
    body: `${ROLE} ${FACE_CLEAR} ${PRESENCE} Soft holographic prop near the guest — thin gold light rings, face fully readable. Clean futuristic backdrop. Same identity locked. Photoreal. No logos. No text.`,
    videoHint: "Holo shimmer. Face locked.",
  },
  {
    category: "SciFi",
    title: "Mars",
    body: `${ROLE} ${PRESENCE} Soft Mars-explorer portrait. Light exploration jacket, dusty red horizon behind, face clear. Same identity locked. Photoreal. No logos. No text.`,
    videoHint: "Dust haze. Face locked.",
  },
  {
    category: "Movies",
    title: "Premiere",
    body: `${ROLE} ${PRESENCE} Movie premiere red-carpet portrait. Glamorous evening wear, soft paparazzi key light, velvet rope bokeh. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Flash soft pulse. Face locked.",
  },
  {
    category: "Movies",
    title: "NoirFilm",
    body: `${ROLE} ${PRESENCE} Classic film-noir portrait. Trench coat or elegant 1940s evening look, hard soft-contrast lighting, rainy alley bokeh. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Noir light shift. Face locked.",
  },
  {
    category: "Movies",
    title: "ActionHero",
    body: `${ROLE} ${PRESENCE} Friendly action-movie hero portrait. Stylish adventure jacket, dramatic rim light, cinematic haze. Same face locked — not a different actor. Photoreal. No logos. No text.`,
    videoHint: "Rim light pulse. Face locked.",
  },
  {
    category: "Movies",
    title: "Royalty",
    body: `${ROLE} ${PRESENCE} Cinematic royal-court portrait. Velvet and gold-inspired costume that fits this person, palace corridor soft bokeh. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Velvet light. Face locked.",
  },
  {
    category: "Funny",
    title: "StarChef",
    body: `${ROLE} ${PRESENCE} Fun TV-chef portrait. White chef jacket and tall toque that never hides the face, warm kitchen bokeh, playful confident smile. Same face locked. Photoreal. No logos. No text.`,
    videoHint: "Kitchen steam soft. Face locked.",
  },
  {
    category: "Funny",
    title: "RockStar",
    body: `${ROLE} ${PRESENCE} Fun rockstar stage portrait. Stylish stage outfit, soft concert lights, playful energy still photoreal. Same face locked. No logos. No text.`,
    videoHint: "Stage light pulse. Face locked.",
  },
  {
    category: "Funny",
    title: "SuperFan",
    body: `${ROLE} ${PRESENCE} Fun stadium-fan portrait. Festive scarf and team-coloured jacket (invented colours, no real logos), joyful energy, stadium bokeh. Same face locked. Photoreal. No readable logos. No text.`,
    videoHint: "Crowd colour blur. Face locked.",
  },
  {
    category: "Funny",
    title: "Tourist",
    body: `${ROLE} ${PRESENCE} Playful VIP-tourist portrait. Slightly over-the-top chic travel outfit, soft landmark bokeh, gentle humour, still elegant and photoreal. Same face locked. No logos. No text.`,
    videoHint: "Travel light. Face locked.",
  },
  {
    category: "DaryFrame",
    title: "Cadre",
    body: `FRAME_ONLY. Do not transform the guest. Keep the original photo exactly as uploaded.`,
    videoHint: "Still frame only.",
  },
  {
    category: "IGF",
    title: "IGFOriginal",
    body: `FRAME_ONLY. Do not transform the guest. Keep the original photo exactly as uploaded — non-generative clean-up only (sharpen, denoise, light and colour balance, upscale), then the IGF 2026 frame.`,
    videoHint: "Still frame only.",
  },
  {
    category: "IGF",
    title: "IGFTchad",
    body: `${ROLE} ${PRESENCE} IGF 2026 Nairobi souvenir — CHADIAN DELEGATE look. GARMENT FAMILY: shiny bazin riche. If a man is already in the photo: grand boubou in cobalt blue (#002664) with dense gold hand-embroidery on the chest plastron and cuffs, matching trousers, small embroidered kufi. If a woman is already in the photo: fitted bazin complet (blouse + wrapper) in the same cobalt and gold, structured foulard, discreet gold jewellery. Tiny blue-yellow-red embroidery accents only — never paint a flag. Place: elegant international summit lobby in Nairobi at dusk, warm architectural light, soft bokeh, teal and warm accent glow. Photoreal. No logos. No badges with readable text. No text.`,
    videoHint: "Cloth catches lobby light. Face locked.",
  },
  {
    category: "IGF",
    title: "IGFKenya",
    body: `${ROLE} ${PRESENCE} IGF 2026 Nairobi souvenir — KENYAN festive look, respectful and contemporary. GARMENT FAMILY: Maasai-inspired shuka + beadwork over smart clothes. If a man is already in the photo: red-and-blue checked shuka cloth draped over one shoulder above a crisp shirt, a colourful beaded collar necklace (red, white, blue, green, yellow beads). If a woman is already in the photo: red checked shuka wrap or modern kitenge dress, a wide flat beaded collar necklace and beaded earrings. Celebration souvenir, not costume — no spears, no shields, no face paint, no headdress that hides the face. Place: Nairobi skyline at golden hour with the cylindrical KICC tower softly blurred far behind. Photoreal. No logos. No text.`,
    videoHint: "Golden hour over Nairobi. Face locked.",
  },
  {
    category: "IGF",
    title: "IGFAfrique",
    body: `${ROLE} ${PRESENCE} IGF 2026 Nairobi souvenir — PAN-AFRICAN conference elegance. If a man is already in the photo: tailored charcoal or navy suit with a kente or kitenge accent (pocket square, lapel trim or tie), crisp shirt. If a woman is already in the photo: structured kitenge/ankara print dress or tailored blazer with kente trim, statement earrings. Refined, modern, professional. Place: modern international conference hall, soft teal stage light with warm key light, blurred audience-free seating and screens with no readable content. Photoreal. No logos. No readable badges. No text.`,
    videoHint: "Stage light breathes. Face locked.",
  },
  {
    category: "DaryKids",
    title: "Parade",
    body: `${ROLE} ${PRESENCE} CHILD Festival DARY parade look. Same child face and age — never turn them into an adult. Dress them in joyful kid-sized Chadian festival clothes in Chad flag colours: cobalt blue, yellow and red (embroidery/trim only — never a painted flag). Mini-boubou or colourful pagne set, soft cap or ribbon that does not hide the face, playful beads. Sunny DARY parade lane with blue-yellow-red festival banners softly blurred. Magical but photoreal, warm and safe. No logos. No text.`,
    videoHint: "Banners and cloth drift. Child face locked.",
  },
  {
    category: "DaryKids",
    title: "Etoile",
    body: `${ROLE} ${PRESENCE} CHILD imaginative star-night look for Festival DARY. Same child face and age. Soft indigo and gold kid festive outfit inspired by Chadian night skies, gentle cape or embroidered vest, no face covered. Place them under a dreamy Sahel night with big soft stars and warm lantern glow — wonder and imagination, still photoreal. No animals. No logos. No text.`,
    videoHint: "Lanterns twinkle. Child face locked.",
  },
  {
    category: "DaryKids",
    title: "Rivage",
    body: `${ROLE} ${PRESENCE} CHILD southern Chad riverside play look. Same child face and age. Bright cotton play clothes or kid complets in Logone colours (green, yellow, red), barefoot or sandals, joyful expression. Soft dusk on a calm riverbank with neem trees — playful, safe, photoreal. No animals. No logos. No text.`,
    videoHint: "Water light shimmers. Child face locked.",
  },
  {
    category: "DaryKids",
    title: "Conte",
    body: `${ROLE} ${PRESENCE} CHILD village storybook look for Festival DARY. Same child face and age. Story-time festive clothes: patterned kid wrapper or little embroidered tunic, warm earth and gold colours, tiny jewellery that leaves the face clear. Place them in a gentle laterite courtyard at golden hour as if a Chadian folk tale just began — imaginative, cozy, photoreal. No animals. No logos. No text.`,
    videoHint: "Warm courtyard breeze. Child face locked.",
  },
  {
    category: "DaryKids",
    title: "Sable",
    body: `${ROLE} ${PRESENCE} CHILD desert adventure imagination (Tchad north spirit). Same child face and age. Light sand-and-sky kid outfit: soft white or cream tunic, playful indigo sash, optional small scarf that never hides the face. Dunes and soft sunset behind them — adventurous but safe and photoreal. No animals. No logos. No text.`,
    videoHint: "Sand and cloth drift. Child face locked.",
  },
  {
    category: "DaryKids",
    title: "Tambour",
    body: `${ROLE} ${PRESENCE} CHILD festival drum-and-dance look for DARY. Same child face and age. Bright dancing clothes in Chad flag colours only: blue, yellow and red accents, embroidered kid shirt or dress, joyful motion pose still photoreal. Soft stage lights and blurred crowd colour behind — music and celebration energy. No logos. No readable text.`,
    videoHint: "Soft stage light pulse. Child face locked.",
  },
  {
    category: "Horizon",
    title: "Dune",
    body: `${CLEAN} ${PRESENCE} They now stand in a Sahel dune field at golden hour. Wind in linen, a quiet solar field and a distant maglev line behind them. ${TCHAD_PLACE} No text.`,
    videoHint: "Sand and fabric drift. Guests stay large. No text.",
  },
  {
    category: "Horizon",
    title: "Ridge",
    body: `${CLEAN} ${PRESENCE} They now stand on a sandstone ridge at late sun. Red mesas, an observatory silhouette, heat haze. Advanced science in an African landscape. ${TCHAD_PLACE} No text.`,
    videoHint: "Heat haze and grass. Guests stay large. No text.",
  },
  {
    category: "Horizon",
    title: "Court",
    body: `${CLEAN} ${PRESENCE} They now stand on a pale stone plaza between two parabolic metal arches in a future N’Djamena civic court. Evening lamps, reflecting water, climate towers in the haze. ${TCHAD_PLACE} No text.`,
    videoHint: "Plaza light, slight walk. Guests stay large. No text.",
  },
  {
    category: "Horizon",
    title: "Hearth",
    body: `${CLEAN} ${PRESENCE} They now stand in a laterite courtyard of earth houses with arched doors and solar glass roofs. Neem shade, late sun, a quiet workshop. Lived-in and sophisticated. ${TCHAD_PLACE} No text.`,
    videoHint: "Dry wind and cloth. Guests stay large. No text.",
  },
  {
    category: "Horizon",
    title: "Stone",
    body: `${CLEAN} ${PRESENCE} They now stand before red sandstone pillars in golden light. A small bronze-glass research camp at their base. Cinematic dust. ${TCHAD_PLACE} No text.`,
    videoHint: "Sand and cloth in the wind. Guests stay large. No text.",
  },
  {
    category: "Art",
    title: "Painting",
    body: `${CLEAN} Turn the picture into a classical oil painting of these exact people. Visible brush texture, museum light, no frame.`,
    videoHint: "Very subtle living-painting motion, eyes and light flicker, same face.",
  },
  {
    category: "Art",
    title: "Neon",
    body: `${CLEAN} They now stand under magenta and teal neon on a rain-wet street.`,
    videoHint: "Neon signs flicker, light rain, face locked.",
  },
  {
    category: "Art",
    title: "Film",
    body: `${CLEAN} They now appear as a 1970s film still. Grain, flare, muted colour.`,
    videoHint: "Soft grain and flare drift, identity locked.",
  },
  {
    category: "Art",
    title: "Ice",
    body: `${CLEAN} They now stand in a glacial glass atelier. Cool light, frost.`,
    videoHint: "Breath fog and light crystals, face stays the same.",
  },
  {
    category: "Birthday",
    title: "Cake",
    body: `${CLEAN} They now stand beside a towering celebration cake with lit candles. Warm tungsten, sugar flowers, bokeh. Birthday night, not a bakery catalogue.`,
    videoHint: "Candle flicker and bokeh drift. Guests stay large. No sharp text.",
  },
  {
    category: "Birthday",
    title: "Balloons",
    body: `${CLEAN} They now stand under a floor-to-ceiling balloon garland in jewel tones. Confetti motes in the air. Joyful and cinematic.`,
    videoHint: "Balloons sway, confetti drifts, guests locked large.",
  },
  {
    category: "Birthday",
    title: "Confetti",
    body: `${CLEAN} They now stand in a burst of gold and rose confetti against dark velvet. Frozen celebration, fashion-editorial light.`,
    videoHint: "Confetti hangs then falls slowly. Faces locked.",
  },
  {
    category: "Birthday",
    title: "Spark",
    body: `${CLEAN} They now stand in a night garden with sparklers and warm string lights. Ember glow on skin.`,
    videoHint: "Spark trails and string lights twinkle. Guests large.",
  },
  {
    category: "Wedding",
    title: "Aisle",
    body: `${CLEAN} They now stand on a petal-strewn wedding aisle at dusk. String lights, linen, hush. Romantic, not a stock chapel.`,
    videoHint: "Petals and string lights drift. Slow push-in. Guests large.",
  },
  {
    category: "Wedding",
    title: "Bloom",
    body: `${CLEAN} They now stand under a living flower wedding arch at golden hour. Silk, greenery, champagne light.`,
    videoHint: "Petals and fabric move in a warm breeze. Faces locked.",
  },
  {
    category: "Wedding",
    title: "Ballroom",
    body: `${CLEAN} They now stand in a candlelit wedding ballroom. Chandeliers, marble, champagne tones. Formal and tender.`,
    videoHint: "Chandelier shimmer, slow orbit, guests large.",
  },
  {
    category: "Wedding",
    title: "Garden",
    body: `${CLEAN} They now stand in a white-rose garden at late afternoon. Soft linen, honey light, quiet luxury.`,
    videoHint: "Leaves and linen move. Golden light holds. Faces locked.",
  },
  {
    category: "Party",
    title: "Disco",
    body: `${CLEAN} They now stand under a mirrorball. Shards of silver light, glossy floor, nightclub glamour.`,
    videoHint: "Mirrorball shards sweep. Slight body sway. Faces locked.",
  },
  {
    category: "Party",
    title: "Rooftop",
    body: `${CLEAN} They now stand on a night rooftop party. City lights, fairy lights, warm wind, glass in hand optional.`,
    videoHint: "City lights breathe. Hair in the wind. Guests large.",
  },
  {
    category: "Party",
    title: "Velvet",
    body: `${CLEAN} They now sit or stand in a velvet cocktail booth. Low lamps, amber drinks, intimate after-hours light.`,
    videoHint: "Lamp glow pulses softly. Identity locked.",
  },
  {
    category: "Party",
    title: "After",
    body: `${CLEAN} They now stand in an afterparty haze. Magenta and teal rim light, smoke, midnight energy.`,
    videoHint: "Haze drifts, rim light shifts, faces locked.",
  },
  {
    category: "Baby",
    title: "Bundle",
    body: `${CLEAN} They now stand in a soft baby-shower setting. Cream linen, a hanging mobile, morning light. Tender, not a catalogue.`,
    videoHint: "Mobile turns slowly. Soft light. Guests large.",
  },
  {
    category: "Baby",
    title: "Blush",
    body: `${CLEAN} They now stand among blush florals and pearls for a baby celebration. Powder light, silk, quiet joy.`,
    videoHint: "Florals drift. Powder light holds. Faces locked.",
  },
  {
    category: "Grad",
    title: "Cap",
    body: `${CLEAN} They now wear or hold a graduation cap in cinematic light. Hall columns or open sky behind them. Proud, large in frame.`,
    videoHint: "Tassel moves. Slow push-in. Guests large.",
  },
  {
    category: "Grad",
    title: "Hall",
    body: `${CLEAN} They now stand in a graduation hall. Warm wood, gold light, a sense of arrival.`,
    videoHint: "Hall lights shimmer. Identity locked.",
  },
  {
    category: "Atelier",
    title: "Astro",
    body: `${ROLE} Dress them in a realistic near-future African space-program astronaut suit: sand, bronze and off-white technical fabric, not cartoon chrome. Visor raised or clear enough that the same face stays fully visible. Place them in a rammed-earth and bronze-glass aerospace plaza at dusk, a quiet pad behind them. Lighting matches the suit. No flags. No text.`,
    videoHint: "Soft visor light and a slow push-in. Face locked. No text.",
  },
  {
    category: "Atelier",
    title: "Lab",
    body: `${ROLE} Dress them as a near-future research scientist: tailored lab coat over clothes that still suit this body, brass and glass instruments. Advanced African research lab of timber, bronze and matte instruments. Warm practical light. Believable science, not a comic lab. No neon. No flags. No text.`,
    videoHint: "Instrument lights breathe. Identity locked. No text.",
  },
  {
    category: "Atelier",
    title: "Duty",
    body: `${ROLE} Dress them in a dignified realistic modern or near-future Chadian army service uniform: sand, khaki and olive field dress, clean cut. Uniform and clothes only. No flags, no maps, no country names, no political slogans, no giant emblems as graphics. Rank marks if any stay small and unreadable. They stand in a laterite courtyard or quiet barracks at dusk. Photoreal, respectful. No text.`,
    videoHint: "Dusk wind in cloth. Face locked. No flags. No text.",
  },
  {
    category: "Atelier",
    title: "Clinic",
    body: `${ROLE} Dress them as a futuristic but believable doctor: sleek clinical coat, subtle brass details, professional. Calm timber-and-glass clinic, soft clinical light on the same skin. No cartoon scrubs costume. No flags. No text.`,
    videoHint: "Soft clinic light shift. Identity locked.",
  },
  {
    category: "Atelier",
    title: "Forge",
    body: `${ROLE} Dress them as a civil or aerospace engineer: hardhat or technical vest, practical near-future workwear that fits this body. Bronze-glass hangar or infrastructure workshop, tools in soft bokeh. Believable, not a superhero. No flags. No text.`,
    videoHint: "Hangar light drift. Face locked.",
  },
  {
    category: "Atelier",
    title: "Flight",
    body: `${ROLE} Dress them as a near-future aerospace or commercial pilot: realistic flight uniform, headset optional. Cockpit glass or dusk tarmac of an African aerospace field. Same face through any visor or glasses. No costume helmet covering the face. No flags. No text.`,
    videoHint: "Cockpit glow and a slow push-in. Face locked.",
  },
  {
    category: "Atelier",
    title: "Signal",
    body: `${ROLE} Dress them as a premium software and AI engineer: dark merino or tailored technical knit, quiet luxury, not a neon cyberpunk costume. Computing atelier of warm wood, matte screens and brass. Sophisticated African-future tech. No LED jacket. No flags. No text.`,
    videoHint: "Screen light breathes softly. Identity locked. No neon overload.",
  },
  {
    category: "Atelier",
    title: "Draft",
    body: `${ROLE} Dress them as an architect and urban designer: structured linen or technical wear, tracing tools. Studio with a physical model of laterite and bronze-glass towers, dusk through a window. Drawings stay out of focus with no readable text. No flags.`,
    videoHint: "Window light moves. Face locked. No sharp text.",
  },
  {
    category: "Atelier",
    title: "Solar",
    body: `${ROLE} Dress them as a renewable-energy specialist and solar engineer: technical field shirt, utility vest, believable kit. Golden-hour Sahel solar farm, climate-smart, cinematic. No flags. No text.`,
    videoHint: "Sun flare and cloth. Identity locked.",
  },
  {
    category: "Atelier",
    title: "Press",
    body: `${ROLE} Dress them as a professional field journalist and correspondent: field jacket, camera or recorder, serious, not a costume. Dusk street of a future African capital, warm shop light. No logos. No readable headlines. No flags.`,
    videoHint: "Street light flicker. Face locked. No text.",
  },
  {
    category: "Atelier",
    title: "Bench",
    body: `${ROLE} Dress them as a contemporary African judge: dignified robe with quiet gold-thread trim. Timber court interior, warm lamps, empty walls. No flags, no seals as giant graphics, no readable case names. Same person, same face.`,
    videoHint: "Lamp glow. Identity locked. No flags.",
  },
  {
    category: "Atelier",
    title: "Envoy",
    body: `${ROLE} Dress them as a diplomat: impeccable near-future tailored suit that fits this body. Civic hall of timber, brass and bronze-glass at dusk. No flags, no country names, no maps. Lighting matches the cloth. Same face.`,
    videoHint: "Window light. Face locked. No flags.",
  },
  {
    category: "Atelier",
    title: "Harvest",
    body: `${ROLE} Dress them as an agronomist: practical technical field clothes that fit this person. Climate-smart farm at golden hour, millet or irrigation, solar pumps far behind. Lived-in and sophisticated. No flags. No text.`,
    videoHint: "Warm wind and crops. Identity locked.",
  },
  {
    category: "XR",
    title: "Lunettes",
    body: `${ROLE} ${FACE_CLEAR} ${PRESENCE} They now wear premium mixed-reality glasses or a slim raised visor as a prop — thin frames, warm key light on the same skin. Behind them: Place de la Nation, N’Djamena, gold holographic rings in the dusk sky. ${TCHAD_PLACE} Face readable through the glasses. No logos. No text.`,
    videoHint: "Studio light breathes on the lenses. Face locked. No black visor.",
  },
  {
    category: "XR",
    title: "Salle XR",
    body: `${CLEAN} ${PHOTO_REAL} ${PRESENCE} They now stand in an indoor XR arena under the laterite parabolic vault of a future N’Djamena pavilion — bronze, glass, dusk leaking in, soft spatial wall-light. ${TCHAD_PLACE} Photoreal. No cartoon. No excessive neon. No logos. No text.`,
    videoHint: "Wall-light drifts slowly. Guests stay large. Face locked. No text.",
  },
  {
    category: "XR",
    title: "Jeu",
    body: `${CLEAN} ${PHOTO_REAL} ${PRESENCE} They now stand in a cinematic XR game lobby at a N’Djamena summit: laterite, brass, bronze-glass, a quiet volumetric stage. ${TCHAD_PLACE} Evening clothes that suit this person. Photoreal, not a cartoon. No logos. No text.`,
    videoHint: "Lobby light shimmers. Slow push-in. Face locked. No text.",
  },
  {
    category: "XR",
    title: "Spatial",
    body: `${CLEAN} ${PHOTO_REAL} ${PRESENCE} They now stand on a laterite street of future N’Djamena at blue hour — shop warmth, climate-smart towers, Place de la Nation pylons far behind. Soft mixed-reality gold wireframe panels float beside them, glyphs unreadable. ${TCHAD_PLACE} Same contemporary clothes. No Silicon Valley campus. No logos. No text.`,
    videoHint: "Street light and faint spatial panels drift. Guests large. Face locked.",
  },
  {
    category: "XR",
    title: "Holo",
    body: `${CLEAN} ${PHOTO_REAL} ${PRESENCE} They now stand in a holographic briefing at Place de la Nation, N’Djamena: bronze V, white pylons, volumetric gold light in the sky, civic plaza. ${TCHAD_PLACE} Photoreal gala lighting. No FGI, no UN, no logos, no readable slides. Same face.`,
    videoHint: "Holographic gold light breathes. Identity locked. No logos.",
  },
  {
    category: "XR",
    title: "Visor",
    body: `${ROLE} ${FACE_CLEAR} ${PRESENCE} They now wear a slim gold-rim visor, raised or clear enough that the same eyes stay fully visible. Gold Sahel night or a N’Djamena skyline behind them, warm wind, cinematic dusk. ${TCHAD_PLACE} Photoreal. No blacked-out headset. No text.`,
    videoHint: "Night wind in cloth, visor catchlight. Face locked. No text.",
  },
] as const;

export const PROMPT_RENAMES: Record<string, string> = {
  "Red carpet": "Carpet",
  "Editorial studio": "Studio",
  "Met night": "Gala",
  Astronaut: "Space",
  Superhero: "Hero",
  "Royal court": "Palace",
  "Rain Tokyo": "Rain",
  Tokyo: "Rain",
  "Desert dusk": "Desert",
  "Paris river": "Quay",
  Paris: "Quay",
  "Lagos light": "Pulse",
  Lagos: "Pulse",
  "Dubai gold": "Marina",
  Dubai: "Marina",
  "N'Djamena dusk": "Orbit",
  Globe: "Orbit",
  Arch: "Vault",
  Guard: "Arrival",
  Nation: "Forum",
  "Lake Chad": "Dune",
  Camels: "Dune",
  "Ennedi stone": "Stone",
  Rocks: "Stone",
  "Zakouma sun": "Ridge",
  Hills: "Ridge",
  "Grand Marché": "Hearth",
  Village: "Hearth",
  "Chadian cloth": "Forum",
  Square: "Court",
  "Oil painting": "Painting",
  "Neon night": "Neon",
  "Vintage film": "Film",
  "Ice atelier": "Ice",
  // Pre-province DARY city/region look keys → official 23 provinces
  Abeche: "Ouaddai",
  "Abéché": "Ouaddai",
  Moundou: "LogoneOccidental",
  Sarh: "MoyenChari",
  Doba: "LogoneOriental",
  Sara: "Mandoul",
  AmTiman: "Salamat",
  "Am Timan": "Salamat",
  Ennedi: "EnnediEst",
  MayoKebbi: "MayoKebbiEst",
  "Mayo-Kebbi": "MayoKebbiEst",
};
