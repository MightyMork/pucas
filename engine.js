/* Púcas trading card game: rules engine (no screen code).
   Rules: claude/PUCAS_RULEBOOK.md and the battle draft in DONRI_PUCAS.md.
   Normal: teams of 3, 1 gem a turn (save up to 5), one Help card a turn,
   swap costs 1 gem, one move ends your turn, +10 when Strong vs.
   Little: 1 Púca each, emeralds only, no Help cards, no swapping. */
(function (root) {
  "use strict";

  /* Type chart signed off by Mark, 21 Nov 2026 (claude/PUCAS_ROSTER.md):
     every type is Strong vs 2 and Careful of 2. Glimmer and Star beat each other. */
  var TYPES = {
    wave:    { name: "Wave",    col: "#3fb7a6", dark: "#13453f", beats: ["hearth", "stone"],  gem: "Sapphire" },
    hearth:  { name: "Hearth",  col: "#ef7a3a", dark: "#5a2414", beats: ["moss", "bog"],      gem: "Ruby" },
    moss:    { name: "Moss",    col: "#8bbf52", dark: "#2c4318", beats: ["wave", "bog"],      gem: "Emerald" },
    storm:   { name: "Storm",   col: "#8fb6d9", dark: "#2a4460", beats: ["wave", "hearth"],   gem: "Pearl" },
    stone:   { name: "Stone",   col: "#a9a39a", dark: "#46423c", beats: ["storm", "glimmer"], gem: "Quartz" },
    bog:     { name: "Bog",     col: "#b0803a", dark: "#4a3416", beats: ["stone", "star"],    gem: "Amber" },
    glimmer: { name: "Glimmer", col: "#b98ae0", dark: "#45305e", beats: ["star", "moss"],     gem: "Opal" },
    star:    { name: "Star",    col: "#e9d57a", dark: "#4a4220", beats: ["glimmer", "storm"], gem: "Diamond" }
  };
  function beats(a, b) { return TYPES[a].beats.indexOf(b) >= 0; }

  function mv(n, c, p, d, fx) { return { n: n, c: c, p: p, d: d, fx: fx || null }; }

  var CARDS = {
    dabbit:     { no: "001", name: "Dabbit",     ga: "madra uisce",  say: "MOD-ruh ISH-keh", type: "wave",   stage: 1, puff: 50,  rarity: 1, line: "dabbit",  kind: "Otter pup",        home: "The Wild North, Donegal",
                  moves: [mv("Pebble Toss", 1, 10, "A quick throw that never misses."), mv("Splash", 2, 30, "A big cold wave.")] },
    sparkit:    { no: "002", name: "Sparkit",    ga: "sionnach",     say: "SHUN-ukh",        type: "hearth", stage: 1, puff: 50,  rarity: 1, line: "sparkit", kind: "Fox cub",          home: "The Cave Plains, Roscommon",
                  moves: [mv("Pounce", 1, 10, "Quick as a fox, and just as cheeky."), mv("Ember Flick", 2, 30, "Warm sparks from its tail.")] },
    mossnub:    { no: "003", name: "Mossnub",    ga: "gráinneog",    say: "GRAWN-yog",       type: "moss",   stage: 1, puff: 50,  rarity: 1, line: "mossnub", kind: "Hedgehog",         home: "The Old Woods, Leitrim",
                  moves: [mv("Apple Bonk", 1, 10, "A friendly bonk with a red apple."), mv("Roll Up", 2, 30, "Rolls into a spiky ball. Takes 10 less next turn.", "guard")] },
    splashtail: { no: "004", name: "Splashtail", ga: "madra uisce",  say: "MOD-ruh ISH-keh", type: "wave",   stage: 2, puff: 80,  rarity: 2, line: "dabbit",  kind: "Young otter",      home: "The Wild North, Donegal",
                  moves: [mv("Pebble Sling", 2, 30, "Flicks its lucky pebble. Never misses."), mv("Tide Rush", 3, 50, "Rides a wave in.")] },
    dobharchu:  { no: "005", name: "Dobharchú",  ga: "an Dobharchú", say: "un DOW-ar-koo",   type: "wave",   stage: 3, puff: 120, rarity: 4, line: "dabbit",  kind: "Water-hound",      home: "The loughs of the north-west",
                  moves: [mv("Lough Guard", 3, 40, "Stands firm. Takes 10 less next turn.", "guard"), mv("Rolling Wave", 4, 95, "A great wave rolls in.")] },
    emberbrush: { no: "006", name: "Emberbrush", ga: "sionnach",     say: "SHUN-ukh",        type: "hearth", stage: 2, puff: 80,  rarity: 2, line: "sparkit", kind: "Young fox",        home: "The Cave Plains, Roscommon",
                  moves: [mv("Quick Pounce", 2, 30, "Fast as a flicker."), mv("Ember Burst", 3, 50, "A burst of warm sparks.")] },
    cruachan:   { no: "007", name: "Cruachan",   ga: "sionnach",     say: "SHUN-ukh",    type: "hearth", stage: 3, puff: 120, rarity: 4, line: "sparkit", kind: "Fire fox",         home: "The cave gate at Rathcroghan",
                  moves: [mv("Cave Glow", 3, 40, "A warm glow. Gets 10 Puff back.", "heal"), mv("Turf Fire", 4, 95, "A sweep of glowing sparks.")] },
    thornback:  { no: "008", name: "Thornback",  ga: "gráinneog",    say: "GRAWN-yog",       type: "moss",   stage: 2, puff: 80,  rarity: 2, line: "mossnub", kind: "Young hedgehog",   home: "The Old Woods, Leitrim",
                  moves: [mv("Thorn Poke", 2, 30, "A quick, prickly poke."), mv("Blossom Roll", 3, 50, "Rolls into a spiky ball. Takes 10 less next turn.", "guard")] },
    whitethorn: { no: "009", name: "Whitethorn", ga: "Sceach Gheal", say: "SHKAKH yal",      type: "moss",   stage: 3, puff: 120, rarity: 4, line: "mossnub", kind: "Guardian hedgehog", home: "The lone hawthorn",
                  moves: [mv("Hedge Shield", 3, 40, "A wall of thorns. Takes 10 less next turn.", "guard"), mv("Petal Storm", 4, 95, "A shower of hawthorn petals.")] },
    /* New families for testing: stand-in art, names still to check */
    hopsy:      { no: "010", name: "Hopsy",      ga: "giorria",     say: "GIR-ee-uh",     type: "glimmer", stage: 1, puff: 50,  rarity: 1, line: "hopsy",   kind: "Baby hare",         home: "The Curragh, Kildare",
                  moves: [mv("Hop Skip", 1, 10, "A bouncy little hop."), mv("Starlight", 2, 30, "Twinkly light. Pick up a card.", "draw")] },
    moonhopper: { no: "011", name: "Moonhopper", ga: "giorria",     say: "GIR-ee-uh",     type: "glimmer", stage: 2, puff: 80,  rarity: 2, line: "hopsy",   kind: "Young hare",        home: "The Curragh, Kildare",
                  moves: [mv("Moon Leap", 2, 30, "A leap as high as the moon."), mv("Starlight Rain", 3, 50, "Falling stars. Pick up a card.", "draw")] },
    gealach:    { no: "012", name: "Gealach",    ga: "an Ghealach", say: "un YAL-ukh",    type: "glimmer", stage: 3, puff: 120, rarity: 4, line: "hopsy",   kind: "Moon hare",         home: "The Curragh, Kildare",
                  moves: [mv("Silver Hop", 3, 40, "Gets 10 Puff back.", "heal"), mv("Moonbeam", 4, 95, "A beam of pure moonlight.")] },
    cairnie:    { no: "013", name: "Cairnie",    ga: "broc",        say: "bruck",         type: "stone",   stage: 1, puff: 50,  rarity: 1, line: "cairnie", kind: "Badger cub",        home: "The drumlin hills, Monaghan",
                  moves: [mv("Dig Dig", 1, 10, "Digs up a little stone."), mv("Stone Roll", 2, 30, "Takes 10 less next turn.", "guard")] },
    cairnback:  { no: "014", name: "Cairnback",  ga: "broc",        say: "bruck",         type: "stone",   stage: 2, puff: 80,  rarity: 2, line: "cairnie", kind: "Young badger",      home: "The drumlin hills, Monaghan",
                  moves: [mv("Rock Bump", 2, 30, "A bump with its stony back."), mv("Cairn Crash", 3, 50, "Down come the stones.")] },
    brocmor:    { no: "015", name: "Brocmór",    ga: "Broc Mór",    say: "bruck MORE",    type: "stone",   stage: 3, puff: 120, rarity: 3, line: "cairnie", kind: "Great badger",      home: "The drumlin hills, Monaghan",
                  moves: [mv("Stone Wall", 3, 40, "Takes 10 less next turn.", "guard"), mv("Landslide", 4, 95, "The whole hill rumbles.")] },
    bogbop:     { no: "016", name: "Bogbop",     ga: "cnádán",      say: "KNAW-dawn",     type: "bog",     stage: 1, puff: 50,  rarity: 1, line: "bogbop",  kind: "Natterjack toad",   home: "The Bog Heart, Offaly",
                  moves: [mv("Croak", 1, 10, "A very loud croak."), mv("Bog Splat", 2, 30, "Mud! The other Púca's next move does 10 less.", "mist")] },
    bogbellow:  { no: "017", name: "Bogbellow",  ga: "cnádán",      say: "KNAW-dawn",     type: "bog",     stage: 2, puff: 80,  rarity: 2, line: "bogbop",  kind: "Young toad",        home: "The Bog Heart, Offaly",
                  moves: [mv("Big Croak", 2, 30, "So loud the reeds shake."), mv("Mud Wave", 3, 50, "A wave of soft bog mud.")] },
    monog:      { no: "018", name: "Mónóg",      ga: "cnádán",       say: "KNAW-dawn",     type: "bog",     stage: 3, puff: 120, rarity: 3, line: "bogbop",  kind: "Bog keeper",        home: "The Bog Heart, Offaly",
                  moves: [mv("Peat Puff", 3, 40, "The other Púca's next move does 10 less.", "mist"), mv("Bog Flood", 4, 95, "The bog rises up.")] },
    puffle:     { no: "019", name: "Puffle",     ga: "puifín",      say: "PWIF-een",      type: "storm",   stage: 1, puff: 50,  rarity: 1, line: "puffle",  kind: "Puffin chick",      home: "The causeway cliffs, Antrim",
                  moves: [mv("Peck", 1, 10, "A tiny peck."), mv("Gust", 2, 30, "A gust of sea wind.")] },
    gustbeak:   { no: "020", name: "Gustbeak",   ga: "puifín",      say: "PWIF-een",      type: "storm",   stage: 2, puff: 80,  rarity: 2, line: "puffle",  kind: "Young puffin",      home: "The causeway cliffs, Antrim",
                  moves: [mv("Wing Flap", 2, 30, "Flap flap flap!"), mv("Sea Squall", 3, 50, "A squall off the sea.")] },
    toirni:     { no: "021", name: "Toirní",     ga: "puifín",      say: "PWIF-een",       type: "storm",   stage: 3, puff: 120, rarity: 3, line: "puffle",  kind: "Thunder puffin",    home: "The causeway cliffs, Antrim",
                  moves: [mv("Thunder Dive", 3, 45, "Dives like a bolt."), mv("Storm Call", 4, 100, "Calls up the whole storm.")] },
    /* Batch 1 (Mark, 3 Dec 2026): bear, dolphin and pine marten. Data: Donri › Docs › PUCAS_BATCH1_DATA.md.
       Irish still to proofread. Boireann (144) is the bear line's story card, not in packs. */
    cubbit:     { no: "024", name: "Cubbit",      ga: "béar",        say: "BAIR",          type: "stone",  stage: 1, puff: 50,  rarity: 1, line: "cubbit",  kind: "Bear cub",          home: "Aillwee Cave, the Burren, Clare",
                  moves: [mv("Tumble", 1, 10, "Rolls over and bumps right into them."), mv("Burren Hug", 2, 30, "A big bear hug. Takes 10 less next turn.", "guard")] },
    cavegrumble:{ no: "025", name: "Cavegrumble", ga: "béar",        say: "BAIR",          type: "stone",  stage: 2, puff: 80,  rarity: 2, line: "cubbit",  kind: "Young bear",        home: "Aillwee Cave, the Burren, Clare",
                  moves: [mv("Grumble", 2, 30, "A low grumble rolls out of the cave."), mv("Shoulder Slam", 3, 50, "Stony shoulders first!")] },
    mathuin:    { no: "026", name: "Mathúin",     ga: "béar",     say: "BAIR",      type: "stone",  stage: 3, puff: 120, rarity: 3, line: "cubbit",  kind: "Great bear",        home: "Aillwee Cave, the Burren, Clare",
                  moves: [mv("Limestone Guard", 3, 40, "Curls behind its stony back. Takes 10 less next turn.", "guard"), mv("Burren Quake", 4, 95, "The whole stone pavement shakes.")] },
    splishy:    { no: "027", name: "Splishy",     ga: "deilf",       say: "delf",          type: "wave",   stage: 1, puff: 50,  rarity: 1, line: "splishy", kind: "Dolphin calf",      home: "Dingle harbour, Kerry",
                  moves: [mv("Squirt", 1, 10, "A cheeky squirt from its blowhole."), mv("Happy Clicks", 2, 30, "Clicks and whistles. Pick up a card.", "draw")] },
    surfspin:   { no: "028", name: "Surfspin",    ga: "deilf",       say: "delf",          type: "wave",   stage: 2, puff: 80,  rarity: 2, line: "splishy", kind: "Young dolphin",     home: "Dingle harbour, Kerry",
                  moves: [mv("Spin Flip", 2, 30, "A spinning leap out of the water."), mv("Surf Crash", 3, 50, "Rides the surf right in.")] },
    deilf:      { no: "029", name: "Deilf",       ga: "an Deilf",    say: "un DELF",       type: "wave",   stage: 3, puff: 120, rarity: 3, line: "splishy", kind: "Bottlenose dolphin", home: "Dingle harbour, Kerry",
                  moves: [mv("Harbour Song", 3, 40, "A whistle across the harbour. Gets 10 Puff back.", "heal"), mv("Crest Wave", 4, 95, "Rides the biggest wave in Dingle Bay.")] },
    scampit:    { no: "030", name: "Scampit",     ga: "cat crainn",  say: "kot KRAN",      type: "hearth", stage: 1, puff: 50,  rarity: 1, line: "scampit", kind: "Pine marten kit",   home: "The Slieve Bloom woods, Laois",
                  moves: [mv("Nibble", 1, 10, "A tiny, cheeky nibble."), mv("Tree Scamper", 2, 30, "Up and down the tree so fast that the other Púca's next move does 10 less.", "mist")] },
    branchdash: { no: "031", name: "Branchdash",  ga: "cat crainn",  say: "kot KRAN",      type: "hearth", stage: 2, puff: 80,  rarity: 2, line: "scampit", kind: "Young pine marten", home: "The Slieve Bloom woods, Laois",
                  moves: [mv("Branch Leap", 2, 30, "Leaps from branch to branch."), mv("Glow Dash", 3, 50, "A dash with its bib glowing bright.")] },
    catcrainn:  { no: "032", name: "Cat Crainn",  ga: "cat crainn",  say: "kot KRAN",      type: "hearth", stage: 3, puff: 120, rarity: 3, line: "scampit", kind: "Tree cat",          home: "The Slieve Bloom woods, Laois",
                  moves: [mv("Fire Tail Flash", 3, 40, "Its ember tail flashes. The other Púca's next move does 10 less.", "mist"), mv("Ember Glow Rush", 4, 95, "A rush of warm, glowing embers.")] },
    /* Batch 2 (Mark, 3 Dec 2026): robin, wren and wolf. Data: Donri › Docs › PUCAS_BATCH2_DATA.md. Irish still to proofread.
       The wolf line grows on into Mac Tíre (stage 4, Mythic). */
    cheepit:    { no: "033", name: "Cheepit",     ga: "spideog",     say: "SPID-ohg",      type: "hearth", stage: 1, puff: 50,  rarity: 1, line: "cheepit", kind: "Robin chick",       home: "The holly woods on Howth Head, Dublin",
                  moves: [mv("Peep Peep", 1, 10, "A tiny peep with its beak wide open."), mv("Holly Hop", 2, 30, "Hops along the holly and finds something. Pick up a card.", "draw")] },
    hollybreast:{ no: "034", name: "Hollybreast", ga: "spideog",     say: "SPID-ohg",      type: "hearth", stage: 2, puff: 80,  rarity: 2, line: "cheepit", kind: "Young robin",       home: "The holly woods on Howth Head, Dublin",
                  moves: [mv("Holly Flutter", 2, 30, "A quick flutter through the holly leaves."), mv("Red Breast Puff", 3, 50, "Puffs out its new red breast, proud as can be.")] },
    spideog:    { no: "035", name: "Spideog",     ga: "spideog",     say: "SPID-ohg",      type: "hearth", stage: 3, puff: 120, rarity: 3, line: "cheepit", kind: "Robin",             home: "The holly woods on Howth Head, Dublin",
                  moves: [mv("Hearth Song", 3, 40, "A warm winter song. Gets 10 Puff back.", "heal"), mv("Robin's Glow", 4, 95, "Its red breast glows like a hearth fire.")] },
    tiptail:    { no: "036", name: "Tiptail",     ga: "dreoilín",    say: "DROH-leen",     type: "stone",  stage: 1, puff: 50,  rarity: 1, line: "tiptail", kind: "Wren chick",        home: "The dry-stone walls of Dingle, Kerry",
                  moves: [mv("Tail Flick", 1, 10, "Flicks its stubby tail up, ready to go."), mv("Wall Hide", 2, 30, "Tucks into a gap in the stone wall. Takes 10 less next turn.", "guard")] },
    wallsinger: { no: "037", name: "Wallsinger",  ga: "dreoilín",    say: "DROH-leen",     type: "stone",  stage: 2, puff: 80,  rarity: 2, line: "tiptail", kind: "Young wren",        home: "The dry-stone walls of Dingle, Kerry",
                  moves: [mv("Loud Trill", 2, 30, "So loud, for such a small bird!"), mv("Stone Hop", 3, 50, "Hops from stone to stone along the wall.")] },
    dreoilin:   { no: "038", name: "Dreoilín",    ga: "dreoilín",    say: "DROH-leen",     type: "stone",  stage: 3, puff: 120, rarity: 3, line: "tiptail", kind: "Wren",              home: "The dry-stone walls of Dingle, Kerry",
                  moves: [mv("Wall Song", 3, 40, "A song so loud that the other Púca's next move does 10 less.", "mist"), mv("Highest Flight", 4, 95, "Rides up past the eagle to fly highest of all.")] },
    howlit:     { no: "039", name: "Howlit",      ga: "mac tíre",    say: "mok TEER-eh",   type: "glimmer", stage: 1, puff: 50, rarity: 1, line: "howlit",  kind: "Wolf pup",          home: "The hills round Brownshill, Carlow",
                  moves: [mv("Paw Pounce", 1, 10, "A floppy pounce on too-big paws."), mv("Little Howl", 2, 30, "A tiny howl at the moon. The other Púca's next move does 10 less.", "mist")] },
    silverhowl: { no: "040", name: "Silverhowl",  ga: "mac tíre",    say: "mok TEER-eh",   type: "glimmer", stage: 2, puff: 80, rarity: 2, line: "howlit",  kind: "Young wolf",        home: "The hills round Brownshill, Carlow",
                  moves: [mv("Hill Run", 2, 30, "Races over the Carlow hills."), mv("Silver Ruff", 3, 50, "Shakes out its silver ruff and charges in.")] },
    faolchu:    { no: "041", name: "Faolchú",     ga: "mac tíre",     say: "mok TEER-eh",     type: "glimmer", stage: 3, puff: 120, rarity: 3, line: "howlit", kind: "Grey wolf",         home: "The hills round Brownshill, Carlow",
                  moves: [mv("Pack Call", 3, 40, "Calls the pack close. Gets 10 Puff back.", "heal"), mv("Starlight Chase", 4, 95, "Runs under the stars, its forehead mark shining.")] },
    /* Batch 3 (Mark, 3 Dec 2026; last art 4 Dec): cow and basking shark. Data: Donri › Docs › PUCAS_BATCH3_DATA.md. Irish still to proofread. */
    moobit:     { no: "042", name: "Moobit",        ga: "lao",           say: "lay",                   type: "stone", stage: 1, puff: 50,  rarity: 1, line: "moobit", kind: "Calf",                home: "The Cooley Mountains, Louth",
                  moves: [mv("Little Moo", 1, 10, "A small, surprised moo."), mv("Clover Munch", 2, 30, "Munches sweet clover. Gets 10 Puff back.", "heal")] },
    heatherhorn:{ no: "043", name: "Heatherhorn",   ga: "tarbh",         say: "TAR-uv",                type: "stone", stage: 2, puff: 80,  rarity: 2, line: "moobit", kind: "Young bull",          home: "The Cooley Mountains, Louth",
                  moves: [mv("Horn Nudge", 2, 30, "A push with its little new horns."), mv("Hill Charge", 3, 50, "Trots up the hill, then down with a thump.")] },
    donncuailnge:{ no: "044", name: "Donn Cuailnge", ga: "tarbh", say: "TAR-uv",       type: "stone", stage: 3, puff: 120, rarity: 4, line: "moobit", kind: "The Brown Bull of Cooley", home: "The Cooley Mountains, Louth",
                  moves: [mv("Mighty Bellow", 3, 40, "A bellow that shakes the Cooley hills. The other Púca's next move does 10 less.", "mist"), mv("Brown Bull Rush", 4, 95, "The great bull of the Táin thunders in.")] },
    basky:      { no: "045", name: "Basky",         ga: "liamhán gréine", say: "LEE-uh-vawn GRAY-nyeh", type: "wave",  stage: 1, puff: 50,  rarity: 1, line: "basky",  kind: "Basking shark pup",   home: "Keem Bay, Achill, Mayo",
                  moves: [mv("Bubble Gulp", 1, 10, "A gulp that blows a bubble."), mv("Wide Scoop", 2, 30, "Opens its round mouth and scoops. Pick up a card.", "draw")] },
    wideyawn:   { no: "046", name: "Wideyawn",      ga: "liamhán gréine", say: "LEE-uh-vawn GRAY-nyeh", type: "wave",  stage: 2, puff: 80,  rarity: 2, line: "basky",  kind: "Young basking shark", home: "Keem Bay, Achill, Mayo",
                  moves: [mv("Fin Glide", 2, 30, "Glides past with its fin up like a sail."), mv("Big Gulp", 3, 50, "A great big gulp of sea.")] },
    liamhan:    { no: "047", name: "Liamhán",       ga: "liamhán gréine",       say: "LEE-uh-vawn GRAY-nyeh",           type: "wave",  stage: 3, puff: 120, rarity: 3, line: "basky",  kind: "Basking shark",       home: "Keem Bay, Achill, Mayo",
                  moves: [mv("Sun Bask", 3, 40, "Basks in the sun, calm and steady. Takes 10 less next turn.", "guard"), mv("Giant Sweep", 4, 95, "Its great tail sweeps a wave in.")] },
    mactire:    { no: "022", name: "Mac Tíre",   ga: "mac tíre",    say: "mok TEER-eh",   type: "glimmer", stage: 4, puff: 140, rarity: 5, line: "howlit", kind: "Grey wolf (Mythic)", home: "Brownshill, Carlow", mythic: 1,
                  moves: [mv("Moon Howl", 3, 45, "The other Púca's next move does 10 less.", "mist"), mv("Silver Run", 4, 95, "Runs like moonlight on the hills.")] },
    mor:        { no: "023", name: "Mór",        ga: "an fia mór",  say: "un FEE-uh MORE", type: "bog",    stage: 3, puff: 140, rarity: 5, line: "mor",     kind: "Giant elk (Mythic)", home: "The Bog Heart, Offaly", mythic: 1,
                  moves: [mv("Antler Shield", 3, 45, "Takes 10 less next turn.", "guard"), mv("Ancient Stomp", 4, 95, "10,000 years of sleep, one big stomp.")] }
  };
  /* Puff changes with the game: big-kid matches use big Puff for long, back-and-forth
     matches; Little mode uses the small numbers (20 Nov 2026). */
  var PUFF = { 1: 120, 2: 220, 3: 340 }, LITTLE_PUFF = { 1: 50, 2: 80, 3: 120 };
  function puffFor(id, little) { var c = CARDS[id]; return little ? (c.mythic ? 140 : LITTLE_PUFF[c.stage]) : c.puff; }
  Object.keys(CARDS).forEach(function (k) { CARDS[k].id = k; CARDS[k].puff = CARDS[k].mythic ? 380 : PUFF[CARDS[k].stage]; });


  /* Story card backs (from the Púcas trading cards canvas). */
  function st(no, lives, loves, habit, fact, legend) { return { no: no, lives: lives, loves: loves, habit: habit, fact: fact, legend: legend }; }
  var STORY = {
    dabbit: st("001", "Rock pools under the cliffs of the Wild North, Donegal", "Sliding down wet rocks into the sea", "Keeps a favourite pebble tucked under its arm, even when asleep", "Real otters hold hands while they sleep so they don't drift apart.", "The Dobharchú guards the loughs of the north-west. It only shows itself to children who are kind to the water."),
    sparkit: st("002", "A warm den by the cave at Rathcroghan, Roscommon", "Curling up in warm turf ashes", "Its tail tip glows just before it sneezes", "A fox can hear a mouse squeak from 100 metres away.", "Long ago, bright creatures came out of the cave at Rathcroghan. Cruachan stayed to keep the fire burning at the cave mouth, so every traveller can find the way."),
    mossnub: st("003", "Under the lone hawthorn tree in the Old Woods", "Beetles and fallen apples", "Rolls up into a ball when it laughs", "A hedgehog has about 5,000 spines.", "Nobody cuts a lone hawthorn, because Whitethorn sleeps in its roots and keeps the doorway open."),
    splashtail: st("004", "The rock pools and sea caves of the Wild North, Donegal", "Racing the waves back to shore", "Wears its lucky pebble on a cord and checks it is still there", "Otters can close their ears and noses when they dive under the water.", "Splashtail practises guarding the rock pools every evening, getting ready to become the Dobharchú."),
    dobharchu: st("005", "Deep, quiet loughs in the north-west of Ireland", "Moonlit swims and children who are kind to the water", "Its glowing stone shines brighter when someone nearby is sad", "Otters live along rivers, lakes and coasts all over Ireland.", "Old stories from Glenade Lough tell of a great water-hound. Ours guards the loughs and only shows itself to kind children."),
    emberbrush: st("006", "The grassy mounds around the cave at Rathcroghan, Roscommon", "Chasing its own glowing tail", "Its tail flickers brighter when it is excited", "Young foxes leave home in their first autumn to find a place of their own.", "Emberbrush keeps watch at the cave mouth on cold nights, learning the old songs of the doorway."),
    cruachan: st("007", "The cave gate at Rathcroghan, Roscommon", "Telling old stories by the turf fire", "Curls its tail around itself like a warm blanket", "Rathcroghan in Roscommon was the royal seat of Connacht, home of Queen Medb in the old tales.", "Long ago, bright creatures came out of the cave at Rathcroghan. Cruachan stayed to keep the fire burning at the cave mouth, so every traveller can find the way."),
    thornback: st("008", "Under the hawthorn hedges of the Old Woods", "Haws, the red hawthorn berries", "Shakes off petals like confetti when it laughs", "Hawthorn flowers are called May blossom because they open in May.", "Every spring Thornback's back bursts into blossom, just like the lone hawthorn where Whitethorn sleeps."),
    hopsy: st("010", "The wide grassy plains of the Curragh, Kildare", "Moonlit races across the grass", "Its ears glow lilac when it is happy", "A baby hare is called a leveret. It is born with fur and its eyes open.", "Hares see the doorways to Wild Éire first. Some say they can hear the stars."),
    moonhopper: st("011", "The Curragh, Kildare", "Jumping over moonbeams", "Stamps its foot to say hello", "Hares do not live in burrows. They rest in a dip in the grass called a form.", "On the night of a full moon, Moonhopper hops higher than the hawthorn trees."),
    gealach: st("012", "The Curragh under the full moon", "Quiet nights and shooting stars", "Its moon mark gets brighter as the night goes on", "Gealach is an Irish word for the moon.", "When the moon is full, Gealach lights the way home for lost Púcas."),
    cairnie: st("013", "A sett in the drumlin hills of Monaghan", "Digging, worms and blackberries", "Collects shiny stones and lines them up", "Badgers keep their homes, called setts, clean and bring in fresh bedding.", "Cairnie helps build the dry stone walls that keep Wild Éire's fields safe."),
    cairnback: st("014", "The drumlin hills of Monaghan", "Stacking stones into little cairns", "Grows tiny stones on its back like a wall", "A badger's sett can have lots of tunnels and many doors.", "Every stone on Cairnback's back is from a wall it helped to mend."),
    brocmor: st("015", "Under the oldest hill in Monaghan", "Moss beds and long naps", "Moss grows on its stones like a crown", "Broc is the Irish word for badger, and mór means big.", "Brocmór guards the old stone circles and keeps them standing."),
    bogbop: st("016", "Bog pools in the Bog Heart, Offaly", "Puddles, beetles and singing at night", "Its croak sounds like a drum: bop, bop, bop!", "The natterjack is Ireland's only toad. Real ones only live in Kerry and Wexford.", "On warm nights, Bogbop sings the bog awake."),
    bogbellow: st("017", "The Bog Heart, Offaly", "Mud baths", "Puffs up its throat like a balloon when it sings", "Natterjack toads walk and run instead of hopping.", "Bogbellow's song can be heard all across the bog."),
    monog: st("018", "The deepest part of the Bog Heart", "Bog cotton and long, slow days", "Grows reeds like a little hat", "Bogs grow very slowly, about 1 millimetre a year.", "Mónóg keeps the bog's secrets, buried deep and safe."),
    puffle: st("019", "The causeway cliffs of Antrim", "Small fish and windy days", "Waddles when it walks and zooms when it flies", "A puffin can carry lots of small fish in its beak at once.", "Puffle races the gulls along the giant's stepping stones."),
    gustbeak: st("020", "The causeway cliffs of Antrim", "Flying into the wind", "Its beak gets brighter in spring", "Puffins flap their wings very fast, up to 400 times a minute.", "Gustbeak can feel a storm coming before the clouds do."),
    toirni: st("021", "The stormy sea cliffs of Antrim", "Thunder and big waves", "Little sparks crackle on its wings", "Toirneach is the Irish word for thunder.", "When the sky rumbles over the Sea of Moyle, it is Toirní saying hello."),
    mactire: st("022", "The hills around Brownshill, Carlow", "Running under the moon with friends", "Howls softly to the stars every night", "Mac tíre means wolf in Irish. It means son of the land.", "Wolves are gone from our Ireland, but in Wild Éire the grey wolf still runs. It became Mythic."),
    mor: st("023", "Asleep deep in the Bog Heart, Offaly", "Long, long sleeps", "Its antlers are wider than a car", "The giant Irish elk had antlers up to 3.6 metres wide.", "Mór slept in the bog for 10,000 years. Now it is Mythic, and it woke up to meet you."),
    cubbit: st("024", "A snug corner of Aillwee Cave, in the Burren", "Rolling down grassy slopes", "Falls asleep in the middle of playing", "Brown bears lived in Ireland long ago. Their bones have been found in caves in the Burren."),
    cavegrumble: st("025", "The caves under the Burren", "Sniffing out wild honey", "Grumbles when it's happy, too", "Bear cubs are born in the middle of winter, while their mother sleeps in her den."),
    mathuin: st("026", "The deepest cave in the Burren", "Blue gentians in the spring", "Moss grows on its stones while it naps", "A bear bone found in a cave in Clare shows that people were in Ireland about 12,500 years ago."),
    splishy: st("027", "The calm water of Dingle harbour", "Racing the waves into the harbour", "Clicks a hello to every seal it meets", "A friendly bottlenose dolphin called Fungie lived in Dingle harbour for 37 years, and swam beside people every day."),
    surfspin: st("028", "The waves at the mouth of Dingle Bay", "Spinning out of the surf", "Spins three times before it dives", "Dolphins rest one half of their brain at a time, so they can keep swimming while they sleep."),
    deilf: st("029", "The deep water off Dingle", "Sea-foam and moonlit waves", "Leaves a trail of foam wherever it goes", "Each bottlenose dolphin has its own whistle, a bit like a name."),
    scampit: st("030", "A hollow tree in the Slieve Bloom woods", "Wild raspberries", "Hides snacks and forgets where", "Pine marten kits are born blind and stay snug in the den for about two months."),
    branchdash: st("031", "The treetops of the Slieve Bloom woods", "Jumping the gaps between trees", "Never touches the ground if it can help it", "Pine martens chase grey squirrels, and that helps our red squirrels come back."),
    catcrainn: st("032", "The oldest pine in the Slieve Bloom woods", "Warm sunny branches", "Its tail glows brighter at bedtime", "Cat crainn means \"tree cat\" in Irish, but it is really a cousin of the otter and the badger."),
    cheepit: st("033", "A nest in the holly woods on Howth Head", "Worms after the rain", "Opens its beak wide whenever anyone walks past", "Robin chicks hatch with no feathers and their eyes shut. Mum and Dad bring them food all day long."),
    hollybreast: st("034", "The holly trees above the sea at Howth", "Red holly berries in winter", "Checks every day to see if its breast is redder yet", "Young robins have speckled brown chests at first. The red breast grows in by the autumn."),
    spideog: st("035", "The oldest holly tree on Howth Head", "Singing on frosty mornings", "Follows anyone who is digging, just in case a worm turns up", "Robins keep singing all through the winter, when most other birds have gone quiet."),
    tiptail: st("036", "A gap in a dry-stone wall near Dingle", "Tiny spiders and beetles", "Its tail pops straight up when it is excited", "The wren is one of Ireland's smallest birds, but it has one of the loudest songs."),
    wallsinger: st("037", "The top of the dry-stone walls of Dingle", "Singing louder than everyone else", "Sings with its tail pointing straight at the sky", "On cold winter nights, lots of wrens squeeze into one snug hole to keep each other warm."),
    dreoilin: st("038", "The tallest dry-stone wall in Dingle", "A crown of golden straw", "Puffs up its little chest whenever an eagle flies over", "The father wren builds a few nests, and the mother wren picks the one she likes best."),
    howlit: st("039", "A den in the hills round Brownshill, Carlow", "Chasing its own white tail tip", "Trips over its own big paws", "Wolf pups are born deaf and blind, and they stay snug in the den for their first few weeks."),
    silverhowl: st("040", "The hills round Brownshill, Carlow", "Running with the pack at dusk", "Howls along whenever anyone sings", "Wolves howl to call their pack together, and a howl can be heard for miles."),
    faolchu: st("041", "The top of the hill at Brownshill", "Moonlit nights on the hills", "Its star mark glows brighter when the moon is full", "Wolves lived in Ireland for thousands of years. The last one is said to have lived in Carlow, about 240 years ago."),
    moobit: st("042", "The green slopes of the Cooley Mountains", "Clover and buttercups", "Its knobbly knees wobble when it runs", "A calf can stand up and walk within an hour of being born."),
    heatherhorn: st("043", "The heather on the Cooley hills", "Rolling in purple heather", "Always has a sprig of heather stuck on a horn", "Cows chew their food twice: they bring it back up and chew it again. This is called chewing the cud."),
    donncuailnge: st("044", "The top of the Cooley Mountains", "Sunny days and wide green valleys", "Lets the little calves slide down its back", "In ancient Ireland, cattle were treasure. People counted how rich someone was by their cows.", "In the Táin, one of the oldest stories in Ireland, everyone wanted the Brown Bull of Cooley. It was so big that fifty children could play on its back."),
    basky: st("045", "The clear green water of Keem Bay, Achill", "Warm sunny water", "Yawns whenever it is happy", "The basking shark is the second-biggest fish in the world, after the whale shark."),
    wideyawn: st("046", "Just under the waves of Keem Bay", "Floating near the top in the sun", "Its yawn is wider than it is", "It swims with its huge mouth open to catch tiny plankton. It is gentle and harmless."),
    liamhan: st("047", "The open sea off Achill", "Summer sunshine on the water", "Little fish ride along beside it like friends", "Its Irish name, liamhán gréine, means 'shark of the sun', because it basks near the top of the sea on sunny days."),
    whitethorn: st("009", "In the roots of the lone hawthorn tree, in an old fairy fort", "Quiet mornings and the first blossom of May", "Hums so softly the hawthorn flowers sway", "People in Ireland have long left lone hawthorn trees uncut, believing they belong to the fairies.", "Nobody cuts a lone hawthorn, because Whitethorn sleeps in its roots and keeps the doorway open.")
  };
  var LINES = {
    dabbit:  ["dabbit", "splashtail", "dobharchu"],
    sparkit: ["sparkit", "emberbrush", "cruachan"],
    mossnub: ["mossnub", "thornback", "whitethorn"],
    hopsy:   ["hopsy", "moonhopper", "gealach"],
    cairnie: ["cairnie", "cairnback", "brocmor"],
    bogbop:  ["bogbop", "bogbellow", "monog"],
    puffle:  ["puffle", "gustbeak", "toirni"],
    cubbit:  ["cubbit", "cavegrumble", "mathuin"],
    splishy: ["splishy", "surfspin", "deilf"],
    scampit: ["scampit", "branchdash", "catcrainn"],
    cheepit: ["cheepit", "hollybreast", "spideog"],
    tiptail: ["tiptail", "wallsinger", "dreoilin"],
    howlit:  ["howlit", "silverhowl", "faolchu", "mactire"], // stage 4: Faolchú grows into Mac Tíre (Mythic)
    moobit:  ["moobit", "heatherhorn", "donncuailnge"],
    basky:   ["basky", "wideyawn", "liamhan"],
    mor:     ["mor"]
  };
  var LINE_ORDER = ["dabbit", "sparkit", "mossnub"];
  var ALL_LINES = ["dabbit", "sparkit", "mossnub", "hopsy", "cairnie", "bogbop", "puffle", "cubbit", "splishy", "scampit", "cheepit", "tiptail", "howlit", "moobit", "basky"];
  var RARITY = { 1: "◆ Common · Gnáth", 2: "◆◆ Uncommon · Annamh", 3: "◆◆◆ Rare · Fíorannamh", 4: "✦ Legendary · Finscéal", 5: "✸ Mythic · Miotas" };

  var HELP = {
    oatcake: { name: "Oatcake",      img: "treat-oatcake.png", d: "+20 Puff for your Púca out front.", heal: 20 },
    honey:   { name: "Honey",        img: "treat-honey.png",   d: "+30 Puff for your Púca out front.", heal: 30 },
    berries: { name: "Blackberries", img: "treat-berries.png", d: "+10 Puff, and pick up 1 more card.", heal: 10, draw: 1 },
    wisp:    { name: "Wisp Light",   icon: "wisp", img: "help-wisp.png",             d: "Pick up 2 more cards.", draw: 2 },
    mist:    { name: "Bog Mist",     icon: "mist", img: "help-mist.png",             d: "The other Púca's next move does 10 less." },
    den:     { name: "Cosy Den",     icon: "den", img: "help-den.png",              d: "Swap your Púca for free this turn." },
    emerald:  { name: "Emerald",  icon: "emerald", img: "gem-emerald.png",  d: "Put it on any of your Púcas: +1 gem. On a Moss Púca its moves also do +10.", gem: "moss" },
    sapphire: { name: "Sapphire", icon: "sapphire", img: "gem-sapphire.png", d: "Put it on any of your Púcas: +1 gem. On a Wave Púca its moves also do +10.", gem: "wave" },
    ruby:     { name: "Ruby",     icon: "ruby", img: "gem-ruby.png",     d: "Put it on any of your Púcas: +1 gem. On a Hearth Púca its moves also do +10.", gem: "hearth" },
    pearl:    { name: "Pearl",    icon: "pearl", img: "gem-pearl.png",    d: "Put it on any of your Púcas: +1 gem. On a Storm Púca its moves also do +10.", gem: "storm" },
    quartz:   { name: "Quartz",   icon: "quartz", img: "gem-quartz.png",   d: "Put it on any of your Púcas: +1 gem. On a Stone Púca its moves also do +10.", gem: "stone" },
    amber:    { name: "Amber",    icon: "amber", img: "gem-amber.png",    d: "Put it on any of your Púcas: +1 gem. On a Bog Púca its moves also do +10.", gem: "bog" },
    opal:     { name: "Opal",     icon: "opal", img: "gem-opal.png",     d: "Put it on any of your Púcas: +1 gem. On a Glimmer Púca its moves also do +10.", gem: "glimmer" },
    diamond:  { name: "Diamond",  icon: "diamond", img: "gem-diamond.png", d: "Put it on any of your Púcas: +1 gem. On a Star Púca its moves also do +10.", gem: "star" },
    water:    { name: "Rest Well Water", icon: "water", img: "help-water.png", d: "+30 Puff for a Púca that is waiting.", bench: 30 },
    pebble:   { name: "Lucky Pebble", img: "toy-pebble.png", d: "Your Púca's next move does +10.", power: 10 },
    tune:     { name: "Proin's Tune", icon: "tune", img: "help-tune.png", d: "A tune so lovely the other Púca swaps out for one that is waiting." },
    fish:     { name: "Fresh Fish", img: "treat-fish.png", d: "+20 Puff. Wave Púcas love it: +40 instead.", heal: 20, fav: "wave" },
    apple:    { name: "Crab Apple", img: "treat-apple.png", d: "+10 Puff and +1 gem for your Púca out front.", heal: 10, gemPlus: 1 },
    carrot:   { name: "Proin's Carrots", img: "treat-carrot.png", d: "+20 Puff. Moss Púcas love it: +40 instead.", heal: 20, fav: "moss" },
    feather:  { name: "Tickle Feather", img: "toy-feather.png", d: "The other Púca giggles so much it loses 1 gem.", gemMinus: 1 },
    pinecone: { name: "Pine Cone", img: "toy-pinecone.png", d: "Bonk! 10 Puff off the other Púca out front.", hit: 10 },
    setanta:  { name: "Setanta", legend: 1, art: "legend-setanta.jpg", d: "Setanta's sliotar flies! 50 Puff off the other Púca out front.", hit: 50 },
    hound:    { name: "Culann's Hound", legend: 1, art: "legend-hound.jpg", d: "The great hound guards your Púca. The next move against it does nothing." },
    conchobar:{ name: "King Conchobar", legend: 1, art: "legend-conchobar.jpg", d: "The king cheers you on: a gem for every one of your Púcas!", gemPlus: 3, gemAll: 1 },
    bubble:   { name: "Glencar Bubble", img: "toy-bubble.png", d: "A shiny bubble from Glencar waterfall floats round your Púca. The next move against it does 20 less.", bubble: 20 },
    sodabread:{ name: "Gigi's Soda Bread", img: "help-sodabread.png", d: "Gigi's soda bread, warm from the hearth. +20 Puff for every Púca on your team.", healAll: 20 },
    gigi:     { name: "Gigi's Rest Well", legend: 1, art: "legend-gigi.jpg", d: "A Púca that is resting comes back with 40 Puff. If none are resting, your Púca out front gets +40." }
  };

  /* Where each card goes on the table: on your Púca out front, on the other Púca, or anywhere. */
  var TARGET = { oatcake: "mine", honey: "mine", berries: "mine", emerald: "mine", sapphire: "mine", ruby: "mine", pearl: "mine", quartz: "mine", amber: "mine", opal: "mine", diamond: "mine",
    mist: "theirs", wisp: "any", den: "any", water: "bench", pebble: "mine", tune: "theirs", fish: "mine", apple: "mine", pinecone: "theirs", carrot: "mine", feather: "theirs",
    setanta: "theirs", hound: "mine", conchobar: "any", gigi: "any", sodabread: "any", bubble: "mine" };
  var GEM_OF = { wave: "sapphire", hearth: "ruby", moss: "emerald", storm: "pearl", stone: "quartz", bog: "amber", glimmer: "opal", star: "diamond" };
  /* Normal (big-kid) mode uses trading-card gems: one gem card a turn goes ON a Púca
     and stays there. Moves need that many gems on the Púca out front; gems are not used
     up. Swapping sends 1 gem home. A free Emerald arrives whenever you have no gem
     card, so you never run dry. Little mode keeps the shared emeralds (1 a turn). */
  var MON_GEMS = 4, NORMAL_HAND = 7, POUCH_MAX = 5; // no move costs more than 4 gems (Mark, 3 Dec 2026)
  var MAX_GEMS = 4, HAND_MAX = 3, PACK_PRICE = 10, WIN_POINTS = 3;

  function stageFor(level) { return level >= 25 ? 3 : level >= 10 ? 2 : 1; }
  function myCard(puca, level) { return LINES[puca][stageFor(level) - 1]; }
  function others(puca) { return LINE_ORDER.filter(function (l) { return l !== puca; }); }

  /* Free starter deck, built around the kid's own Púca. Their Púca always leads
     (and grows with Púcas Cara); the other two starters join as friends. */
  function starterDeck(puca) {
    var o = others(puca), own = {};
    own[o[0]] = 1; own[o[1]] = 1;
    var help = { oatcake: 2, apple: 1, wisp: 2, mist: 1, den: 2, pebble: 1, emerald: 3 };
    var g = GEM_OF[CARDS[puca].type]; help[g] = (help[g] || 0) + 3;
    return { own: own, help: help, team: [o[0], o[1]], packs: 0 };
  }

  /* Packs (5 cards, 21 Nov 2026): no chance, no loot boxes, never a repeat Púca.
     Each pack gives the next Púca the kid hasn't got yet, from the Púcas made so far,
     plus a gem card that matches it and help cards to make 5. Every 4th pack is a
     double (2 new Púcas) when 6 or more are still waiting, so kids catch up after a big
     batch of new art. Legend cards come at set packs (6, 9, 12, 15). When a kid has every
     Púca made so far, the pack is a helper pack: 5 gem and help cards. */
  var PACK_SIZE = 5;
  /* Púcas arrive a family at a time. New families are added to the end. */
  var FAMILIES = [
    { name: "The three starters", ids: ["dabbit", "splashtail", "dobharchu", "sparkit", "emberbrush", "cruachan", "mossnub", "thornback", "whitethorn"] },
    { name: "The hares", ids: ["hopsy", "moonhopper", "gealach"] },
    { name: "The badgers", ids: ["cairnie", "cairnback", "brocmor"] },
    { name: "The toads", ids: ["bogbop", "bogbellow", "monog"] },
    { name: "The puffins", ids: ["puffle", "gustbeak", "toirni"] },
    { name: "The Mythics", ids: ["mactire", "mor"] },
    /* Batch 1 (3 Dec 2026) */
    { name: "The bears", ids: ["cubbit", "cavegrumble", "mathuin"], batch: 1 },
    { name: "The dolphins", ids: ["splishy", "surfspin", "deilf"], batch: 1 },
    { name: "The pine martens", ids: ["scampit", "branchdash", "catcrainn"], batch: 1 },
    /* Batch 2 (3 Dec 2026). Mac Tíre stays in The Mythics, so kids who own it keep it. */
    { name: "The robins", ids: ["cheepit", "hollybreast", "spideog"], batch: 2 },
    { name: "The wrens", ids: ["tiptail", "wallsinger", "dreoilin"], batch: 2 },
    { name: "The wolves", ids: ["howlit", "silverhowl", "faolchu"], batch: 2 },
    /* Batch 3 (3 Dec 2026, into the game 4 Dec) */
    { name: "The cows", ids: ["moobit", "heatherhorn", "donncuailnge"], batch: 3 },
    { name: "The basking sharks", ids: ["basky", "wideyawn", "liamhan"], batch: 3 }
  ];
  var TOTAL_PUCAS = 150;
  /* The order packs hand Púcas out: young forms of the other starters first, babies
     before grown forms, Mythics late. Anything not listed (new families) goes after. */
  var PACK_ORDER = ["#a1", "hopsy", "#b1", "cairnie", "#a2", "bogbop", "puffle", "#b2", "moonhopper", "cairnback",
    "bogbellow", "gustbeak", "mactire", "gealach", "brocmor", "monog", "toirni", "mor",
    /* Batch 1: babies first, then young, then grown, never three of one family in a row (roster pack order). */
    "cubbit", "splishy", "scampit", "cavegrumble", "surfspin", "branchdash", "mathuin", "deilf", "catcrainn",
    /* Batch 2 (roster pack order) */
    "cheepit", "howlit", "tiptail", "hollybreast", "silverhowl", "wallsinger", "spideog", "faolchu", "dreoilin",
    /* Batch 3 (roster pack order) */
    "moobit", "basky", "heatherhorn", "wideyawn", "donncuailnge", "liamhan"];
  var LEGEND_AT = { 6: "setanta", 9: "gigi", 12: "hound", 15: "conchobar" };
  /* Story Púcas (signed off 1 Dec 2026): never in a pack. A kid gets the card when they
     read its book, like Blue with The Hawthorn Door. Boireann's card art is cut out later. */
  var STORY_CARDS = { boireann: { book: "burrenBear", title: "The Burren Bear", name: "Boireann" } };
  function storyCardsReady(read, own) {
    return Object.keys(STORY_CARDS).filter(function (id) {
      return read && read[STORY_CARDS[id].book] && CARDS[id] && !(own && own[id]);
    });
  }
  var HELP_TURN = ["apple", "water", "pebble", "tune", "honey", "berries", "mist", "fish", "pinecone", "oatcake", "wisp", "den"];
  /* Each batch's support cards start turning up in packs once that batch's families are out. */
  var BATCH_HELP = { 1: ["carrot", "feather"], 2: ["sodabread"], 3: ["bubble"] };
  var HELP_WITH = { cubbit: "carrot", splishy: "feather", cheepit: "sodabread", moobit: "bubble" };
  function helpTurn(families) {
    var out = HELP_TURN.slice();
    FAMILIES.slice(0, families == null ? FAMILIES.length : families).forEach(function (f) {
      if (f.batch && BATCH_HELP[f.batch]) BATCH_HELP[f.batch].forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); });
    });
    return out;
  }

  function madeIds(families) {
    var out = []; FAMILIES.slice(0, families == null ? FAMILIES.length : families).forEach(function (f) { out = out.concat(f.ids); });
    return out;
  }
  function packOrder(puca) {
    var o = others(puca), a = LINES[o[0]], b = LINES[o[1]];
    var list = PACK_ORDER.map(function (x) { return x === "#a1" ? a[1] : x === "#a2" ? a[2] : x === "#b1" ? b[1] : x === "#b2" ? b[2] : x; });
    madeIds().forEach(function (id) { if (list.indexOf(id) < 0) list.push(id); });
    return list;
  }
  /* What's still to come for this kid, in order. */
  function waitingFor(puca, own, families) {
    var made = madeIds(families);
    return packOrder(puca).filter(function (id) {
      return made.indexOf(id) >= 0 && !(own && own[id]) && CARDS[id] && CARDS[id].line !== puca && !STORY_CARDS[id];
    });
  }
  /* n = packs opened so far (this pack is number n + 1). */
  function packContents(puca, n, own, families) {
    var wait = waitingFor(puca, own, families), num = n + 1, cards = [];
    var count = wait.length ? (num % 4 === 0 && wait.length >= 6 ? 2 : 1) : 0;
    var pucas = wait.slice(0, count);
    pucas.forEach(function (id) { cards.push({ k: "puca", id: id }); });
    if (LEGEND_AT[num]) cards.push({ k: "help", id: LEGEND_AT[num] });
    var g = GEM_OF[CARDS[pucas[0] || puca].type];
    cards.push({ k: "help", id: g });
    if (!pucas.length) cards.push({ k: "help", id: GEM_OF[CARDS[puca].type] === g ? "emerald" : GEM_OF[CARDS[puca].type] });
    var i = n * 3, ht = helpTurn(families);
    /* A new batch's own support cards come in the packs that bring its first Púcas. */
    pucas.forEach(function (id) { if (HELP_WITH[id] && cards.length < PACK_SIZE) cards.push({ k: "help", id: HELP_WITH[id] }); });
    while (cards.length < PACK_SIZE) cards.push({ k: "help", id: ht[i++ % ht.length] });
    return { cards: cards, pucas: pucas, legend: LEGEND_AT[num] || null, double: count === 2, helper: !pucas.length, waiting: wait.length - count };
  }
  /* Look ahead at the next packs, assuming no new Púcas are made in the meantime. */
  function packsAhead(puca, n, own, families, max) {
    var o = {}; Object.keys(own || {}).forEach(function (k) { o[k] = own[k]; });
    var out = [];
    for (var i = 0; i < (max || 40); i++) {
      var c = packContents(puca, n + i, o, families);
      c.pucas.forEach(function (id) { o[id] = 1; });
      out.push(c);
    }
    return out;
  }
  function packsTo(puca, n, own, families, test) {
    var a = packsAhead(puca, n, own, families);
    for (var i = 0; i < a.length; i++) if (test(a[i])) return i + 1;
    return null;
  }
  function packsToLegendary(puca, n, own, families) { return packsTo(puca, n, own, families, function (c) { return c.pucas.some(function (id) { return CARDS[id].rarity === 4; }); }); }
  function packsToPuca(puca, n, own, families) { return packsTo(puca, n, own, families, function (c) { return c.pucas.length > 0; }); }
  /* Old name kept for anything that still asks for the path. */
  function packPath(puca) { return packsAhead(puca, 0, {}, null, 24); }

  function shuffle(a, rng) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function helpList(counts) {
    var out = [];
    Object.keys(counts || {}).forEach(function (k) { for (var i = 0; i < counts[k]; i++) out.push(k); });
    return out;
  }

  /* Every match starts with babies (Mark, 3 Dec 2026), so it's always fair.
     A Púca grows during the match only with a grow card the kid owns.
     Mythics that are still on their own (no baby yet) wait until their family arrives. */
  function babyOf(id) { return LINES[CARDS[id].line][0]; }
  /* Only real babies the kid owns count: a Mythic (stage 4 of a line) never puts its baby into the team. */
  function canStart(id) { return !!CARDS[id] && !CARDS[id].mythic && LINES[CARDS[id].line].length > 1; }
  function startTeam(board) {
    var out = [], used = {};
    (board || []).forEach(function (id) { if (!canStart(id)) return; var b = babyOf(id); if (used[CARDS[b].line]) return; used[CARDS[b].line] = 1; out.push(b); });
    LINE_ORDER.forEach(function (l) { if (out.length < 3 && !used[l]) { used[l] = 1; out.push(LINES[l][0]); } });
    return out.slice(0, 3);
  }
  /* Every match starts with three random babies from the families you have (Mark, 3 Dec 2026). */
  function randomTeam(ids, n, rng) {
    var seen = {}, babies = [];
    (ids || []).forEach(function (id) { if (!canStart(id)) return; var b = babyOf(id); if (!seen[b]) { seen[b] = 1; babies.push(b); } });
    babies = shuffle(babies, rng || Math.random);
    LINE_ORDER.forEach(function (l) { if (babies.length < n && !seen[LINES[l][0]]) babies.push(LINES[l][0]); });
    return babies.slice(0, n);
  }
  /* Rua's grow cards: as many as the kid has, young forms first, then grown. */
  function ruaGrowFor(team, n) {
    var g = [];
    [1, 2].forEach(function (st) { team.forEach(function (id) { var x = LINES[CARDS[id].line][st]; if (x) g.push(x); }); });
    return g.slice(0, n);
  }
  /* Rua's team: babies, one Púca of each line. */
  function ruaTeam(kidTeam, rng) {
    var lines = shuffle(ALL_LINES.slice(), rng);
    return kidTeam.map(function (id, i) { return LINES[lines[i % lines.length]][0]; });
  }
  function ruaLittle(kidId, rng) {
    var o = ALL_LINES.filter(function (l) { return l !== CARDS[kidId].line; });
    return LINES[o[Math.floor(rng() * o.length)]][Math.min(3, CARDS[kidId].stage) - 1];
  }

  function mkMon(id, little) { var p = puffFor(id, little); return { id: id, puff: p, max: p, out: false, gems: 0, gemTypes: [] }; }
  function isGem(k) { return !!(HELP[k] && HELP[k].gem); }
  function tcg(m) { return m.mode === "normal"; }
  function hasGemCard(s) { return s.hand.some(isGem); }
  function mkSide(team, help, rng, extra, little) {
    return { mons: team.map(function (id) { return mkMon(id, little); }), front: 0, gems: 1, hand: [], legendUsed: false, shield: false, deck: shuffle(helpList(help).concat(extra || []), rng),
             guard: 0, bubble: 0, mist: 0, power: 0, freeSwap: false, helpUsed: false, swapped: false, grew: false, token: null, pouch: [], bonusUsed: false };
  }
  function front(s) { return s.mons[s.front]; }
  /* New gem costs (Mark, 3 Dec 2026): small and big moves cost 1+2 (baby), 2+3 (young), 3+4 (grown and Mythic).
     Little mode keeps the old costs and powers (pucas-v17) (Mark, 3 Dec 2026). littleOld:false turns that off. */
  var OLD_LITTLE = { 1: [[1, 10], [2, 30]], 2: [[1, 20], [2, 60]], 3: [[1, 30], [3, 105]], 4: [[1, 30], [3, 110]] };
  var oldCache = {};
  function movesOf(m, id) {
    var c = CARDS[id];
    if (!(m && m.mode === "little" && m.littleOld)) return c.moves;
    if (!oldCache[id]) { var t = OLD_LITTLE[c.mythic ? 4 : c.stage]; oldCache[id] = c.moves.map(function (x, i) { return { n: x.n, d: x.d, fx: x.fx, c: t[i][0], p: id === "toirni" && i === 1 ? 105 : t[i][1] }; }); }
    return oldCache[id];
  }
  function card(mon) { return CARDS[mon.id]; }

  function newMatch(o) {
    var rng = o.rng || Math.random;
    var first = o.first === 1 ? 1 : 0;
    var m = { mode: o.mode, auto: !!o.auto && o.mode === "normal", littleOld: o.littleOld !== false, rng: rng, first: first, turn: first, round: 1, over: null, events: [],
              sides: [mkSide(o.kidTeam, o.mode === "normal" ? o.kidHelp : null, rng, o.mode === "normal" ? o.kidGrow : null, o.mode === "little"),
                      mkSide(o.ruaTeam, o.mode === "normal" ? o.ruaHelp : null, rng, o.mode === "normal" ? o.ruaGrow : null, o.mode === "little")] };
    /* Mythics (Mark, 3 Dec 2026, late): never in the starting team. A Mythic can come only when its side is
       down to its last Púca, by chance (1 in 4), once a match at most, never in a quick match, and only if
       that side owns one (Rua only when the kid owns one). */
    m.koWin = o.koWin || KO_WIN;
    m.sides[0].reserve = (o.kidReserve || []).slice(); m.sides[1].reserve = (o.ruaReserve || []).slice();
    m.sides[0].mythic = o.kidMythic && CARDS[o.kidMythic] ? o.kidMythic : null;
    m.sides[1].mythic = o.ruaMythic && CARDS[o.ruaMythic] ? o.ruaMythic : null;
    if (m.mode === "normal") {
      m.sides.forEach(function (s) { s.handMax = NORMAL_HAND; s.gems = 0; s.auto = m.auto; draw(s, 3); });
      var secSide = m.sides[1 - first], sec = secSide.mons[0];
      if (m.auto) { var sg = o.secondGems === undefined ? 1 : o.secondGems; for (var q = 0; q < sg; q++) { sec.gems++; sec.gemTypes.push(CARDS[sec.id].type); } draw(secSide, o.secondCards === undefined ? 1 : o.secondCards); }
      else { var g2 = o.secondGem === undefined ? 1 : o.secondGem; sec.gems = g2; for (var q2 = 0; q2 < g2; q2++) sec.gemTypes.push("moss"); draw(secSide, 1); } // going second: a gem on its Púca and one extra card
    }
    startTurn(m);
    return m;
  }
  /* A grow card only comes to your hand when one of your Púcas can grow into it now;
     otherwise it goes back under the deck for later. */
  function growOk(s, k) {
    var c = CARDS[k]; if (!c || isBaby(k)) return true;
    return s.mons.some(function (x) { var xc = CARDS[x.id]; return !x.out && xc.line === c.line && xc.stage + 1 === c.stage; });
  }
  function draw(s, n) {
    var k = 0, max = s.handMax || HAND_MAX, tries = 0;
    s.got = s.got || [];
    while (k < n && s.hand.length < max && s.deck.length && tries < 60) {
      var c = s.deck.pop(); tries++;
      if (!growOk(s, c)) { s.deck.unshift(c); continue; }
      if (s.auto && isGem(c)) { if (s.pouch.length < POUCH_MAX) { s.pouch.push(c); s.gotPouch = (s.gotPouch || []).concat(c); } continue; }
      s.hand.push(c); s.got.push(c); k++;
    }
    return k;
  }
  function startTurn(m) {
    var s = m.sides[m.turn], freeGem = false;
    if (s.bubble) popBubble(m, m.turn, "time");
    if (!tcg(m)) s.gems = Math.min(MAX_GEMS, s.gems + 1);
    s.guard = 0; s.helpUsed = false; s.swapped = false; s.freeSwap = false; s.grew = false; s.attached = false;
    s.got = []; s.gotPouch = []; s.bonusUsed = false;
    var drew = tcg(m) ? draw(s, 1) : 0;
    /* Auto gems: one gem in your front Púca's colour arrives each turn as a token. */
    if (m.auto) { s.token = GEM_OF[CARDS[front(s).id].type] || "emerald"; }
    /* Keep gems coming: if you hold fewer than 2 gem cards, a gem of your front Púca's colour arrives too. */
    else if (tcg(m) && s.hand.filter(isGem).length < 2) { freeGem = GEM_OF[CARDS[front(s).id].type] || "emerald"; s.hand.push(freeGem); s.got.push(freeGem); }
    m.events.push({ t: "turn", side: m.turn, drew: drew, freeGem: freeGem, got: s.got.slice(), token: s.token, pouchGot: s.gotPouch.slice() });
  }
  /* Auto gems: a token you have not placed goes onto your front Púca (or the next one with room) when you attack, swap or end your turn. */
  function autoPlace(m) {
    var s = m.sides[m.turn];
    if (!m.auto || !s.token) return null;
    var to = s.front;
    if (s.mons[to].gems >= MON_GEMS) { to = -1; s.mons.forEach(function (x, j) { if (to < 0 && !x.out && x.gems < MON_GEMS) to = j; }); }
    if (to < 0) { s.token = null; return null; }
    return placeToken(m, to, true);
  }
  function placeToken(m, to, auto) {
    var s = m.sides[m.turn];
    if (!m.auto || m.over || !s.token) return null;
    if (to === undefined) to = s.front;
    var mon = s.mons[to];
    if (!mon || mon.out || mon.gems >= MON_GEMS) return null;
    var g = s.token; s.token = null;
    mon.gems += 1; mon.gemTypes.push(HELP[g].gem); s.attached = true;
    var ev = { t: "attach", side: m.turn, card: g, at: to, who: mon.id, match: HELP[g].gem === CARDS[mon.id].type, gems: mon.gems, token: true, auto: !!auto };
    m.events.push(ev);
    return ev;
  }
  /* A gem card from the pouch takes the place of this turn's token: you pick the colour. Still one gem a turn. */
  function usePouch(m, pi, to) {
    var s = m.sides[m.turn];
    if (!m.auto || m.over || !s.token || pi < 0 || pi >= s.pouch.length) return null;
    var mon = s.mons[to === undefined ? s.front : to];
    if (!mon || mon.out || mon.gems >= MON_GEMS) return null;
    var k = s.pouch.splice(pi, 1)[0];
    mon.gems += 1; mon.gemTypes.push(HELP[k].gem); s.token = null; s.attached = true;
    var ev = { t: "attach", side: m.turn, card: k, at: s.mons.indexOf(mon), who: mon.id, match: HELP[k].gem === CARDS[mon.id].type, gems: mon.gems, bonus: true };
    m.events.push(ev);
    return ev;
  }
  function pouchBlock(m, pi) {
    var s = m.sides[m.turn];
    if (!m.auto || m.over) return "Not in this game.";
    if (!s.token) return "You have already used your gem this turn. Try again next turn!";
    if (!s.mons.some(function (x) { return !x.out && x.gems < MON_GEMS; })) return "Your Púcas are full of gems.";
    return null;
  }
  function endTurn(m) {
    if (m.over) return;
    autoPlace(m);
    m.turn = 1 - m.turn;
    if (m.turn === m.first) m.round++;
    startTurn(m);
  }

  function dmgFor(m, si, mi) {
    var s = m.sides[si], o = m.sides[1 - si];
    var a = card(front(s)), d = card(front(o)), mvv = movesOf(m, front(s).id)[mi];
    var dmg = mvv.p, strong = beats(a.type, d.type);
    if (strong) dmg += 10;
    if (o.shield) return { dmg: 0, strong: strong, mist: false, guard: false, power: false, shield: true };
    dmg += s.power || 0;
    var fm = front(s), matched = tcg(m) && (fm.gemTypes.indexOf(a.type) >= 0 || (s.token === GEM_OF[a.type] && fm.gems < MON_GEMS && si === m.turn));
    if (matched) dmg += 10;
    /* Glencar Bubble and guard don't stack: the bigger one counts (Mark, 3 Dec 2026). */
    var mist = s.mist, bub = o.bubble || 0, guard = Math.max(o.guard, bub);
    dmg = Math.max(Math.min(10, mvv.p), dmg - mist - guard); // a move always does at least 10
    return { dmg: dmg, strong: strong, mist: mist > 0, guard: guard > 0, bubble: bub > 0 && bub >= o.guard, power: (s.power || 0) > 0, gemPower: matched,
      base: mvv.p, plusPower: s.power || 0, minus: Math.min(mist + guard, Math.max(0, mvv.p + (strong ? 10 : 0) + (s.power || 0) + (matched ? 10 : 0) - Math.min(10, mvv.p))) };
  }
  /* Gems on the front Púca, counting a token that would go there on its own. */
  function effGems(s) { var f = s.mons[s.front]; return f.gems + (s.token && f.gems < MON_GEMS ? 1 : 0); }
  function canMove(m, mi) {
    var s = m.sides[m.turn];
    return !m.over && movesOf(m, front(s).id)[mi].c <= (tcg(m) ? effGems(s) : s.gems);
  }
  function useMove(m, mi) {
    if (!canMove(m, mi)) return null;
    autoPlace(m);
    var si = m.turn, s = m.sides[si], o = m.sides[1 - si];
    s.moves = (s.moves || 0) + 1;
    var me = front(s), mvv = movesOf(m, me.id)[mi], target = front(o);
    var r = dmgFor(m, si, mi);
    if (!tcg(m)) s.gems -= mvv.c;
    var popped = !r.shield && !!o.bubble; /* the bubble takes one hit, then pops (Culann's Hound's shield takes it first) */
    s.mist = 0; s.power = 0; o.guard = 0; o.shield = false; if (popped) o.bubble = 0;
    target.puff = Math.max(0, target.puff - r.dmg);
    var ev = { t: "move", side: si, who: me.id, target: target.id, move: mvv.n, mi: mi, dmg: r.dmg, strong: r.strong, mist: r.mist, guard: r.guard, power: r.power };
    if (popped) { ev.bubble = !!r.bubble; ev.bubblePop = true; }
    if (mvv.fx === "guard") { s.guard = 10; ev.guardUp = true; }
    if (mvv.fx === "heal") { var h = Math.min(10, me.max - me.puff); me.puff += h; ev.heal = h; }
    if (mvv.fx === "draw") ev.drew = draw(s, 1);
    if (mvv.fx === "mist") { o.mist = 10; ev.misted = true; }
    if (r.shield) ev.shield = true;
    m.events.push(ev);
    checkPuffed(m, si);
    if (!m.over) { if (m.pick != null) m.pickEnd = true; else endTurn(m); }
    return ev;
  }
  /* A side marked manual chooses its own next Púca when the front one is puffed out. */
  function pickNext(m, to) {
    if (m.pick == null || m.over) return null;
    var si = m.pick, o = m.sides[si], x = o.mons[to];
    if (!x || x.out || to === o.front) return null;
    o.front = to; o.guard = 0; o.shield = false; m.pick = null;
    var ev = { t: "out", side: si, who: x.id };
    m.events.push(ev);
    mythicRoll(m, si);
    if (m.pickEnd) { m.pickEnd = false; endTurn(m); }
    return ev;
  }
  function checkPuffed(m, si) {
    var o = m.sides[1 - si], target = front(o);
    if (target.puff > 0 || target.out) return;
    target.out = true;
    m.events.push({ t: "puffed", side: 1 - si, who: target.id });
    /* Puff out 3 of the other team's Púcas to win (1 in a quick match). */
    o.kos = (o.kos || 0) + 1;
    if (o.kos >= (m.koWin || KO_WIN)) { m.over = { winner: si }; m.events.push({ t: "win", side: si }); return; }
    /* Little mode: a new baby from your cards comes to join the team in the tired one's place. */
    var ti = o.front;
    if (m.mode === "little" && o.reserve && o.reserve.length) {
      var nb = o.reserve.shift();
      o.mons[ti] = mkMon(nb, true);
      m.events.push({ t: "callin", side: 1 - si, who: nb, was: target.id, at: ti });
    }
    var next = -1;
    for (var i = 0; i < o.mons.length; i++) if (!o.mons[i].out && i !== ti) { next = i; break; }
    if (next < 0 && !o.mons[ti].out) next = ti;
    var alive = o.mons.filter(function (x) { return !x.out; }).length;
    if (next >= 0 && alive >= 2 && o.manual) { m.pick = 1 - si; m.events.push({ t: "choose", side: 1 - si }); return; }
    if (next < 0) { m.over = { winner: si }; m.events.push({ t: "win", side: si }); }
    else { o.front = next; o.guard = 0; o.shield = false; m.events.push({ t: "out", side: 1 - si, who: o.mons[next].id }); mythicRoll(m, 1 - si); }
  }
  /* The rare Mythic (Mark, 3 Dec 2026, late): when a side is down to its last Púca, roll once (1 in 4).
     If it lands, the Mythic comes in beside that Púca. Never twice, never in a quick match. */
  var MYTHIC_CHANCE = 0.25;
  function mythicRoll(m, side) {
    var o = m.sides[side];
    if (!o.mythic || o.mythicCame || (m.koWin || KO_WIN) <= 1 || aliveCount(o) !== 1) return null;
    o.mythicCame = true;
    if (m.rng() >= MYTHIC_CHANCE) return null;
    var mon = mkMon(o.mythic, m.mode === "little"), at = -1;
    for (var j = 0; j < o.mons.length; j++) if (o.mons[j].out && j !== o.front) { at = j; break; }
    if (at >= 0) o.mons[at] = mon; else { o.mons.push(mon); at = o.mons.length - 1; }
    var ev = { t: "mythic", side: side, who: o.mythic, at: at, beside: o.mons[o.front].id };
    m.events.push(ev);
    return ev;
  }
  function damagedBench(s) {
    var best = -1;
    s.mons.forEach(function (x, j) { if (j !== s.front && !x.out && x.puff < x.max && (best < 0 || x.max - x.puff > s.mons[best].max - s.mons[best].puff)) best = j; });
    return best;
  }
  function benchAlive(s) {
    var r = [];
    s.mons.forEach(function (x, i) { if (i !== s.front && !x.out) r.push(i); });
    return r;
  }
  /* The Glencar Bubble pops: after one hit, at the start of its side's next turn, or when that Púca is swapped out. */
  function popBubble(m, si, why, who) {
    var s = m.sides[si]; if (!s.bubble) return;
    s.bubble = 0;
    m.events.push({ t: "bubblepop", side: si, who: who || front(s).id, why: why });
  }
  function canSwap(m, to) {
    var s = m.sides[m.turn];
    return m.mode === "normal" && !m.over && !s.swapped && to !== s.front && s.mons[to] && !s.mons[to].out && (s.freeSwap || effGems(s) >= 1);
  }
  function swap(m, to) {
    if (!canSwap(m, to)) return null;
    var s = m.sides[m.turn], free = s.freeSwap;
    if (!free) autoPlace(m);
    if (!free) { var fr = front(s); fr.gems -= 1; fr.gemTypes.pop(); }
    var was = front(s).id;
    s.freeSwap = false; s.front = to; s.swapped = true; s.guard = 0;
    if (s.bubble) popBubble(m, m.turn, "swap", was);
    var ev = { t: "swap", side: m.turn, who: s.mons[to].id, free: free };
    m.events.push(ev);
    return ev;
  }
  /* Why a Help card can't be played right now (null = it can). */
  /* Púca cards in the hand (Mark, 3 Dec 2026): babies go onto your bench (big kids, up to 5 Púcas);
     young and grown cards grow a Púca of the same family. */
  var BENCH_MAX = 5, KO_WIN = 3, GROW_AFTER = 2;
  function isBaby(k) { var c = CARDS[k]; return !!c && c.stage === 1 && !c.mythic && LINES[c.line].length > 1; }
  function isGrow(k) { return !!CARDS[k] && !isBaby(k); }
  function aliveCount(s) { return s.mons.filter(function (x) { return !x.out; }).length; }
  function playBaby(m, i) {
    var s = m.sides[m.turn], k = s.hand[i];
    if (!isBaby(k) || helpBlock(m, i)) return null;
    s.hand.splice(i, 1);
    var mon = mkMon(k, m.mode === "little"), at = -1;
    for (var j = 0; j < s.mons.length; j++) if (s.mons[j].out && j !== s.front) { at = j; break; }
    if (at >= 0) s.mons[at] = mon; else { s.mons.push(mon); at = s.mons.length - 1; }
    var ev = { t: "bench", side: m.turn, who: k, at: at };
    m.events.push(ev);
    return ev;
  }
  /* Which of your Púcas a grown-up card can go on (same family, one stage younger). */
  function growTargets(m, i, si) {
    var s = m.sides[si === undefined ? m.turn : si], k = s.hand[i], c = CARDS[k], r = [];
    if (!c) return r;
    s.mons.forEach(function (x, j) { var xc = CARDS[x.id]; if (!x.out && xc.line === c.line && xc.stage + 1 === c.stage) r.push(j); });
    return r;
  }
  function helpBlock(m, i) {
    var s = m.sides[m.turn];
    if (m.mode !== "normal" || m.over) return "Not in this game.";
    var k = s.hand[i];
    if (isBaby(k)) {
      if (aliveCount(s) >= BENCH_MAX) return "Your team is full: 5 Púcas is the most.";
      return null;
    }
    if (isGrow(k)) {
      if ((s.moves || 0) < GROW_AFTER) return "Make " + GROW_AFTER + " moves first, then your Púcas can grow.";
      if (s.grew) return "One Púca can grow each turn.";
      if (!growTargets(m, i).length) return CARDS[k].name + " grows from " + CARDS[P_LINE_PREV(k)].name + ". You need " + CARDS[P_LINE_PREV(k)].name + " on the board.";
      return null;
    }
    var h = HELP[k], f = front(s), o = m.sides[1 - m.turn];
    if (h && h.gem && tcg(m)) {
      if (s.attached) return "One gem a turn. Put the next one on tomorrow… next turn!";
      if (!gemTargets(m).length) return "Your Púcas are full of gems.";
      return null;
    }
    if (h && h.legend) {
      if (s.legendUsed) return "One Legend card a match.";
      if (k === "gigi" && !s.mons.some(function (x) { return x.out; }) && f.puff >= f.max) return "Everyone is full of puff!";
      return null;
    }
    if (h && h.bubble && s.bubble) return "Your Púca is already in a bubble!";
    if (s.helpUsed) return "One Help card a turn.";
    if (!h) return "No card there.";
    if (h.heal && !h.draw && !h.gemPlus && f.puff >= f.max) return "Already full of puff!";
    if (h.healAll && !s.mons.some(function (x) { return !x.out && x.puff < x.max; })) return "Everyone is full of puff!";
    if (h.gem && s.gems >= MAX_GEMS && h.gem !== card(f).type) return "Your gems are full (5).";
    if (k === "wisp" && !s.deck.length) return "No cards left to pick up.";
    if (k === "den" && (s.swapped || !benchAlive(s).length)) return "No one to swap with.";
    if (k === "mist" && o.mist) return "Bog Mist is already out.";
    if (k === "water" && damagedBench(s) < 0) return "No waiting Púca needs puff.";
    if (k === "tune" && !benchAlive(o).length) return "The other side has no one waiting.";
    if (k === "pebble" && s.power) return "Your Púca already has a boost.";
    if (h.gemMinus && (tcg(m) ? front(o).gems : o.gems) < 1) return "The other Púca has no gems to lose.";
    return null;
  }
  /* Which of your Púcas a gem card can go on. */
  function gemTargets(m, si) {
    var s = m.sides[si === undefined ? m.turn : si], r = [];
    s.mons.forEach(function (x, j) { if (!x.out && x.gems < MON_GEMS) r.push(j); });
    return r;
  }
  function attach(m, i, to) {
    var s = m.sides[m.turn], k = s.hand[i];
    if (!tcg(m) || m.over || !isGem(k) || s.attached) return null;
    if (to === undefined) to = s.front;
    var mon = s.mons[to];
    if (!mon || mon.out || mon.gems >= MON_GEMS) return null;
    s.hand.splice(i, 1);
    mon.gems += 1; mon.gemTypes.push(HELP[k].gem); s.attached = true;
    var ev = { t: "attach", side: m.turn, card: k, at: to, who: mon.id, match: HELP[k].gem === CARDS[mon.id].type, gems: mon.gems };
    m.events.push(ev);
    return ev;
  }
  function P_LINE_PREV(k) { var c = CARDS[k]; return LINES[c.line][c.stage - 2] || k; }
  function grow(m, i, to) {
    if (helpBlock(m, i)) return null;
    var s = m.sides[m.turn], targets = growTargets(m, i);
    if (to === undefined) to = targets.indexOf(s.front) >= 0 ? s.front : targets[0];
    if (targets.indexOf(to) < 0) return null;
    var k = s.hand.splice(i, 1)[0], mon = s.mons[to], from = mon.id, lost = mon.max - mon.puff;
    mon.id = k; mon.max = CARDS[k].puff; mon.puff = Math.max(10, mon.max - lost);
    s.grew = true;
    var ev = { t: "grow", side: m.turn, from: from, to: k, at: to, front: to === s.front };
    m.events.push(ev);
    return ev;
  }
  function playHelp(m, i, to) {
    if (isBaby(m.sides[m.turn].hand[i])) return playBaby(m, i);
    if (isGrow(m.sides[m.turn].hand[i])) return grow(m, i, to);
    if (tcg(m) && isGem(m.sides[m.turn].hand[i])) return attach(m, i, to);
    if (helpBlock(m, i)) return null;
    var s = m.sides[m.turn], o = m.sides[1 - m.turn], k = s.hand.splice(i, 1)[0], h = HELP[k], f = front(s);
    if (h.legend) s.legendUsed = true; else s.helpUsed = true;
    var ev = { t: "help", side: m.turn, card: k, who: f.id, legend: !!h.legend };
    if (h.healAll) { var tot = 0; s.mons.forEach(function (x) { if (!x.out) { var a2 = Math.min(h.healAll, x.max - x.puff); x.puff += a2; tot += a2; } }); ev.heal = tot; ev.healAll = h.healAll; }
    if (h.heal) { var amt = h.fav && card(f).type === h.fav ? h.heal * 2 : h.heal; var g = Math.min(amt, f.max - f.puff); f.puff += g; ev.heal = g; }
    if (h.gemPlus) {
      if (!tcg(m)) { s.gems = Math.min(MAX_GEMS, s.gems + h.gemPlus); ev.gem = h.gemPlus; }
      else if (h.gemAll) { var n = 0; s.mons.forEach(function (x) { if (!x.out && x.gems < MON_GEMS) { x.gems++; x.gemTypes.push("moss"); n++; } }); ev.gem = n; }
      else if (f.gems < MON_GEMS) { f.gems++; f.gemTypes.push("moss"); ev.gem = 1; }
    }
    if (h.power) { s.power = h.power; ev.power = h.power; }
    if (h.bench) { var bi = damagedBench(s); var bm = s.mons[bi]; var bg = Math.min(h.bench, bm.max - bm.puff); bm.puff += bg; ev.heal = bg; ev.who = bm.id; }
    if (k === "tune") { var ob = benchAlive(o), tw = front(o).id; o.front = ob[0]; o.guard = 0; ev.swapTo = o.mons[ob[0]].id; if (o.bubble) popBubble(m, 1 - m.turn, "swap", tw); }
    if (k === "hound") { s.shield = true; }
    if (h.bubble) { s.bubble = h.bubble; ev.bubble = h.bubble; ev.on = front(s).id; }
    if (k === "gigi") {
      var rest = -1; s.mons.forEach(function (x, j) { if (x.out && rest < 0) rest = j; });
      if (rest >= 0) { s.mons[rest].out = false; s.mons[rest].puff = 40; ev.back = s.mons[rest].id; }
      else { var gg = Math.min(40, f.max - f.puff); f.puff += gg; ev.heal = gg; }
    }
    if (h.gemMinus) {
      if (tcg(m)) { var of2 = front(o), lose = Math.min(h.gemMinus, of2.gems); of2.gems -= lose; of2.gemTypes.splice(of2.gemTypes.length - lose, lose); ev.gemMinus = lose; ev.target = of2.id; }
      else { var lose2 = Math.min(h.gemMinus, o.gems); o.gems -= lose2; ev.gemMinus = lose2; }
    }
    if (h.hit) { var t = front(o); t.puff = Math.max(0, t.puff - h.hit); ev.hit = h.hit; ev.target = t.id; }
    if (h.draw) ev.drew = draw(s, h.draw);
    if (k === "mist") o.mist = 10;
    if (k === "den") s.freeSwap = true;
    if (h.gem) { s.gems = Math.min(MAX_GEMS, s.gems + 1); ev.gem = 1; if (h.gem === card(f).type) { s.power = 10; ev.power = 10; } }
    m.events.push(ev);
    if (h.hit) checkPuffed(m, m.turn);
    return ev;
  }
  function pass(m) {
    if (m.over) return null;
    var ev = { t: "pass", side: m.turn };
    m.events.push(ev);
    endTurn(m);
    return ev;
  }

  /* Rua, the friendly opponent. Returns the next single action. */
  function aiNext(m) {
    var si = m.turn, s = m.sides[si], o = m.sides[1 - si], f = front(s), fc = card(f), of = front(o), oc = card(of);
    var rng = m.rng;
    if (m.mode === "little") {
      var big = movesOf(m, f.id)[1];
      if (s.gems >= big.c && rng() < 0.6) return { a: "move", mi: 1 };
      if (s.gems >= movesOf(m, f.id)[0].c) return { a: "move", mi: 0 };
      return { a: "pass" };
    }
    var beaten = beats(oc.type, fc.type);
    var bench = benchAlive(s);
    var better = bench.filter(function (i) { return !beats(oc.type, card(s.mons[i]).type); });
    better.sort(function (a, b) {
      return (beats(card(s.mons[b]).type, oc.type) ? 1 : 0) - (beats(card(s.mons[a]).type, oc.type) ? 1 : 0);
    });
    /* Only swap in a Púca that can make a move soon, so Rua never swaps back and forth for nothing. */
    better = better.filter(function (i) { return s.freeSwap || s.mons[i].gems + 1 >= movesOf(m, s.mons[i].id)[0].c; });
    var wantSwap = beaten && better.length && !s.swapped && f.puff > 0 && s.aiSwapRound !== m.round - 1;
    if (m.auto && s.token) {
      var tg = s.front;
      if (f.gems >= fc.moves[1].c || f.gems >= MON_GEMS) {
        var need2 = bench.filter(function (j) { return s.mons[j].gems < card(s.mons[j]).moves[1].c; });
        if (need2.length) tg = need2[0];
      }
      if (s.mons[tg].gems < MON_GEMS) {
        var want = card(s.mons[tg]).type, pi2 = -1;
        for (var pq = 0; pq < s.pouch.length; pq++) if (HELP[s.pouch[pq]].gem === want) { pi2 = pq; break; }
        if (pi2 >= 0 && s.token !== GEM_OF[want]) return { a: "bonus", i: pi2, to: tg };
        return { a: "token", to: tg };
      }
    }
    if (tcg(m) && !s.attached && !m.auto) {
      var gi2 = -1; for (var q = 0; q < s.hand.length; q++) if (isGem(s.hand[q])) { gi2 = q; if (HELP[s.hand[q]].gem === fc.type) break; }
      if (gi2 >= 0) {
        var tgt = s.front;
        if (f.gems >= fc.moves[1].c || f.gems >= MON_GEMS) {
          var need = bench.filter(function (j) { return s.mons[j].gems < card(s.mons[j]).moves[1].c; });
          if (need.length) tgt = need[0];
        }
        if (s.mons[tgt].gems < MON_GEMS) return { a: "help", i: gi2, to: tgt };
      }
    }
    for (var bi = 0; bi < s.hand.length; bi++) if (isBaby(s.hand[bi]) && aliveCount(s) < 4 && !helpBlock(m, bi)) return { a: "help", i: bi };
    for (var gi = 0; gi < s.hand.length; gi++) if (isGrow(s.hand[gi]) && !helpBlock(m, gi)) return { a: "help", i: gi };
    for (var li = 0; li < s.hand.length; li++) {
      var lk = s.hand[li], lh = HELP[lk];
      if (!lh || !lh.legend || helpBlock(m, li)) continue;
      if (lk === "setanta" && of.puff >= 30) return { a: "help", i: li };
      if (lk === "hound" && f.puff <= f.max / 2) return { a: "help", i: li };
      if (lk === "conchobar" && (tcg(m) ? f.gems : s.gems) <= 1) return { a: "help", i: li };
      if (lk === "gigi" && (s.mons.some(function (x) { return x.out; }) || f.puff <= 40)) return { a: "help", i: li };
    }
    if (!s.helpUsed) {
      for (var i = 0; i < s.hand.length; i++) {
        if (CARDS[s.hand[i]] || (HELP[s.hand[i]] && HELP[s.hand[i]].legend)) continue;
        if (helpBlock(m, i)) continue;
        var k = s.hand[i], h = HELP[k];
        if (h.heal && !h.draw && (f.max - f.puff >= h.heal || f.puff <= 30)) return { a: "help", i: i };
        if (k === "berries" && f.max - f.puff >= 10) return { a: "help", i: i };
        if (k === "den" && wantSwap && (tcg(m) ? f.gems < 2 : s.gems < 2)) return { a: "help", i: i };
        if (k === "mist" && (tcg(m) ? of.gems : o.gems) >= 1) return { a: "help", i: i };
        if (h.gem && !tcg(m) && (h.gem === fc.type || movesOf(m, f.id)[1].c === s.gems + 1)) return { a: "help", i: i };
        if (h.gem) continue;
        if (h.healAll) { if (s.mons.reduce(function (t, x) { return t + (x.out ? 0 : Math.min(h.healAll, x.max - x.puff)); }, 0) >= 40) return { a: "help", i: i }; continue; }
        if (k === "pebble" || k === "pinecone" || k === "water" || k === "apple") return { a: "help", i: i };
        if (k === "fish" && f.max - f.puff >= 20) return { a: "help", i: i };
        if (k === "carrot" && f.max - f.puff >= 20) return { a: "help", i: i };
        if (k === "feather" && (tcg(m) ? of.gems : o.gems) >= 1) return { a: "help", i: i };
        if (k === "tune" && beats(oc.type, fc.type)) return { a: "help", i: i };
        /* Glencar Bubble: when the other Púca is strong against Rua's, or could use its big move next turn. */
        if (h.bubble) { var obig = movesOf(m, of.id)[1].c, ogems = tcg(m) ? of.gems + 1 : o.gems + 1;
          if (f.puff > 20 && (beats(oc.type, fc.type) || ogems >= obig)) return { a: "help", i: i }; continue; }
        if (k === "wisp" && s.hand.length <= 2) return { a: "help", i: i };
      }
    }
    if (wantSwap && (s.freeSwap || (tcg(m) ? f.gems >= 1 && s.mons[better[0]].gems >= 1 : s.gems >= 2))) { s.aiSwapRound = m.round; return { a: "swap", to: better[0] }; }
    var aff = [0, 1].filter(function (j) { return canMove(m, j); });
    var kills = aff.filter(function (j) { return dmgFor(m, si, j).dmg >= of.puff; });
    if (kills.length) return { a: "move", mi: kills[0] };
    if (aff.indexOf(1) >= 0) return { a: "move", mi: 1 };
    if (!tcg(m) && s.gems + 1 === movesOf(m, f.id)[1].c && s.gems < MAX_GEMS && rng() < 0.4) return { a: "pass" };
    if (aff.indexOf(0) >= 0) return { a: "move", mi: 0 };
    return { a: "pass" };
  }
  function aiStep(m) {
    var act = aiNext(m), ev = null;
    if (act.a === "token") ev = placeToken(m, act.to);
    else if (act.a === "bonus") ev = usePouch(m, act.i, act.to);
    else if (act.a === "help") ev = playHelp(m, act.i, act.to);
    else if (act.a === "swap") ev = swap(m, act.to);
    else if (act.a === "move") ev = useMove(m, act.mi);
    else ev = pass(m);
    if (!ev) ev = pass(m); // safety: never get stuck
    return ev;
  }

  var API = { TYPES: TYPES, CARDS: CARDS, STORY: STORY, LINES: LINES, LINE_ORDER: LINE_ORDER, HELP: HELP, RARITY: RARITY,
    ALL_LINES: ALL_LINES, beats: beats, packsTo: packsTo, damagedBench: damagedBench,
    puffFor: puffFor, movesOf: movesOf, MON_GEMS: MON_GEMS, isGem: isGem, tcg: tcg, gemTargets: gemTargets, attach: attach,
    MAX_GEMS: MAX_GEMS, TARGET: TARGET, GEM_OF: GEM_OF, isGrow: isGrow, growTargets: growTargets, grow: grow, prevOf: P_LINE_PREV, HAND_MAX: HAND_MAX, PACK_PRICE: PACK_PRICE, WIN_POINTS: WIN_POINTS,
    stageFor: stageFor, myCard: myCard, others: others, starterDeck: starterDeck, packPath: packPath, packContents: packContents,
    packsToLegendary: packsToLegendary, packsToPuca: packsToPuca, packsAhead: packsAhead, waitingFor: waitingFor, madeIds: madeIds, STORY_CARDS: STORY_CARDS, storyCardsReady: storyCardsReady, FAMILIES: FAMILIES, TOTAL_PUCAS: TOTAL_PUCAS, PACK_SIZE: PACK_SIZE, helpList: helpList, shuffle: shuffle, helpTurn: helpTurn, BATCH_HELP: BATCH_HELP,
    ruaTeam: ruaTeam, ruaLittle: ruaLittle, babyOf: babyOf, canStart: canStart, isBaby: isBaby, aliveCount: aliveCount, BENCH_MAX: BENCH_MAX, GROW_AFTER: GROW_AFTER, randomTeam: randomTeam, MYTHICS: Object.keys(CARDS).filter(function (k) { return CARDS[k].mythic; }), startTeam: startTeam, ruaGrowFor: ruaGrowFor, newMatch: newMatch, front: front, card: card, dmgFor: dmgFor,
    canMove: canMove, placeToken: placeToken, usePouch: usePouch, pouchBlock: pouchBlock, effGems: effGems, POUCH_MAX: POUCH_MAX, useMove: useMove, canSwap: canSwap, pickNext: pickNext, swap: swap, helpBlock: helpBlock, playHelp: playHelp,
    MYTHIC_CHANCE: MYTHIC_CHANCE, mythicRoll: mythicRoll,
    pass: pass, benchAlive: benchAlive, aiNext: aiNext, aiStep: aiStep };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.PUCAS = API;
})(this);
