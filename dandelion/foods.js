"use strict";
/* Every food the game knows, grouped by what is true of it.
   House rule: when it's a close call, the clue counts as a yes, so the seed holds on.

   To teach the game a new food, add it to the right list below. Singular is enough. */

/* Sweet foods, grouped by which of the other clues they also fit. */
const SWEET = {
  "hands warm marshmallow": `s'mores, s'more, s'mores pop tart, s'mores cookie, s'mores brownie, s'mores bar, s'mores dip, campfire cone, campfire s'mores,
    banana boat, marshmallow brownie, s'mores quesadilla, s'mores crescent`,

  "hands marshmallow": `rice krispies treat, rice krispie treat, rice crispy treat, rice crispies treat, rice crispie treat, krispie treat, krispy treat, crispy treat,
    marshmallow treat, cereal treat, peep, marshmallow peep, moon pie, mallomar, whoopie pie, scooter pie, wagon wheel, popcorn ball, fudge, rocky road fudge,
    rocky road, fluffernutter, marshmallow cookie, marshmallow bar, chocolate covered marshmallow, marshmallow egg, circus peanut, teacake, sno ball, snowball,
    pinwheel cookie, marshmallow candy, avalanche cookie, lucky charms bar`,

  "warm marshmallow": `sweet potato casserole, candied yam, sweet potato souffle, yam casserole`,

  "marshmallow": `ambrosia, ambrosia salad, marshmallow fluff, marshmallow creme, marshmallow cream, lucky charms, rocky road ice cream, watergate salad,
    marshmallow salad, mississippi mud cake, mississippi mud pie, marshmallow cake, marshmallow ice cream, marshmallow mousse`,

  // a marshmallow isn't made with marshmallow: a clue about an ingredient never counts the ingredient itself
  "hands warm": `marshmallow, roasted marshmallow, toasted marshmallow, campfire marshmallow, burnt marshmallow, grilled marshmallow, melted marshmallow,
    donut, doughnut, glazed donut, jelly donut, chocolate donut, donut hole, munchkin, timbit, cronut, churro, cinnamon roll, cinnamon bun, cinnabon,
    sticky bun, honey bun, sweet roll, hot cross bun, beignet, funnel cake, fritter, apple fritter, banana fritter, fried dough, elephant ear, bear claw, danish,
    cheese danish, pastry, puff pastry, croissant, chocolate croissant, almond croissant, pain au chocolat, pop tart, toaster strudel, strudel, apple strudel,
    turnover, apple turnover, cherry turnover, hand pie, fried pie, cookie, chocolate chip cookie, oatmeal cookie, oatmeal raisin cookie, sugar cookie,
    peanut butter cookie, snickerdoodle, christmas cookie, gingerbread, gingerbread cookie, gingerbread man, double chocolate cookie, white chocolate macadamia cookie,
    brownie, fudge brownie, blondie, muffin, blueberry muffin, chocolate chip muffin, chocolate muffin, banana muffin, banana nut muffin, bran muffin, corn muffin,
    pumpkin muffin, scone, blueberry scone, waffle, belgian waffle, eggo, eggo waffle, french toast stick, cornbread, monkey bread, banana bread, pumpkin bread,
    zucchini bread, raisin bread, raisin toast, cinnamon toast, cinnamon sugar toast, nutella toast, toast with jam, cinnamon raisin bagel, blueberry bagel,
    cinnamon sugar pretzel, cinnamon pretzel, malasada, sopapilla, zeppole, paczki, fried oreo, deep fried oreo, fried twinkie, deep fried twinkie, kettle corn,
    candied nut, candied pecan, candied almond, candied walnut, sweet corn, sweet potato fry, sweet potato fries, sweet potato tot, taiyaki, crepe, nutella crepe,
    egg waffle, bubble waffle, stroopwafel, fried banana, plantain, fried plantain, sweet plantain, maduros, kolache, hawaiian roll,
    king's hawaiian roll, brioche, honey biscuit, honey butter biscuit, pancake on a stick, imagawayaki, jalebi, gulab jamun, egg tart, portuguese egg tart,
    pastel de nata, custard tart, concha, pan dulce, pandesal, bao, custard bun, egg custard bun, sesame ball, jian dui, coffee cake, crumb cake, babka,
    chocolate babka, pumpkin donut, apple cider donut, cider donut, old fashioned donut, maple bar, boston cream donut, cruller, french cruller, kouign amann,
    galette, warm cookie, cookie cake, pizookie, funnel cake fries, buñuelo, picarones, loukoumades, hotteok, baked donut, tart, apple tart, mini pie, pie pop,
    grilled peach, grilled pineapple, caramelized banana, roasted chestnut, mcgriddle, apple dumpling, sugar toast, chocolate toast, honey toast, sweet bread`,

  "hands": `goober, gummy shark, mento, mentos, altoid, breath mint, mini marshmallow, jumbo marshmallow, marshmallow pop, popsicle, ice pop, freeze pop, freezie, otter pop, fudgesicle, creamsicle, dreamsicle, bomb pop, paleta, ice cream bar, ice cream sandwich, ice cream cone,
    ice cream, chocolate ice cream, vanilla ice cream, strawberry ice cream, mint chocolate chip ice cream, cookies and cream, soft serve, waffle cone, klondike bar,
    push pop, snow cone, choco taco, dippin dots, frozen banana, chocolate banana,
    apple, green apple, red apple, honeycrisp, granny smith, gala apple, fuji apple, banana, orange, grape, green grape, red grape, frozen grape, strawberry, blueberry,
    raspberry, blackberry, cherry, bing cherry, maraschino cherry, peach, pear, asian pear, plum, nectarine, apricot, mango, pineapple, watermelon, cantaloupe, honeydew,
    melon, kiwi, guava, lychee, longan, rambutan, dragon fruit, pomegranate, fig, date, medjool date, raisin, golden raisin, prune, dried fruit, dried mango, dried apricot,
    dried cranberry, craisin, clementine, tangerine, mandarin, mandarin orange, cutie, satsuma, tangelo, blood orange, navel orange, persimmon, starfruit, star fruit,
    jackfruit, coconut, grapefruit, kumquat, mulberry, boysenberry, marionberry, gooseberry, huckleberry, elderberry, golden berry, currant, loquat, mangosteen, durian,
    tamarind, prickly pear, cactus pear, fruit, berry, mixed berries, fruit cup, fruit kabob, banana chip, apple chip, apple slice, orange slice, sugar cane,
    candy, chocolate, chocolate bar, candy bar, milk chocolate, dark chocolate, white chocolate, chocolate chip, m&m, m&m's, peanut m&m, skittle, snickers, twix, kit kat,
    reese's, reese's cup, reese's pieces, reese's puffs, peanut butter cup, hershey's, hershey's kiss, hershey bar, hershey kiss, milky way, three musketeers, 3 musketeers,
    butterfinger, baby ruth, almond joy, mounds, crunch bar, nestle crunch, 100 grand, payday, heath bar, skor, toblerone, ferrero rocher, kinder egg, kinder bueno,
    lindt chocolate, lindor truffle, cadbury egg, creme egg, chocolate egg, easter egg, chocolate bunny, truffle, chocolate truffle, bonbon, toffee, caramel, taffy,
    salt water taffy, saltwater taffy, laffy taffy, airhead, starburst, jolly rancher, lollipop, lolly, sucker, dum dum, tootsie roll, tootsie pop, blow pop, ring pop,
    gummy, gummy bear, gummy worm, gummy candy, sour patch kid, sour candy, swedish fish, haribo, jelly bean, jelly belly, licorice, red licorice, black licorice, twizzler,
    red vine, candy corn, candy cane, peppermint, peppermint bark, mint, tic tac, junior mint, peppermint patty, york peppermint patty, andes mint, life saver, nerds,
    nerds rope, nerds gummy cluster, smarties, sweetart, sweet tart, runts, pixy stix, pixie stick, fun dip, pop rocks, pez, warhead, lemonhead, hot tamales, mike and ike,
    whoppers, milk dud, raisinet, sno cap, rolo, werther's, butterscotch, hard candy, rock candy, cotton candy, candy floss, gum, bubble gum, chewing gum, turkish delight,
    marzipan, nougat, praline, brittle, peanut brittle, almond roca, chocolate covered strawberry, chocolate covered pretzel, chocolate covered raisin,
    chocolate covered almond, chocolate covered banana, chocolate pretzel, yogurt covered pretzel, yogurt covered raisin, yogurt pretzel, candied apple, candy apple,
    caramel apple, toffee apple, tanghulu, candied ginger, halva, tootsie, gobstopper, everlasting gobstopper, jawbreaker, gumball, gumdrop, candy necklace, candy heart,
    conversation heart, candy button, pocky, hello panda, kit kat bar, after eight, chocolate coin, malted milk ball, honeycomb, honeycomb candy, trolli,
    oreo, double stuf oreo, golden oreo, animal cracker, graham cracker, teddy graham, nilla wafer, vanilla wafer, wafer, wafer cookie, fortune cookie, macaron, macaroon,
    coconut macaroon, shortbread, shortbread cookie, biscotti, ladyfinger, lady finger, thin mint, samoa, tagalong, do si do, trefoil, girl scout cookie, fig newton,
    fig bar, chips ahoy, nutter butter, milano, milano cookie, famous amos, gingersnap, ginger snap, black and white cookie, cookie dough, cupcake, vanilla cupcake,
    chocolate cupcake, red velvet cupcake, cake pop, petit four, twinkie, ho ho, ding dong, zebra cake, swiss roll, swiss cake roll, oatmeal creme pie, cosmic brownie,
    little debbie, snack cake, hostess cupcake, eclair, chocolate eclair, cream puff, profiterole, cannoli, baklava, rugelach, hamantaschen, madeleine, mochi,
    mochi ice cream, daifuku, dango, mooncake, moon cake, pineapple cake, dorayaki, granola, granola bar, energy bar, protein bar, cereal bar, nutrigrain bar,
    nutri grain bar, breakfast bar, clif bar, kind bar, larabar, trail mix, fruit snack, fruit roll up, fruit leather, fruit by the foot, gusher, lemon bar, lemon square,
    magic bar, seven layer bar, 7 layer bar, dessert bar, key lime bar, pumpkin bar, sugar cube, caramel corn, caramel popcorn, cracker jack, poppycock, chocolate popcorn,
    honey roasted peanut, honey nut, chocolate covered peanut, chocolate covered espresso bean, coconut chip, meringue, meringue cookie, whoopie, alfajor, linzer cookie,
    thumbprint cookie, pizzelle, polvoron, wedding cookie, russian tea cake, buckeye, peanut butter ball, puppy chow, muddy buddy, fruit tart, strawberry tart, pb&j,
    peanut butter and jelly, peanut butter and jelly sandwich, peanut butter jelly sandwich, pb and j, pbj, jelly sandwich, uncrustable, chocolate sandwich, ladoo, barfi,
    dried pineapple, dried banana, dried fig, freeze dried strawberry, honey stick, popping candy, chocolate covered cherry, cherry cordial, cordial`,

  "warm": `pancake, hotcake, flapjack, blueberry pancake, chocolate chip pancake, buttermilk pancake, silver dollar pancake, french toast, stuffed french toast, dutch baby,
    german pancake, souffle pancake, blintz, pie, apple pie, peach pie, cherry pie, blueberry pie, blackberry pie, strawberry pie, strawberry rhubarb pie, rhubarb pie,
    pumpkin pie, pecan pie, sweet potato pie, raspberry pie, berry pie, fruit pie, mince pie, cobbler, peach cobbler, apple cobbler, blackberry cobbler, cherry cobbler,
    crumble, apple crumble, crisp, apple crisp, apple brown betty, bread pudding, sticky toffee pudding, rice pudding, lava cake, molten lava cake, chocolate lava cake,
    molten chocolate cake, souffle, chocolate souffle, bananas foster, baked apple, baked pear, poached pear, oatmeal, porridge, cream of wheat, hot fudge,
    chocolate fondue, fondue, sweet potato, baked sweet potato, mashed sweet potato, sweet potato pancake, yam, glazed carrot, honey glazed carrot, honey glazed ham,
    sweet and sour chicken, sweet and sour pork, orange chicken, general tso's chicken, general tso chicken, sesame chicken, teriyaki chicken, honey chicken,
    honey garlic chicken, honey walnut shrimp, coconut shrimp, baked beans, corn pudding, mango sticky rice, sticky rice, kheer, chicken and waffles, butternut squash,
    acorn squash, noodle kugel, kugel, crepe suzette, cherries jubilee, bananas in coconut milk, champorado, halwa, sweet soup, red bean soup, tong sui, arroz con leche,
    hot cereal, malt o meal, spiced apple, fried apple, stewed fruit, clafoutis, tarte tatin, plum pudding, figgy pudding, christmas pudding, bbq chicken, honey bbq chicken,
    hot fudge cake, warm brownie sundae, skillet cookie, monte cristo, kaiserschmarrn`,

  "": `brownie batter, cake, birthday cake, chocolate cake, vanilla cake, yellow cake, white cake, carrot cake, red velvet cake, red velvet, angel food cake, devil's food cake, pound cake,
    lemon cake, coconut cake, marble cake, funfetti cake, cheesecake, strawberry cheesecake, ice cream cake, wedding cake, strawberry shortcake, shortcake, tres leches,
    tres leches cake, tiramisu, black forest cake, german chocolate cake, sponge cake, fruitcake, bundt cake, layer cake, sheet cake, upside down cake,
    pineapple upside down cake, opera cake, crepe cake, lamington, battenberg, victoria sponge, dump cake, dirt cake, mud pie, key lime pie, lemon meringue pie, lemon pie,
    coconut cream pie, banana cream pie, chocolate pie, chocolate cream pie, french silk pie, boston cream pie, peanut butter pie, custard pie, chess pie, shoofly pie,
    icebox cake, yule log, buche de noel, pudding, chocolate pudding, vanilla pudding, banana pudding, butterscotch pudding, tapioca pudding, tapioca, custard, flan,
    creme brulee, creme caramel, panna cotta, mousse, chocolate mousse, parfait, yogurt parfait, trifle, jello, jell o, gelatin, jello salad, jelly, grape jelly, jam,
    strawberry jam, raspberry jam, preserves, marmalade, honey, maple syrup, syrup, agave, molasses, sugar, brown sugar, powdered sugar, frosting, icing, buttercream,
    whipped cream, cool whip, nutella, chocolate spread, chocolate hazelnut spread, cookie butter, speculoos, biscoff spread, caramel sauce, chocolate sauce, chocolate syrup,
    sundae, ice cream sundae, hot fudge sundae, brownie sundae, banana split, milkshake, chocolate milkshake, vanilla milkshake, strawberry milkshake, shake, malt, smoothie,
    smoothie bowl, float, root beer float, blizzard, mcflurry, frosty, concrete, gelato, sorbet, sherbet, frozen yogurt, froyo, frozen custard, shaved ice, italian ice,
    water ice, halo halo, bingsu, affogato, baked alaska, fried ice cream, spumoni, cassata, semifreddo, yogurt, greek yogurt, vanilla yogurt, strawberry yogurt, yoplait,
    chobani, go gurt, gogurt, fruit salad, fruit cocktail, applesauce, cereal, froot loops, fruit loops, frosted flakes, cap'n crunch, captain crunch, cocoa puffs,
    cocoa pebbles, fruity pebbles, cinnamon toast crunch, honey nut cheerios, cheerios, honey bunches of oats, trix, golden grahams, cocoa krispies, apple jacks, corn pops,
    honey smacks, frosted mini wheats, raisin bran, honeycomb cereal, cookie crisp, count chocula, muesli, acai bowl, acai, papaya, passion fruit, overnight oats,
    chia pudding, cranberry sauce, compote, fruit compote, dulce de leche, sweetened condensed milk, condensed milk, eton mess, pavlova, peanut butter, almond butter,
    peaches and cream, strawberries and cream, dessert, rasmalai, ras malai, kulfi, faluda, sweet relish, hoisin sauce, duck sauce, plum sauce, sprinkles,
    fruit dip, cannoli dip, dunkaroos, pie filling, lemon curd, coconut cream, canned peaches, canned pineapple, canned pear, mandarin orange cup, snack pack, sweet rice,
    cheese cake, chocolate fountain, zabaglione, syllabub, posset, junket, blancmange, coconut jelly, grass jelly, tofu pudding, douhua, che, ais kacang, granita`,
};

/* Foods that aren't sweet. The first gust takes these, so they need no other notes. */
const SAVORY = `tapas, churrasco, feijoada, korma, spam musubi, loco moco, stroganoff, coq au vin, beef bourguignon, etouffee, whopper jr, lean cuisine,
  pizza, cheese pizza, pepperoni pizza, deep dish pizza, hawaiian pizza, margherita pizza, pizza roll, pizza bagel, bagel bite, calzone, stromboli, hot pocket,
  burger, hamburger, cheeseburger, bacon cheeseburger, veggie burger, turkey burger, black bean burger, impossible burger, slider, big mac, whopper, quarter pounder, mcchicken,
  mcnugget, chicken mcnugget, mcrib, baconator, double double, happy meal, crunchwrap, crunchwrap supreme, patty melt, sloppy joe, hot dog, chili dog, corn dog, bratwurst, brat,
  sausage, italian sausage, kielbasa, chorizo, andouille, pig in a blanket, pigs in a blanket, vienna sausage, weenie, wiener,
  taco, fish taco, taco salad, hard shell taco, soft taco, street taco, birria, birria taco, burrito, breakfast burrito, burrito bowl, quesadilla, enchilada, fajita, nacho,
  nachos, tamale, tostada, taquito, flauta, chimichanga, chalupa, gordita, sope, huarache, elote, esquites, pozole, menudo, mole, carnitas, carne asada, al pastor, barbacoa,
  guacamole, guac, salsa, pico de gallo, queso, queso dip, refried beans, black beans, chile relleno, chilaquiles, huevos rancheros, ceviche, empanada, arepa, pupusa, torta,
  tortilla, tortilla chip, chips and salsa, chips and guac, chips and queso, seven layer dip, 7 layer dip,
  fries, french fry, french fries, curly fries, waffle fries, cheese fries, chili cheese fries, steak fries, poutine, tater tot, hash brown, home fries, potato wedge, onion ring,
  mozzarella stick, cheese stick, cheese curd, jalapeno popper, fried pickle, hush puppy, hushpuppy, corn fritter,
  potato, baked potato, mashed potato, roasted potato, potato salad, scalloped potato, au gratin potatoes, potato skin, potato chip, chip, chips, crisps, gnocchi, latke, potato pancake,
  chicken, fried chicken, grilled chicken, roast chicken, rotisserie chicken, baked chicken, chicken wing, wing, buffalo wing, hot wing, boneless wing, drumstick, chicken leg,
  chicken thigh, chicken breast, chicken nugget, nugget, chicken tender, chicken finger, chicken strip, popcorn chicken, chicken sandwich, chicken parmesan, chicken parm,
  chicken pot pie, pot pie, chicken alfredo, chicken noodle soup, chicken salad, chicken curry, chicken tikka masala, tikka masala, butter chicken, chicken korma, tandoori chicken,
  chicken marsala, chicken piccata, chicken cordon bleu, chicken fried steak, chicken fried rice, chicken adobo, adobo, chicken katsu, katsu, karaage, korean fried chicken,
  jerk chicken, lemon chicken, kung pao chicken, chicken and rice, chicken and dumplings, chicken teriyaki, cashew chicken, chicken lo mein, chicken quesadilla, chicken caesar wrap,
  turkey, turkey leg, turkey sandwich, ground turkey, thanksgiving turkey, stuffing, dressing, gravy, duck, peking duck, duck confit, goose, quail, cornish hen, pheasant,
  steak, ribeye, filet mignon, sirloin, new york strip, t bone, porterhouse, flank steak, skirt steak, tomahawk steak, prime rib, wagyu, kobe beef, steak and eggs, steak tartare,
  beef, ground beef, roast beef, pot roast, brisket, corned beef, corned beef and cabbage, beef stew, beef stroganoff, beef wellington, beef jerky, jerky, beef and broccoli,
  mongolian beef, short rib, meatloaf, meatball, swedish meatball, meatball sub, shepherd's pie, cottage pie, salisbury steak, hamburger helper, veal, veal parmesan, osso buco,
  oxtail, liver, liver and onions, foie gras, pate, tripe, tongue, bone marrow, venison, bison, elk, rabbit, goat, lamb, lamb chop, leg of lamb, rack of lamb, gyro,
  pork, pork chop, pulled pork, pork belly, pork tenderloin, pork loin, pork roll, pork rind, chicharron, carnita, rib, ribs, baby back rib, spare rib, bbq rib, barbecue rib,
  barbecue, bbq, ham, spam, bacon, bacon and eggs, canadian bacon, turkey bacon, prosciutto, pancetta, salami, pepperoni, bologna, mortadella, pastrami, capicola, deli meat,
  lunch meat, charcuterie, charcuterie board, slim jim, scrapple, haggis, blood sausage, black pudding, meat, meat pie, jamaican patty, beef patty,
  sandwich, blt, club sandwich, grilled cheese, grilled cheese sandwich, ham sandwich, ham and cheese, ham and cheese sandwich, egg salad, egg salad sandwich, tuna sandwich,
  tuna salad, tuna melt, reuben, cuban sandwich, cubano, po boy, panini, sub, sub sandwich, hoagie, hero, italian sub, philly cheesesteak, cheesesteak, french dip, muffuletta,
  banh mi, croque monsieur, croque madame, lobster roll, wrap, pita wrap, breakfast sandwich, egg sandwich, bacon egg and cheese, egg mcmuffin, sausage mcmuffin, cucumber sandwich,
  pasta, spaghetti, spaghetti and meatballs, lasagna, ravioli, tortellini, fettuccine, fettuccine alfredo, alfredo, penne, rigatoni, linguine, macaroni, mac and cheese,
  macaroni and cheese, kraft mac and cheese, macaroni salad, pasta salad, carbonara, bolognese, cacio e pepe, ziti, baked ziti, manicotti, cannelloni, orzo, angel hair, bow tie pasta,
  farfalle, rotini, shells and cheese, gnudi, spaghettios, chef boyardee, pesto, marinara, tomato sauce, pasta sauce, noodle, noodles, egg noodle, ramen, instant ramen, cup noodles,
  cup o noodles, udon, soba, pho, pad thai, pad see ew, drunken noodles, lo mein, chow mein, chow fun, rice noodle, glass noodle, japchae, laksa, vermicelli, dan dan noodles,
  yakisoba, tonkotsu ramen, buttered noodles, ramen noodle,
  rice, white rice, brown rice, fried rice, rice and beans, beans and rice, red beans and rice, jasmine rice, basmati rice, wild rice, spanish rice, rice pilaf, pilaf, rice bowl,
  risotto, paella, jambalaya, gumbo, biryani, bibimbap, jollof rice, jollof, congee, onigiri, rice ball, rice cake, tteokbokki, kimbap, gimbap, dirty rice, hoppin john,
  sushi, sushi roll, california roll, spicy tuna roll, salmon roll, avocado roll, dragon roll, rainbow roll, philadelphia roll, hand roll, sashimi, nigiri, maki, poke, poke bowl,
  tempura, shrimp tempura, tonkatsu, teriyaki, teriyaki salmon, teriyaki beef, okonomiyaki, takoyaki, yakitori, gyudon, donburi, unagi, eel, edamame, miso soup, miso, seaweed,
  seaweed salad, nori, hibachi, shabu shabu, sukiyaki, oden, natto,
  dumpling, potsticker, gyoza, soup dumpling, xiao long bao, wonton, wonton soup, fried wonton, crab rangoon, egg roll, spring roll, summer roll, fresh roll, lumpia, dim sum, shumai,
  siu mai, har gow, char siu, char siu bao, pork bun, steamed bun, bao bun, scallion pancake, egg foo young, moo shu pork, mapo tofu, hot pot, egg drop soup, hot and sour soup,
  chop suey, chinese food, congee, turnip cake, century egg,
  kimchi, kimchi stew, korean bbq, korean barbecue, bulgogi, galbi, samgyeopsal, sundubu, tofu, fried tofu, tempeh, seitan, satay, chicken satay, thai food, green curry, red curry,
  yellow curry, panang curry, massaman curry, tom yum, tom yum soup, tom kha, larb, papaya salad, basil chicken, sinigang, sisig, lechon, pancit, rendang, nasi goreng, banh xeo,
  bun bo hue, vermicelli bowl, curry, curry rice, japanese curry, vindaloo, saag paneer, palak paneer, paneer, chana masala, dal, daal, dahl, lentil, lentil soup, samosa, pakora,
  naan, garlic naan, roti, chapati, paratha, dosa, idli, vada, uttapam, raita, papadum, aloo gobi, tandoori, kebab, kabob, shish kebab, shish kabob, shawarma, falafel, hummus,
  baba ganoush, tabbouleh, dolma, stuffed grape leaves, spanakopita, moussaka, souvlaki, tzatziki, greek salad, feta, halloumi, pita, pita bread, pita chip, shakshuka, tagine,
  couscous, kibbeh, labneh, kofta, injera, doro wat, fufu, egusi, suya, plov, borscht, pierogi, pelmeni, goulash, schnitzel, sauerkraut, spaetzle, stuffed cabbage, cabbage roll,
  soup, tomato soup, vegetable soup, minestrone, clam chowder, chowder, corn chowder, broccoli cheddar soup, broccoli soup, french onion soup, onion soup, split pea soup, pea soup,
  potato soup, mushroom soup, cream of mushroom soup, butternut squash soup, tortilla soup, matzo ball soup, italian wedding soup, black bean soup, gazpacho, bisque, lobster bisque,
  broth, bone broth, stew, chili, chili con carne, beef chili, white chili, ratatouille, cassoulet, bouillabaisse, casserole, green bean casserole, tuna casserole, tuna noodle casserole,
  salad, caesar salad, garden salad, cobb salad, chef salad, house salad, side salad, wedge salad, caprese, caprese salad, kale salad, spinach salad, coleslaw, cole slaw, slaw,
  three bean salad, waldorf salad, nicoise salad, quinoa salad, antipasto,
  fish, fried fish, baked fish, grilled fish, fish and chips, fish stick, fish sandwich, filet o fish, salmon, smoked salmon, lox, bagel and lox, grilled salmon, salmon patty, tuna,
  ahi tuna, canned tuna, cod, tilapia, halibut, trout, bass, sea bass, mahi mahi, catfish, fried catfish, snapper, red snapper, swordfish, haddock, flounder, sole, grouper, sardine,
  anchovy, mackerel, herring, pickled herring, perch, pike, walleye, branzino, arctic char, monkfish, caviar, roe, fish cake, fish ball, gefilte fish, seafood, seafood boil,
  shrimp, fried shrimp, popcorn shrimp, shrimp cocktail, shrimp scampi, shrimp and grits, shrimp fried rice, garlic shrimp, prawn, crab, crab leg, king crab, crab cake, soft shell crab,
  imitation crab, lobster, lobster tail, lobster mac and cheese, crawfish, crayfish, crawfish etouffee, oyster, fried oyster, oysters rockefeller, clam, fried clam, steamed clam, mussel,
  scallop, calamari, squid, octopus, sea urchin, uni, conch, escargot, snail, frog leg, alligator, turtle soup,
  egg, scrambled egg, fried egg, boiled egg, hard boiled egg, soft boiled egg, poached egg, sunny side up egg, over easy egg, deviled egg, omelet, omelette, frittata, quiche,
  quiche lorraine, eggs benedict, egg white, egg bite, strata, breakfast taco, biscuits and gravy, biscuit and gravy, grits, cheese grits, polenta, cream chipped beef, breakfast hash,
  corned beef hash, full english breakfast,
  bread, white bread, wheat bread, whole wheat bread, sourdough, sourdough bread, rye, rye bread, pumpernickel, baguette, french bread, italian bread, ciabatta, focaccia, garlic bread,
  cheesy bread, breadstick, bread stick, dinner roll, roll, crescent roll, biscuit, buttermilk biscuit, cheddar bay biscuit, toast, buttered toast, avocado toast, texas toast, beans on toast,
  marmite on toast, bagel, plain bagel, everything bagel, bagel with cream cheese, bagel and cream cheese, english muffin, crumpet, bun, hamburger bun, pretzel, soft pretzel, pretzel bite,
  pretzel stick, flatbread, lavash, matzo, matzah, challah, crouton, bread crumb, popover, yorkshire pudding, cracker, saltine, ritz cracker, ritz, triscuit, wheat thin, club cracker,
  oyster cracker, cheese and crackers, crackers and cheese, melba toast, crostini, bruschetta, dough, pizza dough, pizza crust,
  cheese, cheddar, cheddar cheese, american cheese, swiss cheese, mozzarella, parmesan, provolone, brie, gouda, blue cheese, gorgonzola, goat cheese, cream cheese, cottage cheese,
  ricotta, string cheese, pepper jack, monterey jack, colby jack, havarti, muenster, gruyere, manchego, camembert, burrata, mascarpone, velveeta, cheese whiz, cheez whiz, cheese ball,
  cheese puff, cheese board, fried cheese, cheese fondue, welsh rarebit, butter, margarine, sour cream, ghee, kefir, buttermilk,
  popcorn, buttered popcorn, movie popcorn, cheese popcorn, smartfood, skinny pop, doritos, dorito, cool ranch doritos, nacho cheese doritos, cheetos, cheeto, hot cheetos,
  flamin hot cheetos, takis, taki, pringles, pringle, lays, lay's, ruffles, fritos, frito, frito pie, tostitos, funyuns, sun chips, cheez it, cheez its, goldfish, goldfish cracker,
  chex mix, gardetto's, pirate's booty, veggie straws, veggie chip, kale chip, plantain chip, corn chip, corn nut, combos, bugles, snyder's pretzels, lunchable, lunchables, snack mix,
  party mix, pork rinds, beef stick, jerky stick, seaweed snack, prawn cracker, shrimp chip,
  nut, peanut, almond, cashew, walnut, pecan, pistachio, macadamia nut, hazelnut, brazil nut, pine nut, chestnut, mixed nuts, boiled peanut, sunflower seed, pumpkin seed, pepita, seed,
  sesame seed, chia seed, flax seed, tahini,
  vegetable, veggie, veggies, carrot, baby carrot, carrots and hummus, celery, ants on a log, broccoli, cauliflower, buffalo cauliflower, spinach, creamed spinach, kale, lettuce,
  iceberg lettuce, romaine, arugula, cabbage, bok choy, brussels sprout, brussel sprout, asparagus, green bean, string bean, pea, green pea, snap pea, sugar snap pea, snow pea, corn,
  corn on the cob, creamed corn, baby corn, cucumber, tomato, cherry tomato, grape tomato, sun dried tomato, fried green tomato, fried green tomatoes, bell pepper, red pepper,
  green pepper, stuffed pepper, pepper, jalapeno, habanero, ghost pepper, serrano, poblano, banana pepper, pepperoncini, chili pepper, shishito pepper, onion, red onion, green onion,
  scallion, shallot, leek, garlic, garlic knot, ginger, mushroom, portobello mushroom, stuffed mushroom, shiitake, truffle fry, truffle fries, eggplant, eggplant parmesan, zucchini,
  zoodle, fried zucchini, squash, spaghetti squash, yellow squash, summer squash, pumpkin, radish, daikon, turnip, rutabaga, parsnip, beet, pickled beet, okra, fried okra, artichoke,
  spinach artichoke dip, artichoke dip, collard green, collard greens, mustard greens, swiss chard, chard, endive, fennel, kohlrabi, bamboo shoot, bean sprout, water chestnut,
  lotus root, taro, cassava, yuca, yucca, jicama, nopal, hearts of palm, avocado, olive, black olive, green olive, kalamata olive, caper, pickle, dill pickle, bread and butter pickle,
  relish, pickled onion, pickled vegetable, lemon, lime, cranberry, rhubarb, plum tomato, tomatillo, crudite, veggie tray, roasted vegetables, stir fry, vegetable stir fry, succotash,
  bean, kidney bean, pinto bean, lima bean, navy bean, garbanzo bean, chickpea, roasted chickpeas, soybean, fava bean, bean dip, bean burrito, black eyed pea, pork and beans,
  quinoa, barley, bulgur, farro, millet, oat, oats, corn flake, corn flakes, rice krispies, rice krispie, rice crispies, chex, rice chex, shredded wheat, grape nuts, bran flakes, special k, kix, wheaties, total,
  ketchup, catsup, mustard, dijon mustard, honey mustard, mayo, mayonnaise, aioli, ranch, ranch dressing, blue cheese dressing, italian dressing, salad dressing, vinaigrette, hot sauce,
  sriracha, tabasco, soy sauce, fish sauce, oyster sauce, worcestershire sauce, a1 sauce, steak sauce, bbq sauce, barbecue sauce, tartar sauce, cocktail sauce, buffalo sauce, vinegar,
  balsamic vinegar, olive oil, oil, salt, black pepper, wasabi, horseradish, chutney, harissa, chimichurri, bouillon, buffalo chicken dip, french onion dip, onion dip, dip, spinach dip,
  bacon bits, nutritional yeast, vegemite, marmite, msg, spice, cinnamon, vanilla extract, flour, cocoa powder, baking chocolate, unsweetened chocolate, bittersweet chocolate,
  tv dinner, mre, frozen dinner, baby food, astronaut food, protein, leftovers, takeout, fast food, junk food, soul food, finger food, comfort food, bar food, sauce, garnish,
  welsh cake, bubble and squeak, toad in the hole, bangers and mash, scotch egg, cornish pasty, pasty, sausage roll, ploughmans lunch, pea and ham soup, stuffed peppers, hot brown,
  chicken and stuffing, surf and turf, beef kebab, lamb kebab, loaded fries, loaded nachos, totchos, loaded baked potato, twice baked potato, corn salsa, cowboy caviar`;

const DRINKS = `water, sparkling water, seltzer, la croix, coffee, iced coffee, cold brew, latte, cappuccino, espresso, mocha, macchiato, frappuccino, americano, tea, iced tea, green tea,
  black tea, sweet tea, chai, matcha, matcha latte, boba, boba tea, bubble tea, milk tea, thai tea, soda, pop, coke, coca cola, diet coke, pepsi, sprite, dr pepper, mountain dew, fanta,
  root beer, ginger ale, cream soda, juice, orange juice, apple juice, grape juice, cranberry juice, fruit punch, punch, lemonade, limeade, gatorade, powerade, milk, chocolate milk,
  strawberry milk, almond milk, oat milk, soy milk, coconut milk, coconut water, eggnog, cider, apple cider, hot apple cider, hot chocolate, hot cocoa, cocoa, kombucha, slushie, slushy, slurpee, icee,
  beer, wine, red wine, white wine, champagne, vodka, whiskey, tequila, rum, gin, sake, margarita, martini, mimosa, cocktail, sangria, horchata, kool aid, capri sun, energy drink, red bull,
  monster energy, protein shake, juice box, lassi, mango lassi, agua fresca, jamaica, tonic, club soda, vitamin water, pedialyte`;

const Foods = (() => {
  const { list, learn, lookup, tidy, parts } = Words, known = new Map();        // letters only -> { name, tags } or { name, drink }
  for (const [extra, foods] of Object.entries(SWEET)) for (const f of list(foods)) learn(known, f, { tags: new Set(["sweet", ...extra.split(" ").filter(Boolean)]) });
  for (const f of list(DRINKS)) learn(known, f, { drink: true });
  for (const f of list(SAVORY)) learn(known, f, { tags: new Set() });

  /* More foods, from wider.js. Each line says which clues its foods fit, after its numbers. */
  function teach(lines) {
    for (const line of lines) { const [kind, foods] = line.split("|"), tags = (kind.split(":")[1] ?? "").split(" ").filter(Boolean); for (const f of list(foods)) learn(known, f.replace("~", ""), { tags: new Set(tags), wide: true, ...(f[0] === "~" && { slip: true }) }); }
  }

  const WARMED = /^(hot|warm|baked|fresh baked|freshly baked|grilled|toasted|roasted|fried|deep fried|melted|steamed|broiled|caramelized)\b/;
  const SWEETENED = /\b(chocolate|candied|caramel|honey|maple|sugared|sugar|sweet|frosted)\b/;

  /* Longer names work too: "my grandma's apple pie" is an apple pie. */
  function read(typed) {
    const { text, show } = tidy(typed);
    if (!text) return null;
    const whole = lookup(known, text);
    if (whole) return { ...whole.hit, label: Words.label(whole, show) };
    let drink = false;
    for (const w of parts(text)) for (let i = 0; i < w.length; i++) {
      const found = lookup(known, w.slice(i).join(" "));
      if (!found) continue;
      if (found.hit.drink) { drink = true; break; }          // "cookies and milk" is still cookies
      const tags = new Set(found.hit.tags);
      if (/\b(marshmallows?|smores?)\b/.test(text) && !/\bmarshmallows?$/.test(w.join(" "))) { tags.add("sweet"); tags.add("marshmallow"); }
      if (!tags.has("sweet") && SWEETENED.test(w.slice(0, i).join(" "))) { tags.add("sweet"); tags.add("hands"); }
      if (WARMED.test(text)) tags.add("warm");
      if (/^(frozen|cold|iced|chilled|freeze dried)\b/.test(text)) tags.delete("warm");
      return { label: show, tags };
    }
    return drink ? { label: show, drink } : null;
  }
  return { known, read, teach, suggest: typed => Words.suggest(known, typed) };
})();

if (typeof module !== "undefined") { module.exports = { SWEET, SAVORY, DRINKS, Foods }; globalThis.Foods = Foods; }
