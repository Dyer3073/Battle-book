// The Legends set — Battle Book's military-history trading cards,
// sold in The Outpost only as the blind "Mystery Military Trading
// Cards — 5 Pack" (client/src/outpost.ts). This module is the
// DISPLAY registry: the card art and the checklist data the product
// page's set gallery renders. Ids, checklist numbers, names, and
// rarity tiers MUST match the server's canonical registry
// (server/src/outpostLogic.ts LEGENDS_CARDS) — the pack draw runs
// server-side at the published odds, and an order's recorded draw
// (design.packDraw) is resolved back to names and art through this
// table.
//
// The card art is the shop's own design work over public-domain
// historical photos, built for this set. The secret cards' art is
// deliberately NOT imported by this module: the gallery shows them
// only as a hidden slot, and an order that draws one names it
// without picturing it. (The binder imports secret art itself, and
// only renders a secret's art once that member has pulled it.)

import img001Front from "./assets/outpost/cards/001-reckless-front.webp";
import img001Back from "./assets/outpost/cards/001-reckless-back.webp";
import img002Front from "./assets/outpost/cards/002-puller-front.webp";
import img002Back from "./assets/outpost/cards/002-puller-back.webp";
import img003Front from "./assets/outpost/cards/003-basilone-front.webp";
import img003Back from "./assets/outpost/cards/003-basilone-back.webp";
import img004Front from "./assets/outpost/cards/004-daly-front.webp";
import img004Back from "./assets/outpost/cards/004-daly-back.webp";
import img005Front from "./assets/outpost/cards/005-butler-front.webp";
import img005Back from "./assets/outpost/cards/005-butler-back.webp";
import img006Front from "./assets/outpost/cards/006-murphy-front.webp";
import img006Back from "./assets/outpost/cards/006-murphy-back.webp";
import img007Front from "./assets/outpost/cards/007-patton-front.webp";
import img007Back from "./assets/outpost/cards/007-patton-back.webp";
import img008Front from "./assets/outpost/cards/008-iwo-jima-front.webp";
import img008Back from "./assets/outpost/cards/008-iwo-jima-back.webp";
import img009Front from "./assets/outpost/cards/009-m1-garand-front.webp";
import img009Back from "./assets/outpost/cards/009-m1-garand-back.webp";
import img010Front from "./assets/outpost/cards/010-normandy-front.webp";
import img010Back from "./assets/outpost/cards/010-normandy-back.webp";
import img018Front from "./assets/outpost/cards/018-pearl-harbor-front.webp";
import img018Back from "./assets/outpost/cards/018-pearl-harbor-back.webp";
import img019Front from "./assets/outpost/cards/019-parris-island-front.webp";
import img019Back from "./assets/outpost/cards/019-parris-island-back.webp";
import img020Front from "./assets/outpost/cards/020-camp-pendleton-front.webp";
import img020Back from "./assets/outpost/cards/020-camp-pendleton-back.webp";
import img021Front from "./assets/outpost/cards/021-twentynine-palms-front.webp";
import img021Back from "./assets/outpost/cards/021-twentynine-palms-back.webp";
import img022Front from "./assets/outpost/cards/022-camp-lejeune-front.webp";
import img022Back from "./assets/outpost/cards/022-camp-lejeune-back.webp";
import img023Front from "./assets/outpost/cards/023-mary-walker-front.webp";
import img023Back from "./assets/outpost/cards/023-mary-walker-back.webp";
import img024Front from "./assets/outpost/cards/024-william-carney-front.webp";
import img024Back from "./assets/outpost/cards/024-william-carney-back.webp";
import img025Front from "./assets/outpost/cards/025-thomas-custer-front.webp";
import img025Back from "./assets/outpost/cards/025-thomas-custer-back.webp";
import img026Front from "./assets/outpost/cards/026-theodore-roosevelt-front.webp";
import img026Back from "./assets/outpost/cards/026-theodore-roosevelt-back.webp";
import img027Front from "./assets/outpost/cards/027-alvin-york-front.webp";
import img027Back from "./assets/outpost/cards/027-alvin-york-back.webp";
import img028Front from "./assets/outpost/cards/028-henry-johnson-front.webp";
import img028Back from "./assets/outpost/cards/028-henry-johnson-back.webp";
import img029Front from "./assets/outpost/cards/029-eddie-rickenbacker-front.webp";
import img029Back from "./assets/outpost/cards/029-eddie-rickenbacker-back.webp";
import img030Front from "./assets/outpost/cards/030-william-donovan-front.webp";
import img030Back from "./assets/outpost/cards/030-william-donovan-back.webp";
import img031Front from "./assets/outpost/cards/031-charles-lindbergh-front.webp";
import img031Back from "./assets/outpost/cards/031-charles-lindbergh-back.webp";
import img032Front from "./assets/outpost/cards/032-b17-front.webp";
import img032Back from "./assets/outpost/cards/032-b17-back.webp";
import img033Front from "./assets/outpost/cards/033-p51-front.webp";
import img033Back from "./assets/outpost/cards/033-p51-back.webp";
import img034Front from "./assets/outpost/cards/034-b52-front.webp";
import img034Back from "./assets/outpost/cards/034-b52-back.webp";
import img035Front from "./assets/outpost/cards/035-sr71-front.webp";
import img035Back from "./assets/outpost/cards/035-sr71-back.webp";
import img036Front from "./assets/outpost/cards/036-f14-front.webp";
import img036Back from "./assets/outpost/cards/036-f14-back.webp";
import img037Front from "./assets/outpost/cards/037-gettysburg-front.webp";
import img037Back from "./assets/outpost/cards/037-gettysburg-back.webp";
import img038Front from "./assets/outpost/cards/038-antietam-front.webp";
import img038Back from "./assets/outpost/cards/038-antietam-back.webp";
import img039Front from "./assets/outpost/cards/039-valley-forge-front.webp";
import img039Back from "./assets/outpost/cards/039-valley-forge-back.webp";
import img040Front from "./assets/outpost/cards/040-yorktown-front.webp";
import img040Back from "./assets/outpost/cards/040-yorktown-back.webp";
import img041Front from "./assets/outpost/cards/041-san-juan-hill-front.webp";
import img041Back from "./assets/outpost/cards/041-san-juan-hill-back.webp";
import img042Front from "./assets/outpost/cards/042-belleau-wood-front.webp";
import img042Back from "./assets/outpost/cards/042-belleau-wood-back.webp";
import img043Front from "./assets/outpost/cards/043-midway-front.webp";
import img043Back from "./assets/outpost/cards/043-midway-back.webp";
import img044Front from "./assets/outpost/cards/044-guadalcanal-front.webp";
import img044Back from "./assets/outpost/cards/044-guadalcanal-back.webp";
import img045Front from "./assets/outpost/cards/045-tarawa-front.webp";
import img045Back from "./assets/outpost/cards/045-tarawa-back.webp";
import img046Front from "./assets/outpost/cards/046-bastogne-front.webp";
import img046Back from "./assets/outpost/cards/046-bastogne-back.webp";
import img047Front from "./assets/outpost/cards/047-desmond-doss-front.webp";
import img047Back from "./assets/outpost/cards/047-desmond-doss-back.webp";
import img048Front from "./assets/outpost/cards/048-douglas-macarthur-front.webp";
import img048Back from "./assets/outpost/cards/048-douglas-macarthur-back.webp";
import img049Front from "./assets/outpost/cards/049-theodore-roosevelt-jr-front.webp";
import img049Back from "./assets/outpost/cards/049-theodore-roosevelt-jr-back.webp";
import img050Front from "./assets/outpost/cards/050-daniel-inouye-front.webp";
import img050Back from "./assets/outpost/cards/050-daniel-inouye-back.webp";
import img051Front from "./assets/outpost/cards/051-vernon-baker-front.webp";
import img051Back from "./assets/outpost/cards/051-vernon-baker-back.webp";
import img052Front from "./assets/outpost/cards/052-tony-stein-front.webp";
import img052Back from "./assets/outpost/cards/052-tony-stein-back.webp";
import img053Front from "./assets/outpost/cards/053-mitchell-paige-front.webp";
import img053Back from "./assets/outpost/cards/053-mitchell-paige-back.webp";
import img054Front from "./assets/outpost/cards/054-douglas-munro-front.webp";
import img054Back from "./assets/outpost/cards/054-douglas-munro-back.webp";
import img055Front from "./assets/outpost/cards/055-jack-lucas-front.webp";
import img055Back from "./assets/outpost/cards/055-jack-lucas-back.webp";
import img056Front from "./assets/outpost/cards/056-richard-bong-front.webp";
import img056Back from "./assets/outpost/cards/056-richard-bong-back.webp";
import img057Front from "./assets/outpost/cards/057-hector-cafferata-front.webp";
import img057Back from "./assets/outpost/cards/057-hector-cafferata-back.webp";
import img058Front from "./assets/outpost/cards/058-roy-benavidez-front.webp";
import img058Back from "./assets/outpost/cards/058-roy-benavidez-back.webp";
import img059Front from "./assets/outpost/cards/059-robert-howard-front.webp";
import img059Back from "./assets/outpost/cards/059-robert-howard-back.webp";
import img060Front from "./assets/outpost/cards/060-james-stockdale-front.webp";
import img060Back from "./assets/outpost/cards/060-james-stockdale-back.webp";
import img061Front from "./assets/outpost/cards/061-michael-murphy-front.webp";
import img061Back from "./assets/outpost/cards/061-michael-murphy-back.webp";
import img062Front from "./assets/outpost/cards/062-jason-dunham-front.webp";
import img062Back from "./assets/outpost/cards/062-jason-dunham-back.webp";
import img063Front from "./assets/outpost/cards/063-a10-front.webp";
import img063Back from "./assets/outpost/cards/063-a10-back.webp";
import img064Front from "./assets/outpost/cards/064-huey-front.webp";
import img064Back from "./assets/outpost/cards/064-huey-back.webp";
import img065Front from "./assets/outpost/cards/065-sherman-front.webp";
import img065Back from "./assets/outpost/cards/065-sherman-back.webp";
import img066Front from "./assets/outpost/cards/066-abrams-front.webp";
import img066Back from "./assets/outpost/cards/066-abrams-back.webp";
import img067Front from "./assets/outpost/cards/067-jeep-front.webp";
import img067Back from "./assets/outpost/cards/067-jeep-back.webp";
import img068Front from "./assets/outpost/cards/068-john-paul-jones-front.webp";
import img068Back from "./assets/outpost/cards/068-john-paul-jones-back.webp";
import img069Front from "./assets/outpost/cards/069-david-farragut-front.webp";
import img069Back from "./assets/outpost/cards/069-david-farragut-back.webp";
import img070Front from "./assets/outpost/cards/070-chester-nimitz-front.webp";
import img070Back from "./assets/outpost/cards/070-chester-nimitz-back.webp";
import img071Front from "./assets/outpost/cards/071-doris-miller-front.webp";
import img071Back from "./assets/outpost/cards/071-doris-miller-back.webp";
import img072Front from "./assets/outpost/cards/072-annapolis-front.webp";
import img072Back from "./assets/outpost/cards/072-annapolis-back.webp";
import img073Front from "./assets/outpost/cards/073-nas-pensacola-front.webp";
import img073Back from "./assets/outpost/cards/073-nas-pensacola-back.webp";
import img074Front from "./assets/outpost/cards/074-uss-constitution-front.webp";
import img074Back from "./assets/outpost/cards/074-uss-constitution-back.webp";
import img075Front from "./assets/outpost/cards/075-uss-enterprise-front.webp";
import img075Back from "./assets/outpost/cards/075-uss-enterprise-back.webp";
import img076Front from "./assets/outpost/cards/076-william-pitsenbarger-front.webp";
import img076Back from "./assets/outpost/cards/076-william-pitsenbarger-back.webp";
import img077Front from "./assets/outpost/cards/077-john-levitow-front.webp";
import img077Back from "./assets/outpost/cards/077-john-levitow-back.webp";
import img078Front from "./assets/outpost/cards/078-leo-thorsness-front.webp";
import img078Back from "./assets/outpost/cards/078-leo-thorsness-back.webp";
import img079Front from "./assets/outpost/cards/079-george-day-front.webp";
import img079Back from "./assets/outpost/cards/079-george-day-back.webp";
import img080Front from "./assets/outpost/cards/080-f4-phantom-front.webp";
import img080Back from "./assets/outpost/cards/080-f4-phantom-back.webp";
import img081Front from "./assets/outpost/cards/081-b2-spirit-front.webp";
import img081Back from "./assets/outpost/cards/081-b2-spirit-back.webp";
import img082Front from "./assets/outpost/cards/082-c130-hercules-front.webp";
import img082Back from "./assets/outpost/cards/082-c130-hercules-back.webp";
import img083Front from "./assets/outpost/cards/083-ac130-front.webp";
import img083Back from "./assets/outpost/cards/083-ac130-back.webp";
import img084Front from "./assets/outpost/cards/084-bernard-schriever-front.webp";
import img084Back from "./assets/outpost/cards/084-bernard-schriever-back.webp";
import img085Front from "./assets/outpost/cards/085-space-force-founding-front.webp";
import img085Back from "./assets/outpost/cards/085-space-force-founding-back.webp";
import img086Front from "./assets/outpost/cards/086-vandenberg-front.webp";
import img086Back from "./assets/outpost/cards/086-vandenberg-back.webp";
import img087Front from "./assets/outpost/cards/087-cape-canaveral-front.webp";
import img087Back from "./assets/outpost/cards/087-cape-canaveral-back.webp";
import img088Front from "./assets/outpost/cards/088-peterson-front.webp";
import img088Back from "./assets/outpost/cards/088-peterson-back.webp";
import img089Front from "./assets/outpost/cards/089-gps-constellation-front.webp";
import img089Back from "./assets/outpost/cards/089-gps-constellation-back.webp";
import img090Front from "./assets/outpost/cards/090-atlas-v-front.webp";
import img090Back from "./assets/outpost/cards/090-atlas-v-back.webp";
import img091Front from "./assets/outpost/cards/091-x37b-front.webp";
import img091Back from "./assets/outpost/cards/091-x37b-back.webp";
import img092Front from "./assets/outpost/cards/092-alexander-hamilton-front.webp";
import img092Back from "./assets/outpost/cards/092-alexander-hamilton-back.webp";
import img093Front from "./assets/outpost/cards/093-joshua-james-front.webp";
import img093Back from "./assets/outpost/cards/093-joshua-james-back.webp";
import img094Front from "./assets/outpost/cards/094-ida-lewis-front.webp";
import img094Back from "./assets/outpost/cards/094-ida-lewis-back.webp";
import img095Front from "./assets/outpost/cards/095-bernard-webber-front.webp";
import img095Back from "./assets/outpost/cards/095-bernard-webber-back.webp";
import img096Front from "./assets/outpost/cards/096-uscg-academy-front.webp";
import img096Back from "./assets/outpost/cards/096-uscg-academy-back.webp";
import img097Front from "./assets/outpost/cards/097-uscgc-eagle-front.webp";
import img097Back from "./assets/outpost/cards/097-uscgc-eagle-back.webp";
import img098Front from "./assets/outpost/cards/098-cg-36500-front.webp";
import img098Back from "./assets/outpost/cards/098-cg-36500-back.webp";
import img099Front from "./assets/outpost/cards/099-uscgc-polar-star-front.webp";
import img099Back from "./assets/outpost/cards/099-uscgc-polar-star-back.webp";
import img100Front from "./assets/outpost/cards/100-paul-smith-front.webp";
import img100Back from "./assets/outpost/cards/100-paul-smith-back.webp";
import img101Front from "./assets/outpost/cards/101-ross-mcginnis-front.webp";
import img101Back from "./assets/outpost/cards/101-ross-mcginnis-back.webp";
import img102Front from "./assets/outpost/cards/102-gary-gordon-front.webp";
import img102Back from "./assets/outpost/cards/102-gary-gordon-back.webp";
import img103Front from "./assets/outpost/cards/103-randall-shughart-front.webp";
import img103Back from "./assets/outpost/cards/103-randall-shughart-back.webp";
import img104Front from "./assets/outpost/cards/104-john-chapman-front.webp";
import img104Back from "./assets/outpost/cards/104-john-chapman-back.webp";
import img105Front from "./assets/outpost/cards/105-jared-monti-front.webp";
import img105Back from "./assets/outpost/cards/105-jared-monti-back.webp";
import img106Front from "./assets/outpost/cards/106-john-canley-front.webp";
import img106Back from "./assets/outpost/cards/106-john-canley-back.webp";
import img107Front from "./assets/outpost/cards/107-alwyn-cashe-front.webp";
import img107Back from "./assets/outpost/cards/107-alwyn-cashe-back.webp";
import img108Front from "./assets/outpost/cards/108-ralph-puckett-front.webp";
import img108Back from "./assets/outpost/cards/108-ralph-puckett-back.webp";
import img109Front from "./assets/outpost/cards/109-larry-taylor-front.webp";
import img109Back from "./assets/outpost/cards/109-larry-taylor-back.webp";
import img110Front from "./assets/outpost/cards/110-pappy-boyington-front.webp";
import img110Back from "./assets/outpost/cards/110-pappy-boyington-back.webp";
import img111Front from "./assets/outpost/cards/111-david-mccampbell-front.webp";
import img111Back from "./assets/outpost/cards/111-david-mccampbell-back.webp";
import img112Front from "./assets/outpost/cards/112-jimmy-doolittle-front.webp";
import img112Back from "./assets/outpost/cards/112-jimmy-doolittle-back.webp";
import img113Front from "./assets/outpost/cards/113-george-sakato-front.webp";
import img113Back from "./assets/outpost/cards/113-george-sakato-back.webp";
import img114Front from "./assets/outpost/cards/114-william-crawford-front.webp";
import img114Back from "./assets/outpost/cards/114-william-crawford-back.webp";
import img115Front from "./assets/outpost/cards/115-john-pinder-front.webp";
import img115Back from "./assets/outpost/cards/115-john-pinder-back.webp";
import img116Front from "./assets/outpost/cards/116-george-washington-front.webp";
import img116Back from "./assets/outpost/cards/116-george-washington-back.webp";
import img117Front from "./assets/outpost/cards/117-john-lejeune-front.webp";
import img117Back from "./assets/outpost/cards/117-john-lejeune-back.webp";
import img118Front from "./assets/outpost/cards/118-grace-hopper-front.webp";
import img118Back from "./assets/outpost/cards/118-grace-hopper-back.webp";
import img119Front from "./assets/outpost/cards/119-chuck-yeager-front.webp";
import img119Back from "./assets/outpost/cards/119-chuck-yeager-back.webp";
import img120Front from "./assets/outpost/cards/120-harriet-tubman-front.webp";
import img120Back from "./assets/outpost/cards/120-harriet-tubman-back.webp";
import img121Front from "./assets/outpost/cards/121-navajo-code-talkers-front.webp";
import img121Back from "./assets/outpost/cards/121-navajo-code-talkers-back.webp";
import img122Front from "./assets/outpost/cards/122-tuskegee-airmen-front.webp";
import img122Back from "./assets/outpost/cards/122-tuskegee-airmen-back.webp";
import img123Front from "./assets/outpost/cards/123-merrills-marauders-front.webp";
import img123Back from "./assets/outpost/cards/123-merrills-marauders-back.webp";
import img124Front from "./assets/outpost/cards/124-wasp-front.webp";
import img124Back from "./assets/outpost/cards/124-wasp-back.webp";
import img125Front from "./assets/outpost/cards/125-bull-halsey-front.webp";
import img125Back from "./assets/outpost/cards/125-bull-halsey-back.webp";
import img126Front from "./assets/outpost/cards/126-omar-bradley-front.webp";
import img126Back from "./assets/outpost/cards/126-omar-bradley-back.webp";
import img127Front from "./assets/outpost/cards/127-horace-carswell-front.webp";
import img127Back from "./assets/outpost/cards/127-horace-carswell-back.webp";
import img128Front from "./assets/outpost/cards/128-raymond-knight-front.webp";
import img128Back from "./assets/outpost/cards/128-raymond-knight-back.webp";
import img129Front from "./assets/outpost/cards/129-leon-vance-front.webp";
import img129Back from "./assets/outpost/cards/129-leon-vance-back.webp";
import img130Front from "./assets/outpost/cards/130-john-walmsley-front.webp";
import img130Back from "./assets/outpost/cards/130-john-walmsley-back.webp";
import img131Front from "./assets/outpost/cards/131-george-davis-af-front.webp";
import img131Back from "./assets/outpost/cards/131-george-davis-af-back.webp";
import img132Front from "./assets/outpost/cards/132-charles-loring-front.webp";
import img132Back from "./assets/outpost/cards/132-charles-loring-back.webp";
import img133Front from "./assets/outpost/cards/133-louis-sebille-front.webp";
import img133Back from "./assets/outpost/cards/133-louis-sebille-back.webp";
import img134Front from "./assets/outpost/cards/134-bernard-fisher-front.webp";
import img134Back from "./assets/outpost/cards/134-bernard-fisher-back.webp";
import img135Front from "./assets/outpost/cards/135-john-bulkeley-front.webp";
import img135Back from "./assets/outpost/cards/135-john-bulkeley-back.webp";
import img136Front from "./assets/outpost/cards/136-eugene-fluckey-front.webp";
import img136Back from "./assets/outpost/cards/136-eugene-fluckey-back.webp";
import img137Front from "./assets/outpost/cards/137-richard-okane-front.webp";
import img137Back from "./assets/outpost/cards/137-richard-okane-back.webp";
import img138Front from "./assets/outpost/cards/138-samuel-dealey-front.webp";
import img138Back from "./assets/outpost/cards/138-samuel-dealey-back.webp";
import img139Front from "./assets/outpost/cards/139-john-finn-front.webp";
import img139Back from "./assets/outpost/cards/139-john-finn-back.webp";
import img140Front from "./assets/outpost/cards/140-william-charette-front.webp";
import img140Back from "./assets/outpost/cards/140-william-charette-back.webp";
import img141Front from "./assets/outpost/cards/141-william-foster-front.webp";
import img141Back from "./assets/outpost/cards/141-william-foster-back.webp";
import img142Front from "./assets/outpost/cards/142-robert-mccard-front.webp";
import img142Back from "./assets/outpost/cards/142-robert-mccard-back.webp";
import img143Front from "./assets/outpost/cards/143-wilson-watson-front.webp";
import img143Back from "./assets/outpost/cards/143-wilson-watson-back.webp";
import img144Front from "./assets/outpost/cards/144-carlton-rouh-front.webp";
import img144Back from "./assets/outpost/cards/144-carlton-rouh-back.webp";
import img145Front from "./assets/outpost/cards/145-robert-reem-front.webp";
import img145Back from "./assets/outpost/cards/145-robert-reem-back.webp";
import img146Front from "./assets/outpost/cards/146-daniel-matthews-front.webp";
import img146Back from "./assets/outpost/cards/146-daniel-matthews-back.webp";
import img147Front from "./assets/outpost/cards/147-robert-burke-front.webp";
import img147Back from "./assets/outpost/cards/147-robert-burke-back.webp";
import img148Front from "./assets/outpost/cards/148-william-morgan-front.webp";
import img148Back from "./assets/outpost/cards/148-william-morgan-back.webp";
import img149Front from "./assets/outpost/cards/149-edward-dahlgren-front.webp";
import img149Back from "./assets/outpost/cards/149-edward-dahlgren-back.webp";
import img150Front from "./assets/outpost/cards/150-william-soderman-front.webp";
import img150Back from "./assets/outpost/cards/150-william-soderman-back.webp";
import img151Front from "./assets/outpost/cards/151-francis-wai-front.webp";
import img151Back from "./assets/outpost/cards/151-francis-wai-back.webp";
import img152Front from "./assets/outpost/cards/152-jose-lopez-front.webp";
import img152Back from "./assets/outpost/cards/152-jose-lopez-back.webp";
import img153Front from "./assets/outpost/cards/153-nicholas-oresko-front.webp";
import img153Back from "./assets/outpost/cards/153-nicholas-oresko-back.webp";
import img154Front from "./assets/outpost/cards/154-james-burt-front.webp";
import img154Back from "./assets/outpost/cards/154-james-burt-back.webp";
import img155Front from "./assets/outpost/cards/155-arthur-beyer-front.webp";
import img155Back from "./assets/outpost/cards/155-arthur-beyer-back.webp";
import img156Front from "./assets/outpost/cards/156-francis-currey-front.webp";
import img156Back from "./assets/outpost/cards/156-francis-currey-back.webp";
import img157Front from "./assets/outpost/cards/157-emil-kapaun-front.webp";
import img157Back from "./assets/outpost/cards/157-emil-kapaun-back.webp";
import img158Front from "./assets/outpost/cards/158-hiroshi-miyamura-front.webp";
import img158Back from "./assets/outpost/cards/158-hiroshi-miyamura-back.webp";
import img159Front from "./assets/outpost/cards/159-ernest-west-front.webp";
import img159Back from "./assets/outpost/cards/159-ernest-west-back.webp";
import img160Front from "./assets/outpost/cards/160-ralph-pomeroy-front.webp";
import img160Back from "./assets/outpost/cards/160-ralph-pomeroy-back.webp";
import img161Front from "./assets/outpost/cards/161-edward-schowalter-front.webp";
import img161Back from "./assets/outpost/cards/161-edward-schowalter-back.webp";
import img162Front from "./assets/outpost/cards/162-donald-evans-front.webp";
import img162Back from "./assets/outpost/cards/162-donald-evans-back.webp";
import img163Front from "./assets/outpost/cards/163-gary-beikirch-front.webp";
import img163Back from "./assets/outpost/cards/163-gary-beikirch-back.webp";
import img164Front from "./assets/outpost/cards/164-michael-novosel-front.webp";
import img164Back from "./assets/outpost/cards/164-michael-novosel-back.webp";
import img165Front from "./assets/outpost/cards/165-charles-hagemeister-front.webp";
import img165Back from "./assets/outpost/cards/165-charles-hagemeister-back.webp";
import img166Front from "./assets/outpost/cards/166-don-jenkins-front.webp";
import img166Back from "./assets/outpost/cards/166-don-jenkins-back.webp";
import img167Front from "./assets/outpost/cards/167-olivia-hooker-front.webp";
import img167Back from "./assets/outpost/cards/167-olivia-hooker-back.webp";
import img168Front from "./assets/outpost/cards/168-frank-erickson-front.webp";
import img168Back from "./assets/outpost/cards/168-frank-erickson-back.webp";
import img169Front from "./assets/outpost/cards/169-inchon-front.webp";
import img169Back from "./assets/outpost/cards/169-inchon-back.webp";
import img170Front from "./assets/outpost/cards/170-chosin-reservoir-front.webp";
import img170Back from "./assets/outpost/cards/170-chosin-reservoir-back.webp";
import img171Front from "./assets/outpost/cards/171-khe-sanh-front.webp";
import img171Back from "./assets/outpost/cards/171-khe-sanh-back.webp";
import img172Front from "./assets/outpost/cards/172-hue-city-front.webp";
import img172Back from "./assets/outpost/cards/172-hue-city-back.webp";
import img173Front from "./assets/outpost/cards/173-fallujah-front.webp";
import img173Back from "./assets/outpost/cards/173-fallujah-back.webp";
import img174Front from "./assets/outpost/cards/174-okinawa-front.webp";
import img174Back from "./assets/outpost/cards/174-okinawa-back.webp";
import img175Front from "./assets/outpost/cards/175-mcrd-san-diego-front.webp";
import img175Back from "./assets/outpost/cards/175-mcrd-san-diego-back.webp";
import img176Front from "./assets/outpost/cards/176-quantico-front.webp";
import img176Back from "./assets/outpost/cards/176-quantico-back.webp";
import img177Front from "./assets/outpost/cards/177-fort-bragg-front.webp";
import img177Back from "./assets/outpost/cards/177-fort-bragg-back.webp";
import img178Front from "./assets/outpost/cards/178-fort-benning-front.webp";
import img178Back from "./assets/outpost/cards/178-fort-benning-back.webp";
import img179Front from "./assets/outpost/cards/179-west-point-front.webp";
import img179Back from "./assets/outpost/cards/179-west-point-back.webp";
import img180Front from "./assets/outpost/cards/180-arlington-front.webp";
import img180Back from "./assets/outpost/cards/180-arlington-back.webp";
import img181Front from "./assets/outpost/cards/181-schriever-sfb-front.webp";
import img181Back from "./assets/outpost/cards/181-schriever-sfb-back.webp";
import img182Front from "./assets/outpost/cards/182-buckley-sfb-front.webp";
import img182Back from "./assets/outpost/cards/182-buckley-sfb-back.webp";
import img183Front from "./assets/outpost/cards/183-uss-missouri-front.webp";
import img183Back from "./assets/outpost/cards/183-uss-missouri-back.webp";
import img184Front from "./assets/outpost/cards/184-m2-browning-front.webp";
import img184Back from "./assets/outpost/cards/184-m2-browning-back.webp";
import img185Front from "./assets/outpost/cards/185-thompson-front.webp";
import img185Back from "./assets/outpost/cards/185-thompson-back.webp";
import img186Front from "./assets/outpost/cards/186-kabar-front.webp";
import img186Back from "./assets/outpost/cards/186-kabar-back.webp";
import img187Front from "./assets/outpost/cards/187-b29-front.webp";
import img187Back from "./assets/outpost/cards/187-b29-back.webp";
import img188Front from "./assets/outpost/cards/188-himars-front.webp";
import img188Back from "./assets/outpost/cards/188-himars-back.webp";
import img189Front from "./assets/outpost/cards/189-v22-osprey-front.webp";
import img189Back from "./assets/outpost/cards/189-v22-osprey-back.webp";
import img190Front from "./assets/outpost/cards/190-f35b-front.webp";
import img190Back from "./assets/outpost/cards/190-f35b-back.webp";
import img191Front from "./assets/outpost/cards/191-f4u-corsair-front.webp";
import img191Back from "./assets/outpost/cards/191-f4u-corsair-back.webp";
import img192Front from "./assets/outpost/cards/192-ah64-apache-front.webp";
import img192Back from "./assets/outpost/cards/192-ah64-apache-back.webp";
import img193Front from "./assets/outpost/cards/193-lcvp-front.webp";
import img193Back from "./assets/outpost/cards/193-lcvp-back.webp";
import img194Front from "./assets/outpost/cards/194-m16-front.webp";
import img194Back from "./assets/outpost/cards/194-m16-back.webp";
import img195Front from "./assets/outpost/cards/195-m1911-front.webp";
import img195Back from "./assets/outpost/cards/195-m1911-back.webp";
import img196Front from "./assets/outpost/cards/196-m777-front.webp";
import img196Back from "./assets/outpost/cards/196-m777-back.webp";
import img197Front from "./assets/outpost/cards/197-delta-iv-front.webp";
import img197Back from "./assets/outpost/cards/197-delta-iv-back.webp";
import img198Front from "./assets/outpost/cards/198-uscgc-storis-front.webp";
import img198Back from "./assets/outpost/cards/198-uscgc-storis-back.webp";
import img199Front from "./assets/outpost/cards/199-uscgc-escanaba-front.webp";
import img199Back from "./assets/outpost/cards/199-uscgc-escanaba-back.webp";

/** The Outpost product id of the blind pack (outpost.ts /
 * server outpostLogic MYSTERY_PACK_PRODUCT_ID). */
export const LEGENDS_PACK_PRODUCT_ID = "mystery-card-pack";

/** Cards per pack — mirrors server LEGENDS_PACK_SIZE. */
export const LEGENDS_PACK_SIZE = 5;

export type LegendsTier = "legendary" | "epic" | "rare" | "uncommon" | "common";

export interface LegendsTierInfo {
  tier: LegendsTier;
  /** Display name, e.g. "Legendary". */
  label: string;
  /** The tier's color (the card frames carry the same colors). */
  color: string;
  /** Pull odds per card slot, in percent — display mirror of the
   * server's LEGENDS_TIER_ODDS; the server's copy governs the draw. */
  oddsPercent: number;
}

/** The rarity ladder, rarest first. Colors match the card frames:
 * Legendary gold, Epic purple, Rare red, Uncommon blue, Common green. */
export const LEGENDS_TIERS: LegendsTierInfo[] = [
  { tier: "legendary", label: "Legendary", color: "#b8860b", oddsPercent: 3 },
  { tier: "epic", label: "Epic", color: "#9333ea", oddsPercent: 9 },
  { tier: "rare", label: "Rare", color: "#dc2626", oddsPercent: 18 },
  { tier: "uncommon", label: "Uncommon", color: "#2563eb", oddsPercent: 30 },
  { tier: "common", label: "Common", color: "#16a34a", oddsPercent: 40 },
];

export const LEGENDS_TIER_BY_ID = new Map(LEGENDS_TIERS.map((t) => [t.tier, t]));

export interface LegendsCardRef {
  id: string;
  /** Checklist number as printed on the card ("#001"); "" for the
   * secret card, which is not on the checklist. */
  number: string;
  name: string;
  /** The banner across the top of the card front. */
  banner: string;
  tier: LegendsTier;
  secret?: boolean;
}

export interface LegendsCard extends LegendsCardRef {
  front: string;
  back: string;
}

/** The numbered cards, in checklist order — the visible set for
 * the product-page gallery. (#011–#017 are the Squad subset and are
 * not part of this registry.) */
export const LEGENDS_CARDS: LegendsCard[] = [
  { id: "001-reckless", number: "#001", name: "Reckless", banner: "MARINE CORPS LEGENDS", tier: "legendary", front: img001Front, back: img001Back },
  { id: "002-puller", number: "#002", name: "Chesty Puller", banner: "MARINE CORPS LEGENDS", tier: "legendary", front: img002Front, back: img002Back },
  { id: "003-basilone", number: "#003", name: "John Basilone", banner: "MARINE CORPS LEGENDS", tier: "rare", front: img003Front, back: img003Back },
  { id: "004-daly", number: "#004", name: "Dan Daly", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img004Front, back: img004Back },
  { id: "005-butler", number: "#005", name: "Smedley Butler", banner: "MARINE CORPS LEGENDS", tier: "common", front: img005Front, back: img005Back },
  { id: "006-murphy", number: "#006", name: "Audie Murphy", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img006Front, back: img006Back },
  { id: "007-patton", number: "#007", name: "George S. Patton", banner: "U.S. ARMY LEGENDS", tier: "legendary", front: img007Front, back: img007Back },
  { id: "008-iwo-jima", number: "#008", name: "Iwo Jima", banner: "MARINE CORPS LEGENDS", tier: "rare", front: img008Front, back: img008Back },
  { id: "009-m1-garand", number: "#009", name: "M1 Garand", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img009Front, back: img009Back },
  { id: "010-normandy", number: "#010", name: "Normandy", banner: "U.S. ARMED FORCES LEGENDS", tier: "common", front: img010Front, back: img010Back },
  { id: "018-pearl-harbor", number: "#018", name: "Pearl Harbor", banner: "U.S. NAVY LEGENDS", tier: "epic", front: img018Front, back: img018Back },
  { id: "019-parris-island", number: "#019", name: "Parris Island", banner: "MARINE CORPS LEGENDS", tier: "common", front: img019Front, back: img019Back },
  { id: "020-camp-pendleton", number: "#020", name: "Camp Pendleton", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img020Front, back: img020Back },
  { id: "021-twentynine-palms", number: "#021", name: "Twentynine Palms", banner: "MARINE CORPS LEGENDS", tier: "common", front: img021Front, back: img021Back },
  { id: "022-camp-lejeune", number: "#022", name: "Camp Lejeune", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img022Front, back: img022Back },
  { id: "023-mary-walker", number: "#023", name: "Mary Edwards Walker", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img023Front, back: img023Back },
  { id: "024-william-carney", number: "#024", name: "William H. Carney", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img024Front, back: img024Back },
  { id: "025-thomas-custer", number: "#025", name: "Thomas Custer", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img025Front, back: img025Back },
  { id: "026-theodore-roosevelt", number: "#026", name: "Theodore Roosevelt", banner: "U.S. ARMY LEGENDS", tier: "legendary", front: img026Front, back: img026Back },
  { id: "027-alvin-york", number: "#027", name: "Alvin C. York", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img027Front, back: img027Back },
  { id: "028-henry-johnson", number: "#028", name: "Henry Johnson", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img028Front, back: img028Back },
  { id: "029-eddie-rickenbacker", number: "#029", name: "Eddie Rickenbacker", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img029Front, back: img029Back },
  { id: "030-william-donovan", number: "#030", name: "William J. Donovan", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img030Front, back: img030Back },
  { id: "031-charles-lindbergh", number: "#031", name: "Charles A. Lindbergh", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img031Front, back: img031Back },
  { id: "032-b17", number: "#032", name: "B-17 Flying Fortress", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img032Front, back: img032Back },
  { id: "033-p51", number: "#033", name: "P-51 Mustang", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img033Front, back: img033Back },
  { id: "034-b52", number: "#034", name: "B-52 Stratofortress", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img034Front, back: img034Back },
  { id: "035-sr71", number: "#035", name: "SR-71 Blackbird", banner: "U.S. AIR FORCE LEGENDS", tier: "epic", front: img035Front, back: img035Back },
  { id: "036-f14", number: "#036", name: "F-14 Tomcat", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img036Front, back: img036Back },
  { id: "037-gettysburg", number: "#037", name: "Gettysburg", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img037Front, back: img037Back },
  { id: "038-antietam", number: "#038", name: "Antietam", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img038Front, back: img038Back },
  { id: "039-valley-forge", number: "#039", name: "Valley Forge", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img039Front, back: img039Back },
  { id: "040-yorktown", number: "#040", name: "Yorktown", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img040Front, back: img040Back },
  { id: "041-san-juan-hill", number: "#041", name: "San Juan Hill", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img041Front, back: img041Back },
  { id: "042-belleau-wood", number: "#042", name: "Belleau Wood", banner: "MARINE CORPS LEGENDS", tier: "rare", front: img042Front, back: img042Back },
  { id: "043-midway", number: "#043", name: "Midway", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img043Front, back: img043Back },
  { id: "044-guadalcanal", number: "#044", name: "Guadalcanal", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img044Front, back: img044Back },
  { id: "045-tarawa", number: "#045", name: "Tarawa", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img045Front, back: img045Back },
  { id: "046-bastogne", number: "#046", name: "Bastogne", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img046Front, back: img046Back },
  { id: "047-desmond-doss", number: "#047", name: "Desmond Doss", banner: "U.S. ARMY LEGENDS", tier: "legendary", front: img047Front, back: img047Back },
  { id: "048-douglas-macarthur", number: "#048", name: "Douglas MacArthur", banner: "U.S. ARMY LEGENDS", tier: "legendary", front: img048Front, back: img048Back },
  { id: "049-theodore-roosevelt-jr", number: "#049", name: "Theodore Roosevelt Jr.", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img049Front, back: img049Back },
  { id: "050-daniel-inouye", number: "#050", name: "Daniel K. Inouye", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img050Front, back: img050Back },
  { id: "051-vernon-baker", number: "#051", name: "Vernon J. Baker", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img051Front, back: img051Back },
  { id: "052-tony-stein", number: "#052", name: "Tony Stein", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img052Front, back: img052Back },
  { id: "053-mitchell-paige", number: "#053", name: "Mitchell Paige", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img053Front, back: img053Back },
  { id: "054-douglas-munro", number: "#054", name: "Douglas A. Munro", banner: "U.S. COAST GUARD LEGENDS", tier: "epic", front: img054Front, back: img054Back },
  { id: "055-jack-lucas", number: "#055", name: "Jack Lucas", banner: "MARINE CORPS LEGENDS", tier: "rare", front: img055Front, back: img055Back },
  { id: "056-richard-bong", number: "#056", name: "Richard I. Bong", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img056Front, back: img056Back },
  { id: "057-hector-cafferata", number: "#057", name: "Hector A. Cafferata Jr.", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img057Front, back: img057Back },
  { id: "058-roy-benavidez", number: "#058", name: "Roy P. Benavidez", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img058Front, back: img058Back },
  { id: "059-robert-howard", number: "#059", name: "Robert L. Howard", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img059Front, back: img059Back },
  { id: "060-james-stockdale", number: "#060", name: "James B. Stockdale", banner: "U.S. NAVY LEGENDS", tier: "uncommon", front: img060Front, back: img060Back },
  { id: "061-michael-murphy", number: "#061", name: "Michael P. Murphy", banner: "U.S. NAVY LEGENDS", tier: "epic", front: img061Front, back: img061Back },
  { id: "062-jason-dunham", number: "#062", name: "Jason L. Dunham", banner: "MARINE CORPS LEGENDS", tier: "epic", front: img062Front, back: img062Back },
  { id: "063-a10", number: "#063", name: "A-10 Thunderbolt II", banner: "U.S. AIR FORCE LEGENDS", tier: "uncommon", front: img063Front, back: img063Back },
  { id: "064-huey", number: "#064", name: "UH-1 Huey", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img064Front, back: img064Back },
  { id: "065-sherman", number: "#065", name: "M4 Sherman", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img065Front, back: img065Back },
  { id: "066-abrams", number: "#066", name: "M1 Abrams", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img066Front, back: img066Back },
  { id: "067-jeep", number: "#067", name: "Willys MB Jeep", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img067Front, back: img067Back },
  { id: "068-john-paul-jones", number: "#068", name: "John Paul Jones", banner: "U.S. NAVY LEGENDS", tier: "legendary", front: img068Front, back: img068Back },
  { id: "069-david-farragut", number: "#069", name: "David G. Farragut", banner: "U.S. NAVY LEGENDS", tier: "epic", front: img069Front, back: img069Back },
  { id: "070-chester-nimitz", number: "#070", name: "Chester W. Nimitz", banner: "U.S. NAVY LEGENDS", tier: "legendary", front: img070Front, back: img070Back },
  { id: "071-doris-miller", number: "#071", name: "Doris Miller", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img071Front, back: img071Back },
  { id: "072-annapolis", number: "#072", name: "U.S. Naval Academy", banner: "U.S. NAVY LEGENDS", tier: "uncommon", front: img072Front, back: img072Back },
  { id: "073-nas-pensacola", number: "#073", name: "NAS Pensacola", banner: "U.S. NAVY LEGENDS", tier: "common", front: img073Front, back: img073Back },
  { id: "074-uss-constitution", number: "#074", name: "USS Constitution", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img074Front, back: img074Back },
  { id: "075-uss-enterprise", number: "#075", name: "USS Enterprise (CV-6)", banner: "U.S. NAVY LEGENDS", tier: "epic", front: img075Front, back: img075Back },
  { id: "076-william-pitsenbarger", number: "#076", name: "William H. Pitsenbarger", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img076Front, back: img076Back },
  { id: "077-john-levitow", number: "#077", name: "John L. Levitow", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img077Front, back: img077Back },
  { id: "078-leo-thorsness", number: "#078", name: "Leo K. Thorsness", banner: "U.S. AIR FORCE LEGENDS", tier: "epic", front: img078Front, back: img078Back },
  { id: "079-george-day", number: "#079", name: "George E. Day", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img079Front, back: img079Back },
  { id: "080-f4-phantom", number: "#080", name: "F-4 Phantom II", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img080Front, back: img080Back },
  { id: "081-b2-spirit", number: "#081", name: "B-2 Spirit", banner: "U.S. AIR FORCE LEGENDS", tier: "epic", front: img081Front, back: img081Back },
  { id: "082-c130-hercules", number: "#082", name: "C-130 Hercules", banner: "U.S. AIR FORCE LEGENDS", tier: "uncommon", front: img082Front, back: img082Back },
  { id: "083-ac130", number: "#083", name: "AC-130 Gunship", banner: "U.S. AIR FORCE LEGENDS", tier: "uncommon", front: img083Front, back: img083Back },
  { id: "084-bernard-schriever", number: "#084", name: "Bernard A. Schriever", banner: "U.S. SPACE FORCE LEGENDS", tier: "rare", front: img084Front, back: img084Back },
  { id: "085-space-force-founding", number: "#085", name: "Founding of the Space Force", banner: "U.S. SPACE FORCE LEGENDS", tier: "uncommon", front: img085Front, back: img085Back },
  { id: "086-vandenberg", number: "#086", name: "Vandenberg Space Force Base", banner: "U.S. SPACE FORCE LEGENDS", tier: "uncommon", front: img086Front, back: img086Back },
  { id: "087-cape-canaveral", number: "#087", name: "Cape Canaveral", banner: "U.S. SPACE FORCE LEGENDS", tier: "rare", front: img087Front, back: img087Back },
  { id: "088-peterson", number: "#088", name: "Peterson Space Force Base", banner: "U.S. SPACE FORCE LEGENDS", tier: "common", front: img088Front, back: img088Back },
  { id: "089-gps-constellation", number: "#089", name: "GPS Constellation", banner: "U.S. SPACE FORCE LEGENDS", tier: "uncommon", front: img089Front, back: img089Back },
  { id: "090-atlas-v", number: "#090", name: "Atlas V", banner: "U.S. SPACE FORCE LEGENDS", tier: "common", front: img090Front, back: img090Back },
  { id: "091-x37b", number: "#091", name: "X-37B", banner: "U.S. SPACE FORCE LEGENDS", tier: "uncommon", front: img091Front, back: img091Back },
  { id: "092-alexander-hamilton", number: "#092", name: "Alexander Hamilton", banner: "U.S. COAST GUARD LEGENDS", tier: "epic", front: img092Front, back: img092Back },
  { id: "093-joshua-james", number: "#093", name: "Joshua James", banner: "U.S. COAST GUARD LEGENDS", tier: "rare", front: img093Front, back: img093Back },
  { id: "094-ida-lewis", number: "#094", name: "Ida Lewis", banner: "U.S. COAST GUARD LEGENDS", tier: "uncommon", front: img094Front, back: img094Back },
  { id: "095-bernard-webber", number: "#095", name: "Bernard C. Webber", banner: "U.S. COAST GUARD LEGENDS", tier: "rare", front: img095Front, back: img095Back },
  { id: "096-uscg-academy", number: "#096", name: "U.S. Coast Guard Academy", banner: "U.S. COAST GUARD LEGENDS", tier: "common", front: img096Front, back: img096Back },
  { id: "097-uscgc-eagle", number: "#097", name: "USCGC Eagle", banner: "U.S. COAST GUARD LEGENDS", tier: "uncommon", front: img097Front, back: img097Back },
  { id: "098-cg-36500", number: "#098", name: "CG 36500", banner: "U.S. COAST GUARD LEGENDS", tier: "rare", front: img098Front, back: img098Back },
  { id: "099-uscgc-polar-star", number: "#099", name: "USCGC Polar Star", banner: "U.S. COAST GUARD LEGENDS", tier: "common", front: img099Front, back: img099Back },
  { id: "100-paul-smith", number: "#100", name: "Paul R. Smith", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img100Front, back: img100Back },
  { id: "101-ross-mcginnis", number: "#101", name: "Ross A. McGinnis", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img101Front, back: img101Back },
  { id: "102-gary-gordon", number: "#102", name: "Gary I. Gordon", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img102Front, back: img102Back },
  { id: "103-randall-shughart", number: "#103", name: "Randall D. Shughart", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img103Front, back: img103Back },
  { id: "104-john-chapman", number: "#104", name: "John A. Chapman", banner: "U.S. AIR FORCE LEGENDS", tier: "epic", front: img104Front, back: img104Back },
  { id: "105-jared-monti", number: "#105", name: "Jared C. Monti", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img105Front, back: img105Back },
  { id: "106-john-canley", number: "#106", name: "John L. Canley", banner: "MARINE CORPS LEGENDS", tier: "rare", front: img106Front, back: img106Back },
  { id: "107-alwyn-cashe", number: "#107", name: "Alwyn C. Cashe", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img107Front, back: img107Back },
  { id: "108-ralph-puckett", number: "#108", name: "Ralph H. Puckett Jr.", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img108Front, back: img108Back },
  { id: "109-larry-taylor", number: "#109", name: "Larry L. Taylor", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img109Front, back: img109Back },
  { id: "110-pappy-boyington", number: "#110", name: "Gregory \"Pappy\" Boyington", banner: "MARINE CORPS LEGENDS", tier: "epic", front: img110Front, back: img110Back },
  { id: "111-david-mccampbell", number: "#111", name: "David McCampbell", banner: "U.S. NAVY LEGENDS", tier: "epic", front: img111Front, back: img111Back },
  { id: "112-jimmy-doolittle", number: "#112", name: "Jimmy Doolittle", banner: "U.S. ARMY LEGENDS", tier: "legendary", front: img112Front, back: img112Back },
  { id: "113-george-sakato", number: "#113", name: "George T. Sakato", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img113Front, back: img113Back },
  { id: "114-william-crawford", number: "#114", name: "William J. Crawford", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img114Front, back: img114Back },
  { id: "115-john-pinder", number: "#115", name: "John J. Pinder Jr.", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img115Front, back: img115Back },
  { id: "116-george-washington", number: "#116", name: "George Washington", banner: "U.S. ARMY LEGENDS", tier: "legendary", front: img116Front, back: img116Back },
  { id: "117-john-lejeune", number: "#117", name: "John A. Lejeune", banner: "MARINE CORPS LEGENDS", tier: "epic", front: img117Front, back: img117Back },
  { id: "118-grace-hopper", number: "#118", name: "Grace M. Hopper", banner: "U.S. NAVY LEGENDS", tier: "epic", front: img118Front, back: img118Back },
  { id: "119-chuck-yeager", number: "#119", name: "Chuck Yeager", banner: "U.S. AIR FORCE LEGENDS", tier: "epic", front: img119Front, back: img119Back },
  { id: "120-harriet-tubman", number: "#120", name: "Harriet Tubman", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img120Front, back: img120Back },
  { id: "121-navajo-code-talkers", number: "#121", name: "Navajo Code Talkers", banner: "MARINE CORPS LEGENDS", tier: "epic", front: img121Front, back: img121Back },
  { id: "122-tuskegee-airmen", number: "#122", name: "Tuskegee Airmen", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img122Front, back: img122Back },
  { id: "123-merrills-marauders", number: "#123", name: "Merrill's Marauders", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img123Front, back: img123Back },
  { id: "124-wasp", number: "#124", name: "Women Airforce Service Pilots", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img124Front, back: img124Back },
  { id: "125-bull-halsey", number: "#125", name: "William F. \"Bull\" Halsey", banner: "U.S. NAVY LEGENDS", tier: "epic", front: img125Front, back: img125Back },
  { id: "126-omar-bradley", number: "#126", name: "Omar N. Bradley", banner: "U.S. ARMY LEGENDS", tier: "epic", front: img126Front, back: img126Back },
  { id: "127-horace-carswell", number: "#127", name: "Horace S. Carswell Jr.", banner: "U.S. AIR FORCE LEGENDS", tier: "uncommon", front: img127Front, back: img127Back },
  { id: "128-raymond-knight", number: "#128", name: "Raymond L. Knight", banner: "U.S. AIR FORCE LEGENDS", tier: "uncommon", front: img128Front, back: img128Back },
  { id: "129-leon-vance", number: "#129", name: "Leon R. Vance", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img129Front, back: img129Back },
  { id: "130-john-walmsley", number: "#130", name: "John S. Walmsley Jr.", banner: "U.S. AIR FORCE LEGENDS", tier: "uncommon", front: img130Front, back: img130Back },
  { id: "131-george-davis-af", number: "#131", name: "George A. Davis Jr.", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img131Front, back: img131Back },
  { id: "132-charles-loring", number: "#132", name: "Charles J. Loring Jr.", banner: "U.S. AIR FORCE LEGENDS", tier: "uncommon", front: img132Front, back: img132Back },
  { id: "133-louis-sebille", number: "#133", name: "Louis J. Sebille", banner: "U.S. AIR FORCE LEGENDS", tier: "uncommon", front: img133Front, back: img133Back },
  { id: "134-bernard-fisher", number: "#134", name: "Bernard F. Fisher", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img134Front, back: img134Back },
  { id: "135-john-bulkeley", number: "#135", name: "John D. Bulkeley", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img135Front, back: img135Back },
  { id: "136-eugene-fluckey", number: "#136", name: "Eugene B. Fluckey", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img136Front, back: img136Back },
  { id: "137-richard-okane", number: "#137", name: "Richard H. O'Kane", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img137Front, back: img137Back },
  { id: "138-samuel-dealey", number: "#138", name: "Samuel D. Dealey", banner: "U.S. NAVY LEGENDS", tier: "uncommon", front: img138Front, back: img138Back },
  { id: "139-john-finn", number: "#139", name: "John W. Finn", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img139Front, back: img139Back },
  { id: "140-william-charette", number: "#140", name: "William R. Charette", banner: "U.S. NAVY LEGENDS", tier: "uncommon", front: img140Front, back: img140Back },
  { id: "141-william-foster", number: "#141", name: "William A. Foster", banner: "MARINE CORPS LEGENDS", tier: "common", front: img141Front, back: img141Back },
  { id: "142-robert-mccard", number: "#142", name: "Robert H. McCard", banner: "MARINE CORPS LEGENDS", tier: "common", front: img142Front, back: img142Back },
  { id: "143-wilson-watson", number: "#143", name: "Wilson D. Watson", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img143Front, back: img143Back },
  { id: "144-carlton-rouh", number: "#144", name: "Carlton R. Rouh", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img144Front, back: img144Back },
  { id: "145-robert-reem", number: "#145", name: "Robert D. Reem", banner: "MARINE CORPS LEGENDS", tier: "common", front: img145Front, back: img145Back },
  { id: "146-daniel-matthews", number: "#146", name: "Daniel P. Matthews", banner: "MARINE CORPS LEGENDS", tier: "common", front: img146Front, back: img146Back },
  { id: "147-robert-burke", number: "#147", name: "Robert C. Burke", banner: "MARINE CORPS LEGENDS", tier: "common", front: img147Front, back: img147Back },
  { id: "148-william-morgan", number: "#148", name: "William D. Morgan", banner: "MARINE CORPS LEGENDS", tier: "common", front: img148Front, back: img148Back },
  { id: "149-edward-dahlgren", number: "#149", name: "Edward C. Dahlgren", banner: "U.S. ARMY LEGENDS", tier: "common", front: img149Front, back: img149Back },
  { id: "150-william-soderman", number: "#150", name: "William A. Soderman", banner: "U.S. ARMY LEGENDS", tier: "common", front: img150Front, back: img150Back },
  { id: "151-francis-wai", number: "#151", name: "Francis B. Wai", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img151Front, back: img151Back },
  { id: "152-jose-lopez", number: "#152", name: "Jose M. Lopez", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img152Front, back: img152Back },
  { id: "153-nicholas-oresko", number: "#153", name: "Nicholas Oresko", banner: "U.S. ARMY LEGENDS", tier: "common", front: img153Front, back: img153Back },
  { id: "154-james-burt", number: "#154", name: "James M. Burt", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img154Front, back: img154Back },
  { id: "155-arthur-beyer", number: "#155", name: "Arthur O. Beyer", banner: "U.S. ARMY LEGENDS", tier: "common", front: img155Front, back: img155Back },
  { id: "156-francis-currey", number: "#156", name: "Francis S. Currey", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img156Front, back: img156Back },
  { id: "157-emil-kapaun", number: "#157", name: "Emil J. Kapaun", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img157Front, back: img157Back },
  { id: "158-hiroshi-miyamura", number: "#158", name: "Hiroshi H. Miyamura", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img158Front, back: img158Back },
  { id: "159-ernest-west", number: "#159", name: "Ernest E. West", banner: "U.S. ARMY LEGENDS", tier: "common", front: img159Front, back: img159Back },
  { id: "160-ralph-pomeroy", number: "#160", name: "Ralph E. Pomeroy", banner: "U.S. ARMY LEGENDS", tier: "common", front: img160Front, back: img160Back },
  { id: "161-edward-schowalter", number: "#161", name: "Edward R. Schowalter Jr.", banner: "U.S. ARMY LEGENDS", tier: "common", front: img161Front, back: img161Back },
  { id: "162-donald-evans", number: "#162", name: "Donald W. Evans Jr.", banner: "U.S. ARMY LEGENDS", tier: "common", front: img162Front, back: img162Back },
  { id: "163-gary-beikirch", number: "#163", name: "Gary B. Beikirch", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img163Front, back: img163Back },
  { id: "164-michael-novosel", number: "#164", name: "Michael J. Novosel", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img164Front, back: img164Back },
  { id: "165-charles-hagemeister", number: "#165", name: "Charles C. Hagemeister", banner: "U.S. ARMY LEGENDS", tier: "common", front: img165Front, back: img165Back },
  { id: "166-don-jenkins", number: "#166", name: "Don J. Jenkins", banner: "U.S. ARMY LEGENDS", tier: "common", front: img166Front, back: img166Back },
  { id: "167-olivia-hooker", number: "#167", name: "Olivia J. Hooker", banner: "U.S. COAST GUARD LEGENDS", tier: "uncommon", front: img167Front, back: img167Back },
  { id: "168-frank-erickson", number: "#168", name: "Frank A. Erickson", banner: "U.S. COAST GUARD LEGENDS", tier: "uncommon", front: img168Front, back: img168Back },
  { id: "169-inchon", number: "#169", name: "Inchon", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img169Front, back: img169Back },
  { id: "170-chosin-reservoir", number: "#170", name: "Chosin Reservoir", banner: "MARINE CORPS LEGENDS", tier: "rare", front: img170Front, back: img170Back },
  { id: "171-khe-sanh", number: "#171", name: "Khe Sanh", banner: "MARINE CORPS LEGENDS", tier: "rare", front: img171Front, back: img171Back },
  { id: "172-hue-city", number: "#172", name: "Hue City", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img172Front, back: img172Back },
  { id: "173-fallujah", number: "#173", name: "Fallujah", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img173Front, back: img173Back },
  { id: "174-okinawa", number: "#174", name: "Okinawa", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img174Front, back: img174Back },
  { id: "175-mcrd-san-diego", number: "#175", name: "MCRD San Diego", banner: "MARINE CORPS LEGENDS", tier: "common", front: img175Front, back: img175Back },
  { id: "176-quantico", number: "#176", name: "Quantico", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img176Front, back: img176Back },
  { id: "177-fort-bragg", number: "#177", name: "Fort Bragg", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img177Front, back: img177Back },
  { id: "178-fort-benning", number: "#178", name: "Fort Benning", banner: "U.S. ARMY LEGENDS", tier: "common", front: img178Front, back: img178Back },
  { id: "179-west-point", number: "#179", name: "West Point", banner: "U.S. ARMY LEGENDS", tier: "rare", front: img179Front, back: img179Back },
  { id: "180-arlington", number: "#180", name: "Arlington National Cemetery", banner: "U.S. ARMED FORCES LEGENDS", tier: "epic", front: img180Front, back: img180Back },
  { id: "181-schriever-sfb", number: "#181", name: "Schriever Space Force Base", banner: "U.S. SPACE FORCE LEGENDS", tier: "common", front: img181Front, back: img181Back },
  { id: "182-buckley-sfb", number: "#182", name: "Buckley Space Force Base", banner: "U.S. SPACE FORCE LEGENDS", tier: "common", front: img182Front, back: img182Back },
  { id: "183-uss-missouri", number: "#183", name: "USS Missouri (BB-63)", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img183Front, back: img183Back },
  { id: "184-m2-browning", number: "#184", name: "M2 Browning .50-cal", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img184Front, back: img184Back },
  { id: "185-thompson", number: "#185", name: "Thompson Submachine Gun", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img185Front, back: img185Back },
  { id: "186-kabar", number: "#186", name: "Ka-Bar Fighting Knife", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img186Front, back: img186Back },
  { id: "187-b29", number: "#187", name: "B-29 Superfortress", banner: "U.S. AIR FORCE LEGENDS", tier: "rare", front: img187Front, back: img187Back },
  { id: "188-himars", number: "#188", name: "M142 HIMARS", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img188Front, back: img188Back },
  { id: "189-v22-osprey", number: "#189", name: "V-22 Osprey", banner: "MARINE CORPS LEGENDS", tier: "uncommon", front: img189Front, back: img189Back },
  { id: "190-f35b", number: "#190", name: "F-35B Lightning II", banner: "MARINE CORPS LEGENDS", tier: "rare", front: img190Front, back: img190Back },
  { id: "191-f4u-corsair", number: "#191", name: "F4U Corsair", banner: "U.S. NAVY LEGENDS", tier: "rare", front: img191Front, back: img191Back },
  { id: "192-ah64-apache", number: "#192", name: "AH-64 Apache", banner: "U.S. ARMY LEGENDS", tier: "uncommon", front: img192Front, back: img192Back },
  { id: "193-lcvp", number: "#193", name: "LCVP Higgins Boat", banner: "U.S. NAVY LEGENDS", tier: "uncommon", front: img193Front, back: img193Back },
  { id: "194-m16", number: "#194", name: "M16 Rifle", banner: "U.S. ARMY LEGENDS", tier: "common", front: img194Front, back: img194Back },
  { id: "195-m1911", number: "#195", name: "M1911 Pistol", banner: "U.S. ARMY LEGENDS", tier: "common", front: img195Front, back: img195Back },
  { id: "196-m777", number: "#196", name: "M777 Howitzer", banner: "U.S. ARMY LEGENDS", tier: "common", front: img196Front, back: img196Back },
  { id: "197-delta-iv", number: "#197", name: "Delta IV", banner: "U.S. SPACE FORCE LEGENDS", tier: "common", front: img197Front, back: img197Back },
  { id: "198-uscgc-storis", number: "#198", name: "USCGC Storis", banner: "U.S. COAST GUARD LEGENDS", tier: "uncommon", front: img198Front, back: img198Back },
  { id: "199-uscgc-escanaba", number: "#199", name: "USCGC Escanaba", banner: "U.S. COAST GUARD LEGENDS", tier: "uncommon", front: img199Front, back: img199Back },
];

/** The set's secret cards — data only, no art, on purpose (see the
 * module header). The gallery renders them as one hidden slot; the
 * binder reveals each only once it has been pulled. SECRET is its
 * own tier above Legendary; like the server registry, it is carried
 * here as tier "legendary" + secret: true, the Devil Duck's
 * representation. Wave 2 (Dec 7, 2026) added five per branch to the
 * original secret, the Devil Duck. */
export const LEGENDS_SECRET_CARDS: LegendsCardRef[] = [
  { id: "secret-devil-duck", number: "", name: "Devil Duck", banner: "MARINE CORPS LEGENDS", tier: "legendary", secret: true },
  { id: "secret-william-perkins", number: "", name: "William T. Perkins Jr.", banner: "MARINE CORPS LEGENDS", tier: "legendary", secret: true },
  { id: "secret-hashmark-johnson", number: "", name: "Hashmark Johnson", banner: "MARINE CORPS LEGENDS", tier: "legendary", secret: true },
  { id: "secret-guy-gabaldon", number: "", name: "Guy Gabaldon", banner: "MARINE CORPS LEGENDS", tier: "legendary", secret: true },
  { id: "secret-chuck-mawhinney", number: "", name: "Chuck Mawhinney", banner: "MARINE CORPS LEGENDS", tier: "legendary", secret: true },
  { id: "secret-first-flag-suribachi", number: "", name: "The First Flag at Suribachi", banner: "MARINE CORPS LEGENDS", tier: "legendary", secret: true },
  { id: "secret-ghost-army", number: "", name: "The Ghost Army", banner: "U.S. ARMY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-tibor-rubin", number: "", name: "Tibor Rubin", banner: "U.S. ARMY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-ritchie-boys", number: "", name: "The Ritchie Boys", banner: "U.S. ARMY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-ruby-bradley", number: "", name: "Ruby Bradley", banner: "U.S. ARMY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-eddie-slovik", number: "", name: "Eddie Slovik", banner: "U.S. ARMY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-uss-indianapolis", number: "", name: "USS Indianapolis", banner: "U.S. NAVY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-ernest-evans", number: "", name: "Ernest E. Evans", banner: "U.S. NAVY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-golden-thirteen", number: "", name: "The Golden Thirteen", banner: "U.S. NAVY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-uss-barb", number: "", name: "USS Barb", banner: "U.S. NAVY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-hopper-moth", number: "", name: "Grace Hopper's Moth", banner: "U.S. NAVY LEGENDS", tier: "legendary", secret: true },
  { id: "secret-lance-sijan", number: "", name: "Lance Sijan", banner: "U.S. AIR FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-bat-21", number: "", name: "Bat 21", banner: "U.S. AIR FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-operation-bolo", number: "", name: "Operation Bolo", banner: "U.S. AIR FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-project-corona", number: "", name: "Project Corona", banner: "U.S. AIR FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-steven-bennett", number: "", name: "Steven Bennett", banner: "U.S. AIR FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-project-west-ford", number: "", name: "Project West Ford", banner: "U.S. SPACE FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-vela-incident", number: "", name: "The Vela Incident", banner: "U.S. SPACE FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-gps-public-day", number: "", name: "The Day GPS Went Public", banner: "U.S. SPACE FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-x37b-secret-missions", number: "", name: "The X-37B's Secret Missions", banner: "U.S. SPACE FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-starfish-prime", number: "", name: "Starfish Prime", banner: "U.S. SPACE FORCE LEGENDS", tier: "legendary", secret: true },
  { id: "secret-overland-relief", number: "", name: "The Overland Relief Expedition", banner: "U.S. COAST GUARD LEGENDS", tier: "legendary", secret: true },
  { id: "secret-marcus-hanna", number: "", name: "Marcus Hanna", banner: "U.S. COAST GUARD LEGENDS", tier: "legendary", secret: true },
  { id: "secret-john-cullen", number: "", name: "John Cullen", banner: "U.S. COAST GUARD LEGENDS", tier: "legendary", secret: true },
  { id: "secret-uscgc-taney", number: "", name: "USCGC Taney", banner: "U.S. COAST GUARD LEGENDS", tier: "legendary", secret: true },
  { id: "secret-uscgc-tamaroa", number: "", name: "USCGC Tamaroa", banner: "U.S. COAST GUARD LEGENDS", tier: "legendary", secret: true },
];

/** The set's first secret card — kept as a named export for the
 * Card Check view, which names her specifically. */
export const LEGENDS_SECRET_CARD: LegendsCardRef = LEGENDS_SECRET_CARDS[0] as LegendsCardRef;

/** Every card in the set by id, including the secret cards — for
 * resolving an order's recorded draw (design.packDraw) to names. */
export const LEGENDS_CARD_BY_ID = new Map<string, LegendsCardRef>(
  [...LEGENDS_CARDS, ...LEGENDS_SECRET_CARDS].map((c) => [c.id, c]),
);

/* ------------------------- Branch pools ------------------------- */
// Display mirror of the server's branch pools (outpostLogic.ts
// LEGENDS_BRANCHES + each card's branch field). A card's branch is
// the branch of the banner printed on the card itself; the two
// "U.S. Armed Forces" cards are Joint — they belong only to the
// all-branches pool and to no branch filter. Branch packs draw
// only from their branch's pool (the server enforces it; these
// helpers drive the collection filters and the pack wrappers).

export const LEGENDS_BRANCHES: string[] = [
  "Marine Corps",
  "Army",
  "Navy",
  "Air Force",
  "Space Force",
  "Coast Guard",
];

export const LEGENDS_JOINT_BRANCH = "Joint";

const BANNER_BRANCH: Record<string, string> = {
  "MARINE CORPS LEGENDS": "Marine Corps",
  "U.S. ARMY LEGENDS": "Army",
  "U.S. NAVY LEGENDS": "Navy",
  "U.S. AIR FORCE LEGENDS": "Air Force",
  "U.S. SPACE FORCE LEGENDS": "Space Force",
  "U.S. COAST GUARD LEGENDS": "Coast Guard",
  "U.S. ARMED FORCES LEGENDS": LEGENDS_JOINT_BRANCH,
};

/** The branch pool a card belongs to, from its printed banner. */
export function branchOfCard(card: LegendsCardRef): string {
  return BANNER_BRANCH[card.banner] ?? LEGENDS_JOINT_BRANCH;
}
