// Twenty content-led collections, each with twenty-five independently authored layouts.
export const editionBriefs=[
 ['ceramics','Clay & Form','business','Objects with soul.','Small-batch ceramics, shaped by hand and made for everyday rituals.','Meet the makers','interiors','Handmade / Stoneware / Slow living'],
 ['coast','Coastal Hideaway','travel','Stay a little longer.','Quiet mornings, salt air and a place to call your own.','Plan your escape','travel','Ocean views / Local walks / Rest well'],
 ['cycling','Sunday Cycle Club','motors','Find your own pace.','Good roads. Fresh air. Better company. Join our next weekend ride.','Ride with us','fitness','Meet at 08:00 / All levels / Bring a friend'],
 ['gallery','Open Gallery','events','Art in good company.','New voices, unexpected perspectives and an evening of discovery.','Explore the exhibition','architecture','Open late / Free entry / New work'],
 ['botanical','Botanical Journal','social','Rooted in the everyday.','A field guide to growing a greener, calmer space.','Start growing','flowers','Plant care / Seasonal notes / Fresh ideas'],
 ['roastery','Morning Ritual','food','Brew something better.','Thoughtfully sourced coffee, roasted for your daily pause.','Discover the roast','food','Single origin / Freshly roasted / Always curious'],
 ['architecture','Atelier North','portfolios','Space for possibility.','Architecture that connects people, place and the way we live.','View selected work','architecture','Architecture / Interiors / Thoughtful detail'],
 ['running','Miles Together','events','One step further.','A community run for every pace. Make your next mile a shared one.','Join the starting line','fitness','Saturday 09:00 / Riverside park / All paces'],
 ['bookshop','The Reading Room','business','Make room for a story.','Independent books, new discoveries and conversations worth having.','Find your next read','education','New arrivals / Staff picks / Local stories'],
 ['skincare','Kindred Skin','fashion','Less, but better.','A considered routine for skin that feels like you.','Discover your routine','wellness','Gentle formulas / Everyday care / Simple rituals'],
 ['boutique','Linen & Light','fashion','Wear the lighter days.','Natural textures and easy silhouettes for a life in motion.','Shop the new edit','fashion','Natural linen / Soft tailoring / Everyday ease'],
 ['bakery','Sunday Bread','food','Slow mornings start here.','Warm bread, honest ingredients and something good to share.','See what is baking','food','Fresh daily / Baked slowly / Made to share'],
 ['retreat','Quiet Hours','travel','Come back to yourself.','A restorative weekend of movement, stillness and open skies.','Reserve your place','wellness','Mindful movement / Deep rest / Open space'],
 ['housing','New Ground','property','A place to begin.','Light-filled homes with room for the life you want to build.','Book a viewing','interiors','Open living / Thoughtful finishes / Connected location'],
 ['science','Curiosity Lab','personal','Big questions. Bright minds.','Hands-on experiments and discoveries for the next generation.','Explore the workshop','technology','Make / Test / Discover'],
 ['photography','Field Notes Studio','portfolios','See the extraordinary.','Honest photographs of people, places and the moments between.','Browse the collection','travel','People / Places / Everyday stories'],
 ['music','Analog Sessions','events','A night worth hearing.','Intimate live sets, independent artists and room to get closer.','Save your spot','celebrations','Doors 19:00 / Live sessions / Limited seats'],
 ['market','Neighbourhood Market','events','Good things, close by.','Meet local growers, makers and the people behind your favourites.','Meet us this weekend','food','Local produce / Independent makers / Everyone welcome'],
 ['wildlife','Wild Tomorrow','social','Keep the wild alive.','Small actions, lasting change. Help protect the places we share.','Be part of the change','animals','Protect habitats / Support wildlife / Take action'],
 ['design','Form & Function','business','Ideas made tangible.','Independent design for brands ready to make their next move.','Start a conversation','business','Strategy / Identity / Digital experiences'],
].map(([slug,name,category,title,body,cta,photoCategory,details],index)=>({slug,name,category,title,body,cta,photoCategory,details:details.split(' / '),index}));
export const editionLayouts=[
 ['The Diptych','portrait'],['Monument','poster'],['Contact Sheet','square'],['Margin Notes','flyer'],['The Fold','landscape'],
 ['Spectrum','square'],['Gallery Label','poster'],['Parallel Stories','portrait'],['The Dispatch','story'],['In Focus','square'],
 ['The Programme','flyer'],['Numbered Notes','poster'],['The Index','portrait'],['Cut & Paste','square'],['The Announcement','landscape'],
 ['The Colophon','poster'],['Across the Frame','story'],['The Lookbook','portrait'],['The Invitation Card','invitation'],['Wide Angle','landscape'],
 ['The Manifesto','poster'],['Open Window','square'],['The Journal Cover','portrait'],['On the Record','flyer'],['Three Perspectives','story'],
];
export const editionTemplates=editionLayouts.flatMap(([style,ratio],layout)=>editionBriefs.map(b=>({id:`edition-${b.slug}-${layout+1}`,name:`${b.name} · ${style}`,category:['poster','flyer'].includes(ratio)?'posters':b.category,ratio,style,pageCount:1,brief:b.slug,layout,description:`${b.name}. ${b.body} ${b.details.join(', ')}. ${style}: editable photography, typography and geometric artwork.`})));
