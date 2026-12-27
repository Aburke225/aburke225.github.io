"use strict";
/* The second batch: easy #15 to #28, and medium and hard #1 to #4 and #15 to #28.
   Puzzles on the first topics sort those topics' words again, by the lists in lists3.js: a word that isn't listed there goes where the last few numbers say, by the pile it was in.
   On the newer topics (topics2.js) every pile goes to one place, and the numbers say which. This file is written by a script from one list per puzzle. */
(() => {
  let kitchen, wear;
  const NOT_ANIMALS = "hot dog, corn dog, chili dog, gummy bear, teddy bear, care bear, gummy worm, stuffed animal, chocolate bunny, rubber duck, rubber ducky, computer mouse, piggy bank, chicken nugget, fried chicken, egg, card shark, loan shark, pool shark, computer bug, ford mustang";
  const NOT_SPORTS = "couch surfing, channel surfing, crowd surfing, web surfing, internet surfing, train surfing, car surfing";
  const STATES = / (a[klrz]|c[aot]|d[ce]|fl|ga|hi|i[adln]|k[sy]|la|m[adeinost]|n[cdehjmvy]|o[hkr]|pa|ri|s[cd]|t[nx]|ut|v[at]|w[aivy]|us|usa|uk)$/, PARTS = / (bone|muscle|joint|tendon|skin)s?$/;
  const makes = fate => Object.fromEntries("toyota honda ford chevy chevrolet nissan hyundai kia mazda subaru volkswagen vw bmw mercedes audi lexus acura infiniti porsche tesla dodge jeep chrysler buick cadillac lincoln gmc volvo jaguar pontiac harley yamaha ducati".split(" ").map(make => [make, fate]));
  const lines = (topic, from, rounds) => Words.resort(topic, Array(rounds + 1).fill(""), from);
  /* Foods: savory ones first, then sweet ones. A drink still gets its own answer. */
  const foodsBy = (by, rest) => {
    const all = [...Foods.known.values()].filter(f => !f.drink && !f.wide), names = sweet => all.filter(f => f.tags.has("sweet") === sweet).map(f => f.name).join(",");
    const words = Words.sorted(Words.resort([names(false), names(true)], by, rest));
    return {
      known: words.known,
      read(typed) { const f = Words.lookup(words.known, Words.tidy(typed).show) ? null : Foods.read(typed); return f?.drink ? f : words.read(typed); },
      suggest: typed => Foods.suggest(typed) ?? words.suggest(typed),
    };
  };
  /* Drinks, the other way around: a food gets its own answer. */
  const drinksBy = piles => {
    const words = Words.sorted(piles);
    return { known: words.known, read(typed) { const w = words.read(typed), f = w ? null : Foods.read(typed); return f ? (f.drink ? null : { ...f, drink: true }) : w; }, suggest: words.suggest };
  };
  const add = (list, more) => { list.push(...more); list.sort((a, b) => a.number - b.number); };
  add(PUZZLES, [
    { number: 15, open: "Name a game", answer: "hide and seek", unknown: "That’s not on our games list.",
      clues: [
        { text: "that gets you out of your seat", no: "You can play that one sitting down." },
        { text: "doesn’t use a ball", no: "That one uses a ball." },
        { text: "needs nothing but people", no: "That one needs more than people." },
        { text: "starts with someone counting", no: "That one doesn’t start with counting." }],
      words: once(() => Words.sorted(lines(GAMES, [0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,3,3,3,4,4,2,2,2,1,1,1,0,4], 4))) },
    { number: 16, open: "Name a drink", answer: "hot chocolate", unknown: "That’s not on our drinks list.", drink: "That’s a food. Name a drink.",
      clues: [
        { text: "that has no alcohol", no: "That one has alcohol." },
        { text: "has no bubbles", no: "That one has bubbles." },
        { text: "is served hot", no: "That one isn’t served hot." },
        { text: "gets marshmallows dropped in it", no: "Nobody puts marshmallows in that." }],
      words: once(() => drinksBy(lines(DRINKS_BY, [0,1,3,4,2,2,2,3,2,3,3], 4))) },
    { number: 17, open: "Name a toy", answer: "yo-yo", unknown: "That’s not on our toy list.",
      clues: [
        { text: "that fits in your pocket", no: "That one doesn’t fit in your pocket." },
        { text: "isn’t a tiny version of a real thing", no: "That’s a tiny copy of a real thing." },
        { text: "spins", no: "That one doesn’t spin." },
        { text: "comes back up on a string", no: "That one has no string." }],
      words: once(() => Words.sorted(lines(TOYS, [1,0,0,0,0,2,1,0,2,1,0,2,2,0,0,2,0,1,1,2,0,0,0,1,0,2,3,4,3,0,0], 4))) },
    { number: 18, open: "Name something at the beach", answer: "sandcastle", unknown: "That’s not on our beach list.",
      clues: [
        { text: "that isn’t alive", no: "That one is alive." },
        { text: "you didn’t bring from home", no: "You bring that one from home." },
        { text: "a big wave could wash away", no: "A wave couldn’t wash that one away." },
        { text: "is built with a bucket", no: "You don’t build that with a bucket." }],
      // any food or drink could be in the cooler
      words: once(() => Words.sorted(lines(BEACH, [0,2,3,4,1,1,1,1,1], 4), { spare: typed => { const f = Foods.read(typed); return f && { label: f.label, fate: 1 }; } })) },
    { number: 19, open: "Name a musical instrument", answer: "harp", unknown: "That’s not on our instrument list.",
      clues: [
        { text: "that has strings", no: "That one doesn’t have strings." },
        { text: "doesn’t use a bow", no: "That one uses a bow." },
        { text: "isn’t used in rock bands", no: "That one’s in rock bands." },
        { text: "is played by angels", no: "That’s not what angels play." }],
      words: once(() => Words.sorted(lines(INSTRUMENTS, [1,1,2,2,3,3,4,4,0,0,0,0,0,0], 4))) },
    { number: 20, open: "Name an animal", answer: "frog", unknown: "That’s not on our animal list.",
      clues: [
        { text: "that’s smaller than a cat", no: "That one isn’t smaller than a cat." },
        { text: "has four legs", no: "That one doesn’t have four legs." },
        { text: "doesn’t have fur", no: "That one has fur." },
        { text: "starts life as a tadpole", no: "That one was never a tadpole." }],
      words: once(() => Words.sorted(Words.resort(ANIMALS, LISTS3.easy20, [0,1,1,0,0]), { never: NOT_ANIMALS })) },
    { number: 21, open: "Name something with wheels", answer: "shopping cart", unknown: "That’s not on our wheels list.",
      clues: [
        { text: "that doesn’t have a motor", no: "That one has a motor." },
        { text: "you push", no: "You don’t push that one." },
        { text: "you have to give back", no: "You don’t have to give that one back." },
        { text: "always has one wobbly wheel", no: "That one rolls just fine." }],
      // any model of car has a motor
      words: once(() => Words.sorted(lines(WHEELS, [0,0,1,2,3,2,3,4,2,2,1,1], 4), { starts: makes(0) })) },
    { number: 22, open: "Name a body part", answer: "nose", unknown: "That’s not on our body part list.",
      clues: [
        { text: "that’s above your shoulders", no: "That one isn’t above your shoulders." },
        { text: "you only have one of", no: "You have more than one of those." },
        { text: "shows when your mouth is shut", no: "That one’s on the inside." },
        { text: "runs when you have a cold", no: "That one doesn’t run." }],
      words: once(() => Words.sorted(Words.resort(BODY, LISTS3.easy22, [0,1,0,0,0]), { tail: PARTS })) },
    { number: 23, open: "Name a food", answer: "spaghetti", unknown: "That’s not on our food list.", drink: "That’s a drink. Name a food.",
      clues: [
        { text: "that’s served hot", no: "That one isn’t served hot." },
        { text: "you need a fork for", no: "You don’t need a fork for that." },
        { text: "is made with flour", no: "There’s no flour in that." },
        { text: "gets twirled before you eat it", no: "Nobody twirls that one." }],
      words: once(() => foodsBy(LISTS3.easy23, [2,0])) },
    { number: 24, open: "Name a plant", answer: "cactus", unknown: "That’s not on our plant list.",
      clues: [
        { text: "that people keep indoors", no: "That one isn’t kept indoors." },
        { text: "isn’t known for its flowers", no: "That one is known for its flowers." },
        { text: "hardly ever needs water", no: "That one needs water more often." },
        { text: "hurts to touch", no: "That one doesn’t hurt to touch." }],
      words: once(() => Words.sorted(Words.resort(PLANTS, LISTS3.easy24), { tail: / (plant|flower|bush|vine|tree|blossom|shrub|herb|leaf|field)(e?s)?$/, ends: { plant: 2, houseplant: 2, blossom: 0, blossoms: 0 } })) },
    { number: 25, open: "Name something at a birthday party", answer: "piñata", unknown: "That’s not on our party list.",
      clues: [
        { text: "that you can’t eat or drink", no: "You can eat or drink that one." },
        { text: "you mostly see at parties", no: "You see that one all the time." },
        { text: "gets hung up", no: "That one doesn’t get hung up." },
        { text: "gets hit with a stick", no: "Nobody hits that with a stick." }],
      // any food or drink could be at a party
      words: once(() => Words.sorted(lines(PARTY, [1,2,1,2,0,1,2,3,1,2,3,4,2], 4), { spare: typed => { const f = Foods.read(typed); return f && { label: f.label, fate: 0 }; } })) },
    { number: 26, open: "Name something in a bathroom", answer: "rubber duck", unknown: "That’s not on our bathroom list.",
      clues: [
        { text: "that you could pick up with one hand", no: "You can’t pick that up one-handed." },
        { text: "doesn’t get used up", no: "That one gets used up." },
        { text: "goes in the tub with you", no: "That one doesn’t go in the tub." },
        { text: "squeaks", no: "That one doesn’t squeak." }],
      words: once(() => Words.sorted(lines(BATHROOM, [0,2,2,1,1,1,1,1,3,2,3,3,4,2,2], 4))) },
    { number: 27, open: "Name a sport", answer: "golf", unknown: "That’s not on our sports list.",
      clues: [
        { text: "that’s played outdoors", no: "That one isn’t played outdoors." },
        { text: "uses a ball", no: "That one doesn’t use a ball." },
        { text: "doesn’t need a team", no: "That one needs a team." },
        { text: "has 18 holes", no: "That one doesn’t have 18 holes." }],
      words: once(() => Words.sorted(Words.resort(SPORTS, LISTS3.easy27, [0,1,1,1,1]), { never: NOT_SPORTS })) },
    { number: 28, open: "Name something in the sky", answer: "shooting star", unknown: "That’s not on our sky list.",
      clues: [
        { text: "that you can see at night", no: "You can’t see that one at night." },
        { text: "wasn’t made by people", no: "That one was made by people." },
        { text: "is gone in a flash", no: "That one lasts longer than a flash." },
        { text: "you make a wish on", no: "Nobody makes a wish on that one." }],
      words: once(() => Words.sorted(Words.resort(SKY, LISTS3.easy28, [0,2,1,1,1]))) }]);
  add(MORE_PUZZLES.medium, [
    { number: 1, open: "Name something with buttons", answer: "remote control", unknown: "That’s not on our button list.",
      clues: [
        { text: "that isn’t clothing", no: "That one’s clothing." },
        { text: "runs on batteries", no: "That one doesn’t run on batteries." },
        { text: "you hold in your hand", no: "You don’t hold that one in your hand." },
        { text: "doesn’t have a screen", no: "That one has a screen." },
        { text: "changes the channel", no: "That one doesn’t change the channel." }],
      // a kitchen machine has buttons too
      words: once(() => Words.sorted(Words.resort(BUTTONS, LISTS3.medium1, [0,1,1,1,1]), { spare: typed => { const k = (kitchen ??= Words.sorted(KITCHEN)).read(typed); return k?.fate > 0 ? { label: k.label, fate: 1 } : null; } })) },
    { number: 2, open: "Name something cold", answer: "popsicle", unknown: "That’s not on our cold list.",
      clues: [
        { text: "that isn’t a place", no: "That one’s a place." },
        { text: "fits in a freezer", no: "That one doesn’t fit in a freezer." },
        { text: "you can eat or drink", no: "You can’t eat or drink that." },
        { text: "is sweet", no: "That one isn’t sweet." },
        { text: "comes on a stick", no: "That one doesn’t come on a stick." }],
      words: once(() => Words.sorted(Words.resort(COLD, LISTS3.medium2, [1,4,1,1,1]), { never: "hot dog, coffee, hot coffee, tea, hot tea, hot chocolate, hot cocoa, espresso, soup, hot soup, hot water, boiling water, hot sauce, hot pepper", starts: { frozen: 4, iced: 4, chilled: 4 }, spare: typed => { const f = Foods.read(typed); return f?.drink ? { label: f.label, fate: 4 } : null; } })) },
    { number: 3, open: "Name something at school", answer: "desk", unknown: "That’s not on our school list.",
      clues: [
        { text: "that isn’t a person or a place", no: "That one’s a person or a place." },
        { text: "stays at school overnight", no: "That one goes home at night." },
        { text: "is in every classroom", no: "That one isn’t in every classroom." },
        { text: "has gum stuck under it", no: "There’s no gum under that one." },
        { text: "you put your head down on", no: "You don’t put your head down on that one." }],
      // anything you can eat, drink or wear could be at school too
      words: once(() => Words.sorted(Words.resort(SCHOOL, LISTS3.medium3, [3,1,1,1,1]), { spare: typed => { const f = Foods.read(typed) ?? (wear ??= Words.sorted(WEAR)).read(typed); return f && { label: f.label, fate: 1 }; } })) },
    { number: 4, open: "Name a plant", answer: "Christmas tree", unknown: "That’s not on our plant list.",
      clues: [
        { text: "that isn’t grown for food", no: "That one’s grown for food." },
        { text: "isn’t known for its flowers", no: "That one is known for its flowers." },
        { text: "can grow taller than you", no: "That one won’t grow taller than you." },
        { text: "stays green all winter", no: "That one isn’t green all winter." },
        { text: "gets presents put under it", no: "Nobody puts presents under that." }],
      words: once(() => Words.sorted(Words.resort(PLANTS, LISTS3.medium4, [2,1,1,1,1]), { tail: / (plant|flower|bush|vine|tree|blossom|shrub|herb|leaf|field)(e?s)?$/, ends: { plant: 2, houseplant: 2, blossom: 1, blossoms: 1 } })) },
    { number: 15, open: "Name something with wheels", answer: "suitcase", unknown: "That’s not on our wheels list.",
      clues: [
        { text: "that you won’t see on a highway", no: "You’d see that one on a highway." },
        { text: "doesn’t have a motor", no: "That one has a motor." },
        { text: "you don’t ride", no: "You ride that one." },
        { text: "opens and closes", no: "That one doesn’t open and close." },
        { text: "goes in circles at the airport", no: "That one doesn’t go in circles at the airport." }],
      // any model of car goes on a highway
      words: once(() => Words.sorted(lines(WHEELS, [0,1,2,2,2,3,3,3,4,5,0,3], 5), { starts: makes(0) })) },
    { number: 16, open: "Name something made of paper", answer: "map", unknown: "That’s not on our paper list.",
      clues: [
        { text: "that has words or pictures on it", no: "That one usually has nothing on it." },
        { text: "is just one sheet", no: "That one has more than one sheet." },
        { text: "you wouldn’t throw away", no: "That one gets thrown away." },
        { text: "folds up", no: "That one doesn’t fold up." },
        { text: "shows you the way", no: "That one doesn’t show you the way." }],
      words: once(() => Words.sorted(lines(PAPER, [0,0,1,1,2,3,3,3,3,4,4,4,5,1,2,4,1,4,3,3], 5))) },
    { number: 17, open: "Name something you’d take camping", answer: "flashlight", unknown: "That’s not on our camping list.",
      clues: [
        { text: "that you can’t eat or drink", no: "You can eat or drink that one." },
        { text: "fits in a backpack", no: "That one doesn’t fit in a backpack." },
        { text: "you don’t wear", no: "You wear that one." },
        { text: "you only need after dark", no: "You’d use that in the daytime too." },
        { text: "goes under your chin for ghost stories", no: "That one doesn’t go under your chin." }],
      // any food or drink could come along
      words: once(() => Words.sorted(lines(CAMPING, [0,1,1,1,2,3,3,3,4,4,4,4,4,5], 5), { spare: typed => { const f = Foods.read(typed); return f && { label: f.label, fate: 0 }; } })) },
    { number: 18, open: "Name something at a birthday party", answer: "birthday candle", unknown: "That’s not on our party list.",
      clues: [
        { text: "that isn’t a person", no: "That one is a person." },
        { text: "you could hold in one hand", no: "You couldn’t hold that in one hand." },
        { text: "you can’t eat or drink", no: "You can eat or drink that one." },
        { text: "gets used just once", no: "You could use that one again." },
        { text: "goes out when you make a wish", no: "That one doesn’t go out when you wish." }],
      // any food or drink could be at a party
      words: once(() => Words.sorted(lines(PARTY, [0,0,1,1,2,3,3,3,4,4,4,4,5], 5), { spare: typed => { const f = Foods.read(typed); return f && { label: f.label, fate: 2 }; } })) },
    { number: 19, open: "Name a food", answer: "apple", unknown: "That’s not on our food list.", drink: "That’s a drink. Name a food.",
      clues: [
        { text: "that isn’t served hot", no: "That one is served hot." },
        { text: "isn’t junk food", no: "That one’s junk food." },
        { text: "grows on a plant", no: "That one doesn’t grow on a plant." },
        { text: "you don’t have to peel", no: "You have to peel that one." },
        { text: "keeps the doctor away", no: "The doctor would still come." }],
      words: once(() => foodsBy(LISTS3.medium19, [0,1])) },
    { number: 20, open: "Name a place", answer: "gym", unknown: "That’s not on our list of places.",
      clues: [
        { text: "that’s a building", no: "That one isn’t a building." },
        { text: "isn’t for shopping or eating", no: "People go there to shop or eat." },
        { text: "nobody sleeps in", no: "People sleep there." },
        { text: "has lockers", no: "That one doesn’t have lockers." },
        { text: "gets extra crowded every January", no: "That one doesn’t get extra crowded in January." }],
      words: once(() => Words.sorted(Words.resort(PLACES, LISTS3.medium20, [0,3,3,1,3]), { more: typed => (/^\s*(the )?y\s*$/i.test(typed) ? { label: "the Y", fate: 5 } : null), drop: STATES, starts: { lake: 0, mount: 0, mt: 0, camp: 0, cape: 0, gulf: 0, bay: 0, isle: 0, island: 0, planet: 0, port: 0, st: 0, saint: 0, san: 0, santa: 0, fort: 0, chateau: 2, hotel: 2, club: 3 }, ends: { place: 1, joint: 1, agency: 3, area: 0, spot: 0 } })) },
    { number: 21, open: "Name a sport", answer: "skiing", unknown: "That’s not on our sports list.",
      clues: [
        { text: "that’s done outdoors", no: "That one isn’t done outdoors." },
        { text: "doesn’t use a ball", no: "That one uses a ball." },
        { text: "isn’t a water sport", no: "That’s a water sport." },
        { text: "takes you downhill", no: "That one doesn’t take you downhill." },
        { text: "uses two poles", no: "That one doesn’t use two poles." }],
      words: once(() => Words.sorted(Words.resort(SPORTS, LISTS3.medium21, [0,3,2,2,2]), { never: NOT_SPORTS })) },
    { number: 22, open: "Name a job", answer: "magician", unknown: "That’s not on our job list.",
      clues: [
        { text: "that isn’t done in an office", no: "That’s an office job." },
        { text: "doesn’t need a college degree", no: "That job needs a college degree." },
        { text: "you could hire for a party", no: "You wouldn’t hire that for a party." },
        { text: "has an audience", no: "That job doesn’t have an audience." },
        { text: "saws people in half", no: "That job doesn’t saw people in half." }],
      words: once(() => Words.sorted(Words.resort(JOBS, LISTS3.medium22, [2,2,2,2,2]))) },
    { number: 23, open: "Name something you wear", answer: "belt", unknown: "That’s not on our clothes list.",
      clues: [
        { text: "that doesn’t keep you warm", no: "That one keeps you warm." },
        { text: "you could take off in public", no: "You couldn’t take that off in public." },
        { text: "isn’t jewelry", no: "That one’s jewelry." },
        { text: "isn’t for your head or feet", no: "That one’s for your head or feet." },
        { text: "holds up your pants", no: "That won’t hold up your pants." }],
      words: once(() => Words.sorted(Words.resort(WEAR, LISTS3.medium23, [1,1,3,3,3]))) },
    { number: 24, open: "Name a musical instrument", answer: "harmonica", unknown: "That’s not on our instrument list.",
      clues: [
        { text: "that you could carry in one hand", no: "That’s too big for one hand." },
        { text: "you blow into", no: "You don’t blow into that one." },
        { text: "isn’t in an orchestra", no: "That one’s in an orchestra." },
        { text: "fits in your pocket", no: "That one doesn’t fit in your pocket." },
        { text: "slides side to side on your lips", no: "You don’t slide that one side to side." }],
      words: once(() => Words.sorted(lines(INSTRUMENTS, [1,0,1,0,1,0,1,0,0,1,2,3,4,5], 5))) },
    { number: 25, open: "Name a game", answer: "bingo", unknown: "That’s not on our games list.",
      clues: [
        { text: "that doesn’t need a screen", no: "That one needs a screen." },
        { text: "you play sitting down", no: "You don’t play that one sitting down." },
        { text: "doesn’t use dice", no: "That one uses dice." },
        { text: "a whole room can play at once", no: "A whole room couldn’t play that one." },
        { text: "you win by yelling its name", no: "You don’t win that by yelling its name." }],
      words: once(() => Words.sorted(lines(GAMES, [0,0,0,0,3,2,2,4,3,2,3,4,3,3,5,1,1,1,1,1,1,1,1,1,1,1,4,1], 5))) },
    { number: 26, open: "Name an animal", answer: "skunk", unknown: "That’s not on our animal list.",
      clues: [
        { text: "that has four legs", no: "That one doesn’t have four legs." },
        { text: "lives in the wild", no: "That one doesn’t live in the wild." },
        { text: "is smaller than you", no: "That one isn’t smaller than you." },
        { text: "comes out at night", no: "That one doesn’t come out at night." },
        { text: "you smell before you see", no: "You’d see that one first." }],
      words: once(() => Words.sorted(Words.resort(ANIMALS, LISTS3.medium26, [1,0,0,0,0]), { never: NOT_ANIMALS })) },
    { number: 27, open: "Name a body part", answer: "thumb", unknown: "That’s not on our body part list.",
      clues: [
        { text: "that isn’t on your head", no: "That one’s on your head." },
        { text: "you have two of", no: "You don’t have two of those." },
        { text: "can bend", no: "That one doesn’t bend." },
        { text: "is above your waist", no: "That one’s below your waist." },
        { text: "means “good job” when it points up", no: "That one doesn’t mean “good job.”" }],
      words: once(() => Words.sorted(Words.resort(BODY, LISTS3.medium27, [1,0,2,3,3]), { tail: PARTS })) },
    { number: 28, open: "Name a toy", answer: "LEGO", unknown: "That’s not on our toy list.",
      clues: [
        { text: "that doesn’t need batteries", no: "That one needs batteries." },
        { text: "you play with indoors", no: "That one’s for outdoors." },
        { text: "comes in lots of pieces", no: "That one isn’t in lots of pieces." },
        { text: "snaps together", no: "That one doesn’t snap together." },
        { text: "hurts to step on", no: "That one doesn’t hurt to step on." }],
      words: once(() => Words.sorted(lines(TOYS, [2,2,1,0,0,0,0,1,1,1,2,2,3,3,4,5,5,3,2,2,2,4,2,2,2,2,2,2,3,3,3], 5))) }]);
  add(MORE_PUZZLES.hard, [
    { number: 1, open: "Name a vehicle", answer: "school bus", unknown: "That’s not on our vehicle list.",
      clues: [
        { text: "that stays on land", no: "That one doesn’t stay on land." },
        { text: "has an engine", no: "That one doesn’t have an engine." },
        { text: "has doors", no: "That one doesn’t have doors." },
        { text: "wouldn’t fit in a garage", no: "That one fits in a garage." },
        { text: "carries passengers", no: "That one doesn’t carry passengers." },
        { text: "is full of kids every morning", no: "That one isn’t full of kids every morning." }],
      // any model of car fits in a garage
      words: once(() => Words.sorted(Words.resort(VEHICLES, LISTS3.hard1, [0,3,4,4,4]), { starts: makes(3) })) },
    { number: 2, open: "Name something in a kitchen", answer: "rolling pin", unknown: "That’s not on our kitchen list.",
      clues: [
        { text: "that doesn’t plug in", no: "That one plugs in." },
        { text: "fits in a drawer", no: "That one doesn’t fit in a drawer." },
        { text: "you don’t eat with", no: "You eat with that one." },
        { text: "isn’t sharp", no: "That one’s sharp." },
        { text: "is used for baking", no: "That one isn’t used for baking." },
        { text: "flattens dough", no: "That one doesn’t flatten dough." }],
      words: once(() => Words.sorted(Words.resort(KITCHEN, LISTS3.hard2, [4,0,0,0,0]), { more: typed => { const f = Foods.read(typed); return f && { label: f.label, fate: 5 }; } })) },
    { number: 3, open: "Name a place", answer: "zoo", unknown: "That’s not on our list of places.",
      clues: [
        { text: "that’s smaller than a city", no: "That one isn’t smaller than a city." },
        { text: "is open to the public", no: "That one isn’t open to the public." },
        { text: "you go to for fun", no: "You don’t go there for fun." },
        { text: "is mostly outdoors", no: "That one isn’t outdoors." },
        { text: "makes you buy a ticket", no: "You don’t need a ticket there." },
        { text: "has animals from all over the world", no: "That one doesn’t have animals from all over the world." }],
      words: once(() => Words.sorted(Words.resort(PLACES, LISTS3.hard3, [0,2,2,2,2]), { drop: STATES, starts: { lake: 4, mount: 4, mt: 4, camp: 4, cape: 0, gulf: 0, bay: 4, isle: 4, island: 4, planet: 0, port: 0, st: 0, saint: 0, san: 0, santa: 0, fort: 0, chateau: 3, hotel: 3, club: 3 }, ends: { place: 2, joint: 3, agency: 2, area: 4, spot: 4 } })) },
    { number: 4, open: "Name something cold", answer: "icicle", unknown: "That’s not on our cold list.",
      clues: [
        { text: "that isn’t food or drink", no: "That’s food or drink." },
        { text: "isn’t a place", no: "That one’s a place." },
        { text: "you can touch", no: "You can’t touch that one." },
        { text: "belongs outdoors", no: "That one doesn’t belong outdoors." },
        { text: "you could hold in one hand", no: "You couldn’t hold that in one hand." },
        { text: "hangs from the roof", no: "That one doesn’t hang from the roof." }],
      words: once(() => Words.sorted(Words.resort(COLD, LISTS3.hard4, [3,0,4,4,4]), { never: "hot dog, coffee, hot coffee, tea, hot tea, hot chocolate, hot cocoa, espresso, soup, hot soup, hot water, boiling water, hot sauce, hot pepper", starts: { frozen: 0, iced: 0, chilled: 0 }, spare: typed => { const f = Foods.read(typed); return f?.drink ? { label: f.label, fate: 0 } : null; } })) },
    { number: 15, open: "Name a food", answer: "pretzel", unknown: "That’s not on our food list.", drink: "That’s a drink. Name a food.",
      clues: [
        { text: "that isn’t a fruit or vegetable", no: "That’s a fruit or vegetable." },
        { text: "has no meat or fish in it", no: "That one has meat or fish in it." },
        { text: "you can eat with your hands", no: "You don’t eat that with your hands." },
        { text: "is baked", no: "That one isn’t baked." },
        { text: "isn’t sweet", no: "That one is sweet." },
        { text: "is tied in a knot", no: "That one isn’t tied in a knot." }],
      words: once(() => foodsBy(LISTS3.hard15, [1,2])) },
    { number: 16, open: "Name an animal", answer: "sloth", unknown: "That’s not on our animal list.",
      clues: [
        { text: "that can’t fly", no: "That one can fly." },
        { text: "has legs", no: "That one doesn’t have legs." },
        { text: "has fur", no: "That one doesn’t have fur." },
        { text: "lives in the wild", no: "That one doesn’t live in the wild." },
        { text: "climbs trees", no: "That one doesn’t climb trees." },
        { text: "does everything in slow motion", no: "That one moves faster than that." }],
      words: once(() => Words.sorted(Words.resort(ANIMALS, LISTS3.hard16, [3,1,0,2,2]), { never: NOT_ANIMALS })) },
    { number: 17, open: "Name something in a bathroom", answer: "toothbrush", unknown: "That’s not on our bathroom list.",
      clues: [
        { text: "that you could pick up with one hand", no: "You can’t pick that up one-handed." },
        { text: "you use on your body", no: "You don’t use that on your body." },
        { text: "doesn’t come in a bottle or tube", no: "That comes in a bottle or tube." },
        { text: "you’d never share", no: "People share that one." },
        { text: "you use every day", no: "You don’t use that every day." },
        { text: "gets toothpaste on it", no: "That one doesn’t get toothpaste on it." }],
      words: once(() => Words.sorted(lines(BATHROOM, [0,3,1,1,2,3,4,5,5,5,4,1,1,6,4], 6))) },
    { number: 18, open: "Name a job", answer: "hairdresser", unknown: "That’s not on our job list.",
      clues: [
        { text: "that’s done indoors", no: "That job isn’t done indoors." },
        { text: "means talking to people all day", no: "That job isn’t all about talking." },
        { text: "doesn’t need a college degree", no: "That job needs a college degree." },
        { text: "keeps you on your feet", no: "That’s a sitting-down job." },
        { text: "doesn’t serve food or drinks", no: "That job serves food or drinks." },
        { text: "shows you the back of your head", no: "That job won’t show you the back of your head." }],
      words: once(() => Words.sorted(Words.resort(JOBS, LISTS3.hard18, [1,1,2,0,0]))) },
    { number: 19, open: "Name something made of paper", answer: "money", unknown: "That’s not on our paper list.",
      clues: [
        { text: "that isn’t thrown away after one use", no: "That gets thrown away after one use." },
        { text: "has something printed on it", no: "Nothing’s printed on that one." },
        { text: "fits in your pocket", no: "That one doesn’t fit in your pocket." },
        { text: "isn’t for reading", no: "That one’s for reading." },
        { text: "goes in a wallet", no: "That one doesn’t go in a wallet." },
        { text: "can’t buy happiness", no: "That can’t buy anything." }],
      words: once(() => Words.sorted(lines(PAPER, [0,1,2,0,0,2,3,4,5,3,5,6,3,1,2,2,4,4,0,6], 6))) },
    { number: 20, open: "Name a game", answer: "rock paper scissors", unknown: "That’s not on our games list.",
      clues: [
        { text: "that you can play indoors", no: "That one’s played outdoors." },
        { text: "two people can play", no: "That one isn’t for two people." },
        { text: "doesn’t need a screen", no: "That one needs a screen." },
        { text: "doesn’t use a board", no: "That one uses a board." },
        { text: "needs nothing at all", no: "That one needs things to play with." },
        { text: "is over on the count of three", no: "That one takes longer than that." }],
      words: once(() => Words.sorted(lines(GAMES, [1,2,2,0,3,3,1,1,4,4,1,5,5,6,4,0,1,5,5,1,0,1,4,0,1,4,4,0], 6))) },
    { number: 21, open: "Name a drink", answer: "lemonade", unknown: "That’s not on our drinks list.", drink: "That’s a food. Name a drink.",
      clues: [
        { text: "that has no alcohol", no: "That one has alcohol." },
        { text: "is served cold", no: "That one isn’t served cold." },
        { text: "has no bubbles", no: "That one has bubbles." },
        { text: "is sweet", no: "That one isn’t sweet." },
        { text: "is made from fruit", no: "That one isn’t made from fruit." },
        { text: "kids sell on the sidewalk", no: "Kids don’t sell that on the sidewalk." }],
      words: once(() => drinksBy(lines(DRINKS_BY, [0,2,1,1,3,4,5,5,6,3,4], 6))) },
    { number: 22, open: "Name something at school", answer: "yearbook", unknown: "That’s not on our school list.",
      clues: [
        { text: "that isn’t a person", no: "That one’s a person." },
        { text: "fits in a backpack", no: "That one doesn’t fit in a backpack." },
        { text: "is made of paper", no: "That one isn’t made of paper." },
        { text: "has pictures in it", no: "That one has no pictures in it." },
        { text: "you keep for years", no: "You don’t keep that for years." },
        { text: "gets signed by your friends", no: "Your friends don’t sign that one." }],
      // anything you can eat, drink or wear could be at school too
      words: once(() => Words.sorted(Words.resort(SCHOOL, LISTS3.hard22, [1,2,3,2,1]), { spare: typed => { const f = Foods.read(typed) ?? (wear ??= Words.sorted(WEAR)).read(typed); return f && { label: f.label, fate: 2 }; } })) },
    { number: 23, open: "Name a toy", answer: "teddy bear", unknown: "That’s not on our toy list.",
      clues: [
        { text: "that doesn’t have wheels", no: "That one has wheels." },
        { text: "doesn’t need batteries", no: "That one needs batteries." },
        { text: "you play with indoors", no: "That one’s for outdoors." },
        { text: "has a face", no: "That one doesn’t have a face." },
        { text: "is soft", no: "That one isn’t soft." },
        { text: "gets tucked in at night", no: "That one doesn’t get tucked in at night." }],
      words: once(() => Words.sorted(lines(TOYS, [0,0,0,0,1,1,1,2,2,2,3,3,3,3,3,3,3,4,4,4,4,4,5,5,6,6,3,3,3,4,0], 6))) },
    { number: 24, open: "Name something with buttons", answer: "camera", unknown: "That’s not on our button list.",
      clues: [
        { text: "that isn’t clothing", no: "That one’s clothing." },
        { text: "you could carry around", no: "You couldn’t carry that around." },
        { text: "runs on batteries", no: "That one doesn’t run on batteries." },
        { text: "most people don’t use every day", no: "Most people use that every day." },
        { text: "isn’t a toy", no: "That one’s a toy." },
        { text: "makes everyone say cheese", no: "Nobody says cheese for that one." }],
      // a kitchen machine has buttons too
      words: once(() => Words.sorted(Words.resort(BUTTONS, LISTS3.hard24, [0,2,1,1,1]), { spare: typed => { const k = (kitchen ??= Words.sorted(KITCHEN)).read(typed); return k?.fate > 0 ? { label: k.label, fate: 2 } : null; } })) },
    { number: 25, open: "Name something at the beach", answer: "sunscreen", unknown: "That’s not on our beach list.",
      clues: [
        { text: "that isn’t alive", no: "That one is alive." },
        { text: "you bring from home", no: "That one’s already at the beach." },
        { text: "fits in a beach bag", no: "That one doesn’t fit in a beach bag." },
        { text: "goes on your body", no: "That doesn’t go on your body." },
        { text: "isn’t clothing", no: "That one’s clothing." },
        { text: "you need help putting on your back", no: "You don’t need help with that one." }],
      // any food or drink could be in the cooler
      words: once(() => Words.sorted(lines(BEACH, [0,1,1,1,2,3,4,5,6], 6), { spare: typed => { const f = Foods.read(typed); return f && { label: f.label, fate: 3 }; } })) },
    { number: 26, open: "Name something you wear", answer: "apron", unknown: "That’s not on our clothes list.",
      clues: [
        { text: "that isn’t for your feet", no: "That one’s for your feet." },
        { text: "you could wear in the summer", no: "That’s too warm for summer." },
        { text: "goes in the laundry", no: "That one doesn’t go in the laundry." },
        { text: "goes on over your clothes", no: "That doesn’t go over your clothes." },
        { text: "keeps you clean", no: "That one won’t keep you clean." },
        { text: "might say “Kiss the cook” on it", no: "That one wouldn’t say that on it." }],
      words: once(() => Words.sorted(Words.resort(WEAR, LISTS3.hard26, [3,3,0,0,0]))) },
    { number: 27, open: "Name something you’d take camping", answer: "sleeping bag", unknown: "That’s not on our camping list.",
      clues: [
        { text: "that you can’t eat or drink", no: "You can eat or drink that one." },
        { text: "you don’t wear", no: "You wear that one." },
        { text: "doesn’t fit in your pocket", no: "That one fits in your pocket." },
        { text: "is soft", no: "That one isn’t soft." },
        { text: "keeps you warm", no: "That one doesn’t keep you warm." },
        { text: "never rolls up small again", no: "That one rolls up just fine." }],
      // any food or drink could come along
      words: once(() => Words.sorted(lines(CAMPING, [0,3,5,4,1,2,3,4,4,5,6,3,2,2], 6), { spare: typed => { const f = Foods.read(typed); return f && { label: f.label, fate: 0 }; } })) },
    { number: 28, open: "Name a plant", answer: "rose", unknown: "That’s not on our plant list.",
      clues: [
        { text: "that isn’t a tree", no: "That one’s a tree." },
        { text: "isn’t grown for food", no: "That one’s grown for food." },
        { text: "is known for its flowers", no: "That one isn’t known for its flowers." },
        { text: "gets sold in bouquets", no: "You won’t find that in a bouquet." },
        { text: "comes in red", no: "That one doesn’t come in red." },
        { text: "has thorns", no: "That one has no thorns." }],
      words: once(() => Words.sorted(Words.resort(PLANTS, LISTS3.hard28, [2,3,3,3,3]), { tail: / (plant|flower|bush|vine|tree|blossom|shrub|herb|leaf|field)(e?s)?$/, ends: { plant: 2, houseplant: 2, blossom: 3, blossoms: 3 } })) }]);
})();
