/* BuildCalc static-site generator.
 * Defines every calculator as data, then stamps out one HTML page each
 * from a shared template — plus the homepage, sitemap.xml and robots.txt.
 * Run with:  node build.js
 */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, 'dist'); // deployable site goes here — upload this folder
const SITE = 'https://calculapedia.com';
const VERSION = Date.now(); // cache-busts style.css on every build

/* ---------- calculator definitions ---------- */
// Each: slug, emoji, name (short), tile (homepage blurb),
//   title, desc (meta), h1, sub, buy,
//   inputs: [{id,label,hint,value,step,type?,options?}],
//   lines: [{id,label}]  (the breakdown rows; main result is #main),
//   body: JS that reads inputs (num/intval/val) and writes results (set),
//   content: {intro, example, h3, p, faqs:[{q,a}]}

const C = [];

C.push({
  slug:'concrete-calculator', emoji:'🧱', name:'Concrete Calculator',
  tile:'Cubic yards & bags for slabs, footings & patios',
  title:'Concrete Calculator — How Much Concrete Do I Need? (Yards & Bags)',
  desc:'Concrete slab calculator for patios, sheds, and footings. Estimate cubic yards, 60 lb and 80 lb bags, and planning cost with a 10% waste allowance.',
  h1:'Concrete Calculator', sub:'How much concrete do you need? Enter your dimensions for cubic yards, bags, and cost.',
  buy:"concrete finishing floats",
  buyingTip:"Compare the bag yield in cubic feet with your slab volume. For a truck delivery, ask about minimum loads and short-load fees before comparing prices.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'10',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'thick',label:'Thickness',hint:'(inches)',value:'4',step:'0.25'},
    {id:'price',label:'Price per cubic yard',hint:'(optional, $)',value:'150',step:'1'}
  ],
  lines:[
    {id:'cyWaste',label:'With 10% waste allowance'},
    {id:'bag60',label:'60 lb bags needed'},
    {id:'bag80',label:'80 lb bags needed'},
    {id:'cost',label:'Estimated concrete cost'}
  ],
  body:`var L=num('len'),W=num('wid'),T=num('thick'),P=num('price');
var cf=L*W*(T/12),cy=cf/27,cfW=cf*1.10;
set('main',(cy?cy.toFixed(2):'0')+' cubic yards');
set('cyWaste',(cy*1.10).toFixed(2)+' cu yd');
set('bag60',Math.ceil(cfW/0.45)+' bags');
set('bag80',Math.ceil(cfW/0.60)+' bags');
set('cost',P>0?money(cy*1.10*P):'—');`,
  content:{
    intro:'The calculator multiplies your slab&rsquo;s length, width and thickness to get the volume, converts it to cubic yards (the unit concrete is sold in), then works out how many bags that equals.',
    example:'<strong>Worked example — a 10&nbsp;ft × 10&nbsp;ft patio at 4&nbsp;inches:</strong><br>10 × 10 × (4 ÷ 12) = 33.3 cubic feet → 33.3 ÷ 27 = <strong>1.23 cubic yards</strong>. Add 10% and you&rsquo;d order about <strong>1.35 cubic yards</strong>.',
    h3:'Bags vs. ready-mix',
    p:'For small jobs under about 1 cubic yard, bagged concrete is easiest. Above that, ready-mix delivered by truck is normally cheaper and far less work than mixing dozens of bags. For a slab that slopes for drainage, calculate with the average thickness—not the thin edge or thick edge alone. Measure any thickened edges, steps, or separate footings as their own volumes and add them before the 10% allowance. Order ready-mix by the calculator\'s “With 10% waste allowance” result, then ask the supplier about its minimum-load charge and delivery timing before scheduling the pour. The calculator\'s cost is a material-only planning estimate; get a supplier quote that includes delivery, short-load, or other supplier charges. For a reinforced slab, estimate the grid separately with the <a href="/rebar-calculator">rebar calculator</a>.',
    faqs:[
      {q:'How much concrete do I need for a 10×10 slab?',a:'At 4 inches thick, the slab is about <strong>1.23 cubic yards</strong>. Its raw volume equals about 74 60 lb bags before waste; because bags are sold whole, buy 75 bags before waste or 82 bags with the calculator\'s 10% allowance.'},
      {q:'How much concrete do I need for a 12×12 slab at 4 inches?',a:'A 12 × 12 slab is 144 sq ft. 144 sq ft × (4 ÷ 12) = 48 cubic feet, or 1.78 cubic yards before waste. With the calculator&rsquo;s 10% allowance, plan for about <strong>1.96 cubic yards</strong>; confirm the supplier&rsquo;s ordering increment before placing a ready-mix order.'},
      {q:'Should I round a ready-mix order up or down?',a:'Round the calculator&rsquo;s waste-adjusted result up to the supplier&rsquo;s ordering increment; do not round down. Confirm the available increment and any minimum load with the supplier, since those policies vary by location.'},
      {q:'How thick should a concrete patio or slab be?',a:'Use the thickness specified by the project plan, local requirements, and concrete supplier; structural loads, soil, reinforcement, and climate can affect the specification. Changing thickness changes the volume directly: a 5-inch slab needs 25% more concrete than the same area at 4 inches.'},
      {q:'Does this concrete calculator include the gravel base?',a:'No. It estimates the concrete only; measure the base as a separate volume using its finished length, width, and specified depth. Use the <a href="/gravel-calculator">gravel calculator</a> for that estimate. Do not use the concrete slab thickness as the gravel-base depth; follow the project plan and local requirements for the base specification.'},
      {q:'How many 80 lb bags are in a cubic yard?',a:'About <strong>45 bags</strong> — each 80lb bag yields roughly 0.6 cubic feet and a cubic yard is 27 cubic feet.'},
      {q:'Why can the bag count differ from the package label?',a:'The calculator uses planning yields of about 0.45 cubic feet for a 60 lb bag and 0.60 cubic feet for an 80 lb bag, then includes its 10% waste allowance. Actual yield can vary by mix and water addition. Use the yield printed on the specific mix you are buying as the final purchasing check, and round up to whole bags.'}
    ]
  }
});

C.push({
  slug:'mulch-calculator', emoji:'🌿', name:'Mulch Calculator',
  tile:'Bags or cubic yards for any garden bed',
  title:'Mulch Calculator — How Much Mulch Do I Need? (Bags & Yards)',
  desc:'Free mulch calculator. Enter your bed size and depth for cubic yards, 2 cu ft bags, and estimated cost. Instant, no signup.',
  h1:'Mulch Calculator', sub:'How much mulch do you need? Enter your bed size and depth for yards, bags, and cost.',
  buy:"garden mulch",
  buyingTip:"Divide the volume in cubic feet by the volume printed on one bag. Compare the rounded bag total with a delivered bulk quote.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'5',step:'0.1'},
    {id:'depth',label:'Depth',hint:'(inches)',value:'3',step:'0.5'},
    {id:'price',label:'Price per bag',hint:'(optional, $)',value:'4',step:'0.5'}
  ],
  lines:[
    {id:'cf',label:'Cubic feet needed'},
    {id:'bags',label:'2 cu ft bags needed'},
    {id:'cost',label:'Estimated cost (bags)'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*W*(D/12),cy=cf/27,bags=Math.ceil(cf/2);
set('main',(cy?cy.toFixed(2):'0')+' cubic yards');
set('cf',cf.toFixed(1)+' cu ft');
set('bags',bags+' bags');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'It multiplies your bed&rsquo;s length, width and depth to find the volume, then converts that into cubic yards (for bulk) and 2-cubic-foot bags (the common store size).',
    example:'<strong>Worked example — a 20&nbsp;ft × 5&nbsp;ft bed at 3&nbsp;inches deep:</strong><br>20 × 5 × (3 ÷ 12) = 25 cubic feet → 25 ÷ 27 = <strong>0.93 cubic yards</strong>. In bags: 25 ÷ 2 = <strong>13 bags</strong>.',
    h3:'Measure irregular beds before ordering',
    p:'For a tapered bed, divide it into simple rectangles and triangles, calculate each area, and add them before entering the total. Use the finished spread area rather than the bed&rsquo;s edge-to-edge measurement where edging, shrubs, or a path will not receive mulch. A 100 sq ft bed at 3 inches needs 25 cubic feet, which is 0.93 cubic yards or 13 two-cubic-foot bags after rounding up. For soil amendment rather than surface cover, use the <a href="/compost-calculator">compost calculator</a> to plan that material separately.',
    faqs:[
      {q:'How many bags of mulch are in a yard?',a:'<strong>13.5 bags</strong> of the standard 2 cubic foot size make up one cubic yard.'},
      {q:'How deep should mulch be?',a:'<strong>2–3 inches</strong> is ideal — enough to suppress weeds and hold moisture without smothering roots.'}
    ]
  }
});

C.push({
  slug:'gravel-calculator', emoji:'⛏️', name:'Gravel Calculator',
  tile:'Tons & cubic yards for driveways & paths',
  title:'Gravel Calculator for Driveways & Paths | Tons & Yards',
  desc:'Calculate gravel for a driveway, path, or drainage project. Estimate cubic yards and tons, then confirm your supplier’s product weight and delivery minimum.',
  h1:'Gravel Calculator', sub:'Estimate cubic yards and tons for a driveway, path, or drainage project before confirming the supplier’s product weight.',
  buy:"gravel stabilization grids",
  buyingTip:"Ask the local yard for the density of the exact stone grade. For a grid installation, check the specified stone size before ordering.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'depth',label:'Depth',hint:'(inches)',value:'4',step:'0.5'},
    {id:'price',label:'Price per ton',hint:'(optional, $)',value:'35',step:'1'}
  ],
  lines:[
    {id:'tons',label:'Estimated tons needed'},
    {id:'cf',label:'Cubic feet'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*W*(D/12),cy=cf/27,tons=cy*1.4;
set('main',(cy?cy.toFixed(2):'0')+' cubic yards');
set('tons',tons.toFixed(2)+' tons');
set('cf',cf.toFixed(1)+' cu ft');
set('cost',P>0?money(tons*P):'—');`,
  content:{
    intro:'The calculator multiplies the finished length, width, and depth to find volume, converts cubic feet to cubic yards, then estimates tons using 1.4 tons per cubic yard. That weight is a planning assumption, not a product specification.',
    example:'<strong>Worked example — a 20&nbsp;ft × 10&nbsp;ft driveway at 4&nbsp;inches finished depth:</strong><br>20 × 10 × (4 ÷ 12) = 66.7 cubic feet → 66.7 ÷ 27 = <strong>2.47 cubic yards</strong>. At the calculator&rsquo;s 1.4-ton planning weight, 2.47 × 1.4 = <strong>3.46 tons</strong>.',
    h3:'Order from the finished, compacted plan',
    p:'Measure the finished area and design depth before ordering, then keep base, surface stone, and drainage stone as separate estimates when the project calls for different materials. The calculator&rsquo;s ton result uses 1.4 tons per cubic yard; <strong>use the supplier&rsquo;s stated weight for the specific product</strong> to place the order, because density changes with rock type, gradation, and moisture. Confirm whether the quoted depth is loose or compacted, the supplier&rsquo;s delivery minimum, and the truck access before scheduling delivery. For a driveway or structural base, follow the project plan and local requirements rather than choosing a depth from a generic rule. If the gravel sits under a landscape surface, estimate separator coverage with the <a href="/landscape-fabric-calculator">landscape fabric calculator</a>.',
    faqs:[
      {q:'How many tons of gravel are in a cubic yard?',a:'This calculator uses <strong>1.4 tons per cubic yard</strong> as a planning weight. Ask the supplier for the stated weight of the exact gravel or stone product, since rock type, gradation, and moisture can change the conversion.'},
      {q:'How much gravel for a driveway?',a:'A 20 × 10 ft area at 4 inches finished depth is 2.47 cubic yards. At the calculator&rsquo;s planning weight, that is about <strong>3.46 tons</strong>. Use the specified finished depth and the supplier&rsquo;s product weight for the final order.'},
      {q:'Should I order gravel by yards or tons?',a:'Use the unit your supplier sells, but start by calculating volume from the finished dimensions. If ordering by tons, convert with the supplier&rsquo;s stated tons-per-yard weight for the exact product. If ordering by cubic yards, round up according to the supplier&rsquo;s delivery increment rather than rounding down.'}
    ]
  }
});

C.push({
  slug:'paint-calculator', emoji:'🎨', name:'Paint Calculator',
  tile:'Gallons needed for any room or wall',
  title:'Paint Calculator: How Much Paint for a Room? (Gallons & Coats)',
  desc:'Calculate paint for a room from wall size, coats, doors, and windows. Get gallons to buy plus practical coverage, primer, and purchase-planning guidance.',
  h1:'Paint Calculator', sub:'How much paint do you need? Enter your room size, coats, and openings.',
  buy:"paint rollers and trays",
  buyingTip:"Compare gallons for all coats with the coverage on the can. Choose a roller nap suited to the surface texture.",
  inputs:[
    {id:'len',label:'Room length',hint:'(feet)',value:'12',step:'0.1'},
    {id:'wid',label:'Room width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'height',label:'Wall height',hint:'(feet)',value:'8',step:'0.1'},
    {id:'coats',label:'Coats',type:'select',options:[{v:'1',t:'1 coat'},{v:'2',t:'2 coats',sel:true},{v:'3',t:'3 coats'}]},
    {id:'doors',label:'Doors',hint:'(subtracted)',value:'1',step:'1'},
    {id:'windows',label:'Windows',hint:'(subtracted)',value:'2',step:'1'},
    {id:'price',label:'Price per gallon',hint:'(optional, $)',value:'35',step:'1'}
  ],
  lines:[
    {id:'area',label:'Paintable wall area'},
    {id:'totalArea',label:'Total area (incl. coats)'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),H=num('height');
var coats=parseInt(val('coats'),10)||1,doors=intval('doors'),win=intval('windows'),P=num('price');
var wall=2*(L+W)*H,paint=Math.max(0,wall-doors*21-win*15),total=paint*coats,gal=total/350;
set('main',(Math.ceil(gal*10)/10).toFixed(1)+' gallons (buy '+Math.ceil(gal)+')');
set('area',Math.round(paint)+' sq ft');
set('totalArea',Math.round(total)+' sq ft');
set('cost',P>0?money(Math.ceil(gal)*P):'—');`,
  content:{
    intro:'The formula is (2 × (length + width) × wall height − opening allowances) × coats ÷ 350. It uses 21 sq ft for each standard door and 15 sq ft for each standard window. The calculator rounds the purchase quantity up to whole gallons; it does not add a separate waste allowance.',
    example:'<strong>Worked example — For a 12 ft × 12 ft room with 8 ft walls, one standard door, two standard windows, and two coats:</strong><br>2 × (12 + 12) × 8 = 384 sq ft. Subtract 21 + 30 sq ft of openings for 333 sq ft; 333 × 2 ÷ 350 = <strong>1.9 gallons</strong>, so buy <strong>2 gallons</strong>.',
    h3:'Match the estimate to the paint label',
    p:'The 350 sq ft figure is a planning rate for smooth, primed walls. If the walls are very porous, heavily textured, repaired, or changing from a dark color, start with the product label rather than assuming 350 sq ft per gallon. Primer is a separate material estimate: use its own label coverage and include only the surfaces you will prime. For patches or a new wall before painting, estimate sheet material with the <a href="/drywall-calculator">drywall calculator</a>.',
    faqs:[
      {q:'How much paint for a 12×12 room?',a:'With 8-foot walls, one standard door, two standard windows, and two coats, the calculator estimates <strong>2 gallons</strong>. Check the product label when the wall surface is porous or textured.'},
      {q:'How many square feet does a gallon cover?',a:'This calculator uses <strong>350 sq ft per gallon per coat</strong> as a planning rate for smooth, primed walls. Use the coverage printed on your selected product for the final purchase.'},
      {q:'Does this paint calculator include primer or waste?',a:'No. The result is rounded up to whole gallons but does not add a separate waste allowance, and primer needs its own estimate from the primer label coverage.'}
    ]
  }
});

C.push({
  slug:'tile-calculator', emoji:'◻️', name:'Tile Calculator',
  tile:'Tiles & boxes for floors & walls',
  title:'Tile Overage Calculator: How Much Extra Tile? (Boxes)',
  desc:'How much overage for tile do you need? Calculate whole boxes and use 10%, 15%, or 20% extra for cuts and breakage on floors, walls, bathrooms, and showers.',
  h1:'Tile Overage Calculator: How Much Extra Tile Do I Need?', sub:'Calculate tile quantity, square footage, waste allowance, boxes, and cost for floors and walls.',
  buy:"tile spacers",
  buyingTip:"Round up to whole boxes using their square footage. Match the spacer width to your planned grout joint and verify the tile lot numbers.",
  inputs:[
    {id:'len',label:'Area length',hint:'(feet)',value:'10',step:'0.1'},
    {id:'wid',label:'Area width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'tlen',label:'Tile length',hint:'(inches)',value:'12',step:'0.25'},
    {id:'twid',label:'Tile width',hint:'(inches)',value:'12',step:'0.25'},
    {id:'waste',label:'Waste allowance',type:'select',options:[{v:'10',t:'10% (straight)',sel:true},{v:'15',t:'15% (some cuts)'},{v:'20',t:'20% (diagonal)'}]},
    {id:'coverage',label:'Box coverage',hint:'(sq ft per box)',value:'10',step:'0.1'},
    {id:'price',label:'Price per box',hint:'(optional, $)',value:'30',step:'0.25'}
  ],
  lines:[
    {id:'area',label:'Area to cover'},
    {id:'wasteTile',label:'Extra tile for cuts and breakage'},
    {id:'purchaseCoverage',label:'Tile coverage including waste'},
    {id:'boxes',label:'Boxes needed'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),TL=num('tlen'),TW=num('twid');
var waste=parseFloat(val('waste'))||0,coverage=num('coverage'),P=num('price');
var area=L*W,tsf=(TL*TW)/144,tiles=tsf>0?Math.ceil(area/tsf*(1+waste/100)):0;
var boxes=coverage>0?Math.ceil(area*(1+waste/100)/coverage):0;
set('main',tiles+' tiles');
set('area',area.toFixed(0)+' sq ft');
set('wasteTile',(area*waste/100).toFixed(1)+' sq ft');
set('purchaseCoverage',(area*(1+waste/100)).toFixed(1)+' sq ft');
set('boxes',coverage>0?boxes+' boxes':'—');
set('cost',P>0&&coverage>0?money(boxes*P):'—');`,
  content:{
    intro:'It finds the area you&rsquo;re covering and the area of a single tile, divides one by the other, then adds a waste allowance for cuts and breakage and rounds up to whole tiles and boxes.',
    example:'<strong>Worked example — a 10&nbsp;ft × 10&nbsp;ft floor with 12&nbsp;×&nbsp;12 in tiles:</strong><br>Area 100 sq ft, each tile 1 sq ft → 100 tiles. Add 10% → <strong>110 tiles</strong> (11 boxes of 10).',
    h3:'Tile overage quick guide',
    p:'Tile overage formula: measured area × (1 + waste allowance), then divide by box coverage and round up. Cut edges, the occasional break, and future repairs all eat into your count. 10% is standard; use 15–20% for diagonal or herringbone layouts. Measure doorways, floor vents, and built-in cabinets separately before subtracting them from the field area; avoid subtracting small openings that will still require cut tiles. Enter the square-foot coverage printed on the box so the calculator can round your purchase up to whole boxes; this is more reliable than inferring box count from nominal tile dimensions when package coverage differs. If the package coverage differs from the nominal tile size, use the package coverage to make the purchase decision. Compare the calculator\'s tile count with the coverage printed on the box. Buy each product as a separate order because floor, wall, trim, and mosaic boxes can have different coverage and dye lots. Buy all visible-field tile from the same dye lot when possible, and keep a few uncut pieces for future repairs. Dry-lay a few rows and plan the cuts at opposite walls before opening every box. After choosing tile, estimate setting material with the <a href="/thinset-calculator">thinset calculator</a> and joints with the <a href="/grout-calculator">grout calculator</a>.',
    extra:'<table class="overage-guide"><thead><tr><th scope="col">Layout or condition</th><th scope="col">Starting overage</th><th scope="col">Why</th></tr></thead><tbody><tr><td>Straight rectangular field</td><td>10%</td><td>Perimeter cuts and occasional breakage</td></tr><tr><td>Shower, offset layout, or many cuts</td><td>15%</td><td>Niches, corners, penetrations, and smaller offcuts</td></tr><tr><td>Diagonal or herringbone layout</td><td>20%</td><td>More edge cuts and fewer reusable offcuts</td></tr></tbody></table><p>Apply the selected percentage to the total measured tile area before dividing by box coverage, then round the boxes up. Keep an unopened box separately if you want matching repair stock.</p>',
    faqs:[
      {q:'How many 12×12 tiles for 100 sq ft?',a:'<strong>110 tiles</strong> — 100 for the area plus 10% waste.'},
      {q:'How much tile do I need for a 12 × 12 room?',a:'A 12 × 12 ft room is 144 sq ft. With a 10% allowance, buy for 158.4 sq ft, or 159 12 × 12-inch tiles after rounding up. If the box covers 12.5 sq ft, round 12.672 boxes up to 13. Use the coverage printed on the box, since package coverage—not nominal tile size—controls the final order.'},
      {q:'How much overage for tile do I need?',a:'Use <strong>10%</strong> for a rectangular field with a straight layout, <strong>15%</strong> when the room has many cuts or the layout is offset, and <strong>20%</strong> for diagonal or herringbone patterns. A 120 sq ft bathroom at 15% needs 138 sq ft of tile before box rounding; then divide by the box coverage and round up.'},
      {q:'How do I calculate 10% tile overage?',a:'Multiply the measured tile area by 1.10 before rounding to whole boxes. For example, 100 sq ft × 1.10 = 110 sq ft; if boxes cover 12.5 sq ft, divide 110 by 12.5 and round 8.8 up to 9 boxes.'},
      {q:'Should I use 10% or 15% extra tile for a shower?',a:'Start with <strong>15%</strong> for a shower because niches, plumbing penetrations, corners, and small wall sections create more cuts than an open rectangular floor. Move to 20% for diagonal or herringbone layouts, then round the purchase up to whole boxes.'},
      {q:'How do I calculate tile overage for an L-shaped room?',a:'Split the room into simple rectangles, calculate each area, and add them before applying your waste allowance. For example, an 8 × 10 ft section plus a 4 × 6 ft section is 104 sq ft. At 10% overage, buy for 114.4 sq ft before rounding up to whole boxes. Measure around permanent cabinets separately; do not subtract a small notch if cuts will still use most of a tile.'},
      {q:'Does tile overage include box rounding?',a:'No. Apply the waste allowance to the measured area first, then round the result up to whole boxes. If a 100 sq ft floor needs 110 sq ft after a 10% allowance and each box covers 12.5 sq ft, round 8.8 boxes up to 9. The final purchase covers 112.5 sq ft; the extra 2.5 sq ft comes from package rounding, not a larger waste percentage.'},
      {q:'Should I subtract a bathtub or vanity from a tile floor estimate?',a:'Subtract a fixed bathtub or a full-footprint vanity only when no tile will go beneath it. Measure its length × width and subtract that area before adding the waste allowance. Do not subtract a pedestal sink, toilet, or small cabinet footprint: their cuts can use nearly as much tile as the uncovered floor, and keeping spare tile helps with later repairs.'},
      {q:'How much extra tile should I order for a backsplash?',a:'Measure the backsplash as width × finished height, subtract only large fixed openings, and start with 10% extra for a straight layout. Use 15% when outlets, corners, or a patterned layout create more cuts, then round up to whole boxes. Include a few extra tiles if you need to match future repairs.'},
      {q:'Does grout-joint width change my tile overage?',a:'For the purchase calculation, use the square-foot coverage printed on the box rather than reducing the area yourself for grout joints. The listed coverage is the manufacturer&rsquo;s purchase reference; use the calculator&rsquo;s allowance for cuts and breakage, then round whole boxes up. If a tile layout, mosaic sheet, or manufacturer installation instructions specify a different coverage, enter that stated coverage and follow the product instructions.'},
      {q:'How much extra tile should I keep for future repairs?',a:'Keep at least one unopened box when the budget and storage allow. It gives you matching replacements if a tile cracks later, because the same product can change shade or be discontinued.'},
      {q:'Does a repeating tile pattern need extra overage?',a:'Start with 15% for a repeating pattern and follow the manufacturer&rsquo;s stated repeat and layout instructions. Do not assume offcuts will work in the next repeat: measure the pattern alignment before choosing the allowance, then round the final purchase up to whole boxes.'},
      {q:'How much extra tile do I need for large-format tile?',a:'Start with 10% for a simple rectangular layout, then use 15% if the room has many cuts, offsets, or out-of-square walls. Dry-lay a row or make a scaled layout before ordering so you can check whether narrow perimeter cuts change the allowance. Use the box coverage from the exact tile you choose and round the final result up to whole boxes.'},
      {q:'How many tiles do I need for a bathroom or shower?',a:'Measure each wall or floor section separately, add the areas together, then add 10–15% for cuts, niches, corners, and breakage.'},
      {q:'How do I calculate how many tiles I need?',a:'Multiply the length and width of the area for square feet, divide by the area covered by one tile, then add a waste allowance and round up.'}
    ]
  }
});

C.push({
  slug:'drywall-calculator', emoji:'🔲', name:'Drywall Calculator',
  tile:'Sheets needed for walls & ceilings',
  title:'Drywall Calculator: How Many Sheets Do I Need? (Walls & Ceiling)',
  desc:'Calculate drywall sheets for room walls, then plan ceiling sheets separately. Includes a 10% cut allowance, sheet-size guidance, and material-only cost estimate.',
  h1:'Drywall Calculator', sub:'Estimate wall sheets first, then plan ceiling sheets as a separate area.',
  buy:"drywall screws",
  buyingTip:"Sketch sheet seams before choosing sheet lengths. Match fasteners to the framing material and panel thickness.",
  inputs:[
    {id:'len',label:'Room length',hint:'(feet)',value:'12',step:'0.1'},
    {id:'wid',label:'Room width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'height',label:'Wall height',hint:'(feet)',value:'8',step:'0.1'},
    {id:'sheet',label:'Sheet size',type:'select',options:[{v:'32',t:"4×8 ft (32 sq ft)",sel:true},{v:'48',t:'4×12 ft (48 sq ft)'}]},
    {id:'price',label:'Price per sheet',hint:'(optional, $)',value:'15',step:'1'}
  ],
  lines:[
    {id:'area',label:'Wall area'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),H=num('height'),S=parseFloat(val('sheet'))||32,P=num('price');
var area=2*(L+W)*H,sheets=S>0?Math.ceil(area*1.10/S):0;
set('main',sheets+' sheets');
set('area',Math.round(area)+' sq ft');
set('cost',P>0?money(sheets*P):'—');`,
  content:{
    intro:'The calculator multiplies the room perimeter by wall height, adds 10% for cuts and damaged sheets, then divides by the area of one sheet. It is a wall-only purchase estimate; plan ceiling sheets separately.',
    example:'<strong>Worked example — a 12&nbsp;ft × 12&nbsp;ft room, 8&nbsp;ft walls, 4×8 sheets:</strong><br>2 × (12 + 12) × 8 = 384 sq ft of walls. 384 × 1.10 = 422.4 sq ft; 422.4 ÷ 32 = 13.2, so buy <strong>14 sheets</strong>.',
    h3:'Plan walls, openings, and ceiling sheets separately',
    p:'Do not subtract a small door or window opening from this quick wall estimate: cuts around it can leave offcuts that are not useful elsewhere. For a detailed takeoff, lay out full sheets and subtract only large openings when the cut pieces will be reused. Treat the ceiling as a separate area: length × width, plus an allowance for its cuts, divided by the selected sheet coverage. Plan joints so their edges land on framing, and choose a sheet length that reduces end joints while remaining safe to handle. The optional price is your per-sheet estimate only; it excludes fasteners, joint compound, tape, corner bead, delivery, tax, and labor. Estimate finishing material separately with the <a href="/joint-compound-calculator">joint compound calculator</a>.',
    faqs:[
      {q:'What size drywall sheet should I buy?',a:'4×8 ft sheets are often easier to handle, while longer sheets can reduce end joints on a suitable layout. Use a size you can safely carry and install, and make sure the planned joints land on framing.'},
      {q:'Should I subtract doors and windows from a drywall estimate?',a:'Not for a quick room estimate when the openings are small: the cuts may not create reusable pieces. For a detailed material takeoff, lay out the sheets first and subtract only large openings when the offcuts will be used elsewhere.'},
      {q:'How do I add a drywall ceiling to the estimate?',a:'Calculate the ceiling separately as room length × width. Add a cut allowance, divide by the sheet coverage, and round up. Ceiling layout and handling needs can differ from the wall plan.'},
      {q:'How much extra drywall for waste?',a:'This calculator adds <strong>10%</strong> for offcuts and damaged sheets on a typical room. Complex layouts, many openings, and long runs may need a separate sheet layout or cut list.'}
    ]
  }
});

C.push({
  slug:'sod-calculator', emoji:'🌱', name:'Sod Calculator',
  tile:'Rolls & pallets for a new lawn',
  title:'Sod Calculator — How Much Sod Do I Need? (Rolls & Pallets)',
  desc:'Free sod calculator. Enter your lawn size to find square feet, rolls, and pallets of sod needed, plus estimated cost.',
  h1:'Sod Calculator', sub:'How much sod do you need? Enter your lawn size for rolls, pallets, and cost.',
  buy:"sod knives",
  buyingTip:"Ask a local grower for square feet per pallet and confirm the delivery date. Allow for offcuts along curved beds.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'40',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'25',step:'0.1'},
    {id:'price',label:'Price per pallet',hint:'(optional, $)',value:'180',step:'5'}
  ],
  lines:[
    {id:'rolls',label:'Rolls (10 sq ft each)'},
    {id:'pallets',label:'Pallets (450 sq ft each)'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),P=num('price');
var area=L*W*1.05,rolls=Math.ceil(area/10),pallets=Math.ceil(area/450);
set('main',Math.round(area)+' sq ft');
set('rolls',rolls+' rolls');
set('pallets',pallets+' pallets');
set('cost',P>0?money(pallets*P):'—');`,
  content:{
    intro:'It measures your lawn area and adds 5% for trimming around curves and edges, then converts to the two ways sod is sold: individual rolls and full pallets.',
    example:'<strong>Worked example — a 40&nbsp;ft × 25&nbsp;ft yard:</strong><br>1,000 sq ft × 1.05 = 1,050 sq ft → 105 rolls, or <strong>3 pallets</strong> (450 sq ft each).',
    h3:'Rolls vs. pallets',
    p:'Small patches are sold as rolls; whole lawns are cheaper by the pallet. Lay sod the same day it&rsquo;s delivered — it dries out fast.',
    faqs:[
      {q:'How many square feet is a pallet of sod?',a:'Most pallets cover about <strong>450 sq ft</strong>, though this varies by farm (400–500 sq ft).'},
      {q:'How much extra sod should I order?',a:'Add about <strong>5%</strong> for cuts around beds, paths and curves.'}
    ]
  }
});

C.push({
  slug:'topsoil-calculator', emoji:'🪴', name:'Topsoil Calculator',
  tile:'Cubic yards & bags for beds & lawns',
  title:'Topsoil Calculator — How Much Topsoil Do I Need? (Yards & Bags)',
  desc:'Free topsoil calculator. Enter area and depth for cubic yards, 40lb bags, and estimated cost. Instant, no signup.',
  h1:'Topsoil Calculator', sub:'How much topsoil do you need? Enter area and depth for yards, bags, and cost.',
  buy:"bagged topsoil",
  buyingTip:"Confirm whether the yard sells loose or screened soil. For small areas, compare bag sizes in cubic feet.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'depth',label:'Depth',hint:'(inches)',value:'3',step:'0.5'},
    {id:'price',label:'Price per bag',hint:'(optional, $)',value:'3',step:'0.5'}
  ],
  lines:[
    {id:'cf',label:'Cubic feet needed'},
    {id:'bags',label:'40 lb bags (0.75 cu ft)'},
    {id:'cost',label:'Estimated cost (bags)'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*W*(D/12),cy=cf/27,bags=Math.ceil(cf/0.75);
set('main',(cy?cy.toFixed(2):'0')+' cubic yards');
set('cf',cf.toFixed(1)+' cu ft');
set('bags',bags+' bags');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'It multiplies area by depth for the volume, then shows it as cubic yards (bulk delivery) and 40 lb bags, which hold roughly 0.75 cubic feet each.',
    example:'<strong>Worked example — a 20&nbsp;ft × 10&nbsp;ft bed at 3&nbsp;inches:</strong><br>200 × (3 ÷ 12) = 50 cubic feet → ÷ 27 = <strong>1.85 cubic yards</strong>, or about 67 bags.',
    h3:'Bags or bulk delivery?',
    p:'Bags suit small top-ups. For anything over about 1 cubic yard, bulk topsoil delivered by the yard is far cheaper than buying dozens of bags.',
    faqs:[
      {q:'How many bags of topsoil in a cubic yard?',a:'About <strong>36 bags</strong> of the 40 lb (0.75 cu ft) size make one cubic yard.'},
      {q:'How deep should topsoil be for grass?',a:'Aim for <strong>3–6 inches</strong> of quality topsoil for a healthy new lawn.'}
    ]
  }
});

C.push({
  slug:'fence-calculator', emoji:'🚧', name:'Fence Calculator',
  tile:'Panels & posts for any fence line',
  title:'Fence Calculator — How Many Posts and Panels Do I Need?',
  desc:'Free fence calculator. Enter your fence length and panel width for the number of panels, posts, and estimated cost.',
  h1:'Fence Calculator', sub:'How much fencing do you need? Enter your run length for panels, posts, and cost.',
  buy:"fence post caps",
  buyingTip:"Count gate and corner posts once. Measure the actual post top before choosing caps, since nominal sizes can differ.",
  inputs:[
    {id:'length',label:'Total fence length',hint:'(feet)',value:'100',step:'1'},
    {id:'panel',label:'Panel / section width',hint:'(feet)',value:'8',step:'0.5'},
    {id:'price',label:'Price per linear foot',hint:'(optional, $)',value:'25',step:'1'}
  ],
  lines:[
    {id:'posts',label:'Posts needed'},
    {id:'rails',label:'Rails (3 per section)'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var Ln=num('length'),Pw=num('panel'),P=num('price');
var panels=Pw>0?Math.ceil(Ln/Pw):0,posts=panels+1,rails=panels*3;
set('main',panels+' panels / sections');
set('posts',posts+' posts');
set('rails',rails+' rails');
set('cost',P>0?money(Ln*P):'—');`,
  content:{
    intro:'It divides your fence run by the panel width to get the number of sections, then adds one post per section plus a final end post, and three rails per section.',
    example:'<strong>Worked example — a 100&nbsp;ft fence with 8&nbsp;ft sections:</strong><br>100 ÷ 8 = 13 sections → <strong>14 posts</strong> and 39 rails.',
    h3:'Lay out gates and the last panel before you order',
    p:'Enter only the length that will receive panels; keep each gate opening out of that run. A gate normally needs its own hinge and latch posts, sized for the gate and system. Confirm the layout with the manufacturer, and do not assume the calculator&rsquo;s extra end post is a gate post.',
    faqs:[
      {q:'How far apart should fence posts be?',a:'Most wood and vinyl fences use <strong>6–8 ft</strong> spacing between posts.'},
      {q:'How many posts for a 100 ft fence?',a:'At 8 ft spacing, about <strong>14 posts</strong> (sections plus one end post).'},
      {q:'What if my fence length does not divide evenly by the panel width?',a:'When the panel count is not whole, plan the last bay before buying. Depending on the system, you may cut a panel, use an approved shorter section, or adjust the spacing; do not assume a full-width panel fits the remaining space.'}
    ]
  }
});

C.push({
  slug:'deck-board-calculator', emoji:'🪵', name:'Deck Board Calculator',
  tile:'Boards needed for any deck size',
  title:'Deck Board Calculator — How Many Deck Boards Do I Need? (With Spacing & Waste)',
  desc:'Calculate how many deck boards you need from deck size, actual board width, board length, spacing, and a 10% waste allowance. Includes linear feet and a purchase-planning example.',
  h1:'Deck Board Calculator', sub:'How many deck boards do you need? Enter your deck and board size.',
  buy:"deck board spacers",
  buyingTip:"Plan board lengths by row before ordering. Check the decking maker’s gap specification before picking spacers.",
  inputs:[
    {id:'len',label:'Deck length',hint:'(feet)',value:'16',step:'0.1'},
    {id:'wid',label:'Deck width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'bwid',label:'Board width',hint:'(inches)',value:'5.5',step:'0.25'},
    {id:'blen',label:'Board length',hint:'(feet)',value:'16',step:'1'},
    {id:'price',label:'Price per board',hint:'(optional, $)',value:'18',step:'1'}
  ],
  lines:[
    {id:'area',label:'Deck area'},
    {id:'linft',label:'Linear feet of decking'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),BW=num('bwid'),BL=num('blen'),P=num('price');
var cover=(BW+0.125)/12,area=L*W,linft=cover>0?(area/cover)*1.10:0,boards=BL>0?Math.ceil(linft/BL):0;
set('main',boards+' boards');
set('area',area.toFixed(0)+' sq ft');
set('linft',Math.round(linft)+' ft');
set('cost',P>0?money(boards*P):'—');`,
  content:{
    intro:'The formula is deck area ÷ covered board width, then × 1.10 for waste. Covered width is the board&rsquo;s actual face width plus the 1/8-inch drainage gap; the result is converted to linear feet and rounded up to whole boards.',
    example:'<strong>Worked example — a 16&nbsp;ft × 12&nbsp;ft deck, 5.5&nbsp;in boards, 16&nbsp;ft lengths:</strong><br>For a 16 ft × 12 ft deck with 5.5-inch boards and 1/8-inch gaps, the covered width is 5.625 inches. 192 sq ft ÷ (5.625 ÷ 12) × 1.10 = about 451 linear feet → <strong>29 boards</strong>.',
    h3:'Plan board lengths, seams, and your purchase',
    p:'Use the board&rsquo;s actual face width—not the nominal label—and confirm the manufacturer&rsquo;s required spacing. Choose board lengths from a layout or cut list, then round each length up separately instead of treating the linear-foot result as interchangeable boards. That helps account for butt seams, picture framing, and offcuts. The optional price is your local per-board estimate; it does not include fasteners, framing, delivery, tax, or labor. For non-deck lumber quantities, use the <a href="/board-foot-calculator">board foot calculator</a>.',
    faqs:[
      {q:'What is a standard deck board width?',a:'Most nominal 6-inch decking boards have an actual face width near <strong>5.5 inches</strong>; use the product specification for the board you are buying.'},
      {q:'How much extra decking should I buy?',a:'This calculator adds <strong>10%</strong> for cuts, waste, and the occasional bad board. Complex layouts, diagonal boards, and many seams can require a separate cut-list allowance.'}
    ]
  }
});

C.push({
  slug:'flooring-calculator', emoji:'🪟', name:'Flooring Calculator',
  tile:'Boxes of laminate, vinyl or hardwood',
  title:'Flooring Calculator: How Many Boxes Do I Need? (With Waste)',
  desc:'Calculate flooring boxes from room size and box coverage. Use a 10% waste allowance for a straight layout, round up to whole boxes, and plan purchases by product lot.',
  h1:'Flooring Calculator', sub:'Estimate flooring boxes from room size and the coverage printed on the product box.',
  buy:"flooring installation kits",
  buyingTip:"Round up to full cartons and check whether the boards already have an attached pad. Match the tapping block to the edge profile.",
  inputs:[
    {id:'len',label:'Room length',hint:'(feet)',value:'12',step:'0.1'},
    {id:'wid',label:'Room width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'box',label:'Coverage per box',hint:'(sq ft)',value:'20',step:'0.5'},
    {id:'price',label:'Price per box',hint:'(optional, $)',value:'40',step:'1'}
  ],
  lines:[
    {id:'area',label:'Room area'},
    {id:'areaW',label:'Area incl. 10% waste'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),B=num('box'),P=num('price');
var area=L*W,areaW=area*1.10,boxes=B>0?Math.ceil(areaW/B):0;
set('main',boxes+' boxes');
set('area',area.toFixed(0)+' sq ft');
set('areaW',areaW.toFixed(0)+' sq ft');
set('cost',P>0?money(boxes*P):'—');`,
  content:{
    intro:'Multiply the measured floor area by 1.10, divide by the coverage printed on the exact box, then round up to a whole box. The result is a purchase estimate, not a board-by-board cutting layout.',
    example:'<strong>Worked example — a 12 ft × 10 ft room and 20 sq ft per box:</strong><br>For a 12 ft × 10 ft room and 20 sq ft per box, 120 sq ft × 1.10 = 132 sq ft; 132 ÷ 20 = 6.6, so buy 7 boxes.',
    h3:'Plan the order before opening boxes',
    p:'Start with 10% extra for a straight rectangular layout; use 15% as a planning allowance for diagonal layouts, several small rooms, or many doorways. Order all visible flooring from the same lot number when possible, since colors and patterns can shift between production runs. The price is your per-box estimate only; it does not include underlayment, trim, transition pieces, delivery, tax, or installation. Estimate underlayment separately with the <a href="/underlayment-calculator">underlayment calculator</a>.',
    faqs:[
      {q:'How much extra flooring should I buy?',a:'Start with <strong>10%</strong> for a straight rectangular layout. Use 15% as a planning allowance when diagonal cuts, several small rooms, or many doorways leave fewer reusable offcuts.'},
      {q:'How do I calculate flooring boxes?',a:'Multiply the measured area by the waste factor, divide by the square-foot coverage printed on the exact box, then round the result up to a whole box.'},
      {q:'Should I buy extra flooring for repairs?',a:'If budget and storage allow, keep one unopened box from the same lot for future repairs. Check the manufacturer&rsquo;s storage guidance before storing it.'}
    ]
  }
});

C.push({
  slug:'carpet-calculator', emoji:'🧶', name:'Carpet Calculator',
  tile:'Square yards for any room',
  title:'Carpet Calculator — How Much Carpet Do I Need? (Square Yards)',
  desc:'Free carpet calculator. Enter your room size for square feet, square yards, and estimated cost. Instant, no signup.',
  h1:'Carpet Calculator', sub:'How much carpet do you need? Enter your room size for square yards and cost.',
  buy:"carpet seam tape",
  buyingTip:"Lay out roll widths in one pile direction. Confirm seam locations and backing compatibility before buying tape.",
  inputs:[
    {id:'len',label:'Room length',hint:'(feet)',value:'15',step:'0.1'},
    {id:'wid',label:'Room width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'price',label:'Price per square yard',hint:'(optional, $)',value:'30',step:'1'}
  ],
  lines:[
    {id:'area',label:'Room area'},
    {id:'sqyd',label:'Square yards (incl. 10%)'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),P=num('price');
var area=L*W,sqyd=(area/9)*1.10;
set('main',sqyd.toFixed(1)+' sq yards');
set('area',area.toFixed(0)+' sq ft');
set('sqyd',sqyd.toFixed(1)+' sq yd');
set('cost',P>0?money(sqyd*P):'—');`,
  content:{
    intro:'Carpet is priced by the square yard. The calculator finds your room&rsquo;s square footage, adds 10% for trimming and seams, then divides by 9 to convert to square yards.',
    example:'<strong>Worked example — a 15&nbsp;ft × 12&nbsp;ft room:</strong><br>180 sq ft × 1.10 = 198 ÷ 9 = <strong>22 square yards</strong>.',
    h3:'Mind the roll width',
    p:'Carpet usually comes in 12 ft wide rolls. Rooms wider than 12 ft need a seam, which adds a little waste — the 10% allowance covers most cases.',
    faqs:[
      {q:'How do I convert square feet to square yards?',a:'Divide the square footage by <strong>9</strong> (a square yard is 3 ft × 3 ft).'},
      {q:'How much extra carpet should I order?',a:'About <strong>10%</strong> for cuts and seams; more for stairs or oddly shaped rooms.'}
    ]
  }
});

C.push({
  slug:'paver-calculator', emoji:'🧱', name:'Paver Calculator',
  tile:'Pavers needed for patios & walkways',
  title:'Paver Calculator — How Many Pavers Do I Need? (Patios and Walkways)',
  desc:'Paver calculator for patios and walkways. Enter area and paver size to estimate pavers with a 5% cut allowance, then plan a compacted gravel base and 1-inch bedding layer.',
  h1:'Paver Calculator', sub:'How many pavers do you need? Enter your area and paver size.',
  buy:"paver edging kits",
  buyingTip:"Measure the exposed perimeter separately for restraints. For example, a 10 by 12 foot patio against a 12 foot wall has 32 exposed feet.",
  inputs:[
    {id:'len',label:'Area length',hint:'(feet)',value:'12',step:'0.1'},
    {id:'wid',label:'Area width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'plen',label:'Paver length',hint:'(inches)',value:'8',step:'0.25'},
    {id:'pwid',label:'Paver width',hint:'(inches)',value:'4',step:'0.25'},
    {id:'price',label:'Price per paver',hint:'(optional, $)',value:'1.5',step:'0.25'}
  ],
  lines:[
    {id:'area',label:'Area to cover'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),PL=num('plen'),PW=num('pwid'),P=num('price');
var area=L*W,psf=(PL*PW)/144,pavers=psf>0?Math.ceil(area/psf*1.05):0;
set('main',pavers+' pavers');
set('area',area.toFixed(0)+' sq ft');
set('cost',P>0?money(pavers*P):'—');`,
  content:{
    intro:'It calculates your patio area and the surface area of one paver, divides to get the count, and adds 5% for cuts and breakage.',
    example:'<strong>Worked example — a 12&nbsp;ft × 10&nbsp;ft patio with 8&nbsp;×&nbsp;4 in pavers:</strong><br>120 sq ft ÷ 0.22 sq ft per paver × 1.05 = <strong>540 pavers</strong>.',
    h3:'Don&rsquo;t forget the base',
    p:'Start with the finished patio footprint, then calculate the pavers, base, and bedding as separate layers. For a simple rectangular layout, the calculator includes a 5% cut allowance; use 10% as a planning allowance for diagonal patterns, curves, or several small sections. A 12&nbsp;ft × 10&nbsp;ft patio needs 120 sq ft of pavers; at 5%, that is 126 sq ft of coverage before package rounding. Order the pavers by the manufacturer&rsquo;s stated square-foot coverage per pallet or bundle and round up to whole packages. A typical paver patio also needs a compacted 4–6 inch gravel base plus a 1-inch bedding layer; estimate those layers with the <a href="/gravel-calculator">gravel calculator</a> and <a href="/sand-calculator">sand calculator</a>. Plan excavation from the finished paver surface downward: paver thickness + 1-inch bedding layer + the specified compacted base depth. Set the finished elevation and slope first, then measure the excavation depth from that line—not from the current soil surface. Check the paver manufacturer&rsquo;s base-depth and edge-restraint requirements for the intended use, and measure curved borders separately before buying.',
    faqs:[
      {q:'How many pavers do I need per square foot?',a:'It depends on paver size — an 8×4 in paver covers about 0.22 sq ft, so roughly <strong>4.5 per square foot</strong>.'},
      {q:'How much extra for waste?',a:'Add about <strong>5%</strong>, or up to 10% for curved or diagonal patterns.'}
    ]
  }
});

C.push({
  slug:'sand-calculator', emoji:'🏖️', name:'Sand Calculator',
  tile:'Tons & cubic yards of sand',
  title:'Sand Calculator — How Much Sand Do I Need? (Tons & Yards)',
  desc:'Free sand calculator for paver bases, sandboxes and fill. Enter area and depth for cubic yards, tons, and estimated cost.',
  h1:'Sand Calculator', sub:'How much sand do you need? Enter the area and depth for cubic yards, tons, and cost.',
  buy:"paver screed rails",
  buyingTip:"Confirm the sand grade with your supplier. Pick rails for the bedding depth, excluding the compacted base underneath.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'12',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'depth',label:'Depth',hint:'(inches)',value:'1',step:'0.5'},
    {id:'price',label:'Price per ton',hint:'(optional, $)',value:'30',step:'1'}
  ],
  lines:[
    {id:'tons',label:'Estimated tons needed'},
    {id:'cf',label:'Cubic feet'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*W*(D/12),cy=cf/27,tons=cy*1.35;
set('main',(cy?cy.toFixed(2):'0')+' cubic yards');
set('tons',tons.toFixed(2)+' tons');
set('cf',cf.toFixed(1)+' cu ft');
set('cost',P>0?money(tons*P):'—');`,
  content:{
    intro:'It finds the volume of sand from your area and depth, converts to cubic yards, then to tons using a typical sand weight of about 1.35 tons per cubic yard.',
    example:'<strong>Worked example — a 12&nbsp;ft × 10&nbsp;ft paver base at 1&nbsp;inch:</strong><br>120 × (1 ÷ 12) = 10 cubic feet → ÷ 27 = <strong>0.37 cubic yards</strong> → about 0.5 tons.',
    h3:'How much sand under pavers?',
    p:'A 1-inch bedding layer of sand is standard under pavers, on top of a compacted gravel base.',
    faqs:[
      {q:'How many tons of sand in a cubic yard?',a:'About <strong>1.35 tons</strong> for dry sand; wet sand weighs a little more.'},
      {q:'What kind of sand goes under pavers?',a:'Use coarse <strong>concrete or paver sand</strong> for bedding — not fine play sand.'}
    ]
  }
});

C.push({
  slug:'asphalt-calculator', emoji:'🛣️', name:'Asphalt Calculator',
  tile:'Tons of asphalt for driveways',
  title:'Asphalt Calculator — How Much Asphalt Do I Need? (Tons)',
  desc:'Free asphalt calculator for driveways and lots. Enter area and thickness for tons of hot mix asphalt needed and estimated cost.',
  h1:'Asphalt Calculator', sub:'How much asphalt do you need? Enter area and thickness for tons and cost.',
  buy:"driveway marking flags",
  buyingTip:"Mark the paving boundary before requesting local quotes. Compare bids using the same compacted thickness and base preparation.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'40',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'depth',label:'Thickness',hint:'(inches)',value:'3',step:'0.5'},
    {id:'price',label:'Price per ton',hint:'(optional, $)',value:'120',step:'5'}
  ],
  lines:[
    {id:'area',label:'Area'},
    {id:'cf',label:'Cubic feet'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var area=L*W,cf=area*(D/12),tons=cf*145/2000;
set('main',tons.toFixed(2)+' tons');
set('area',area.toFixed(0)+' sq ft');
set('cf',cf.toFixed(1)+' cu ft');
set('cost',P>0?money(tons*P):'—');`,
  content:{
    intro:'It calculates the volume of asphalt from your area and thickness, then converts to tons using a compacted hot-mix weight of about 145 lb per cubic foot.',
    example:'<strong>Worked example — a 40&nbsp;ft × 12&nbsp;ft driveway at 3&nbsp;inches:</strong><br>480 sq ft × (3 ÷ 12) = 120 cubic feet × 145 ÷ 2000 = <strong>8.7 tons</strong>.',
    h3:'Measure irregular driveways by section',
    p:'For an L-shaped driveway, measure each rectangular section separately and add the areas before calculating tonnage. For a triangular flare or apron, use base × height ÷ 2. Use the finished paved area—not the lot size or the gravel base footprint—then enter the combined area as a matching rectangle or calculate each section separately and add the tonnage results. Asphalt is ordered by weight and compacts as it&rsquo;s rolled, so this estimate uses the finished compacted thickness that suppliers typically quote.',
    faqs:[
      {q:'How thick should an asphalt driveway be?',a:'A residential driveway is usually <strong>2–3 inches</strong> of asphalt over a 4–8 inch gravel base.'},
      {q:'How much does a ton of asphalt cover?',a:'At 2 inches thick, one ton covers roughly <strong>80 sq ft</strong>.'}
    ]
  }
});

C.push({
  slug:'roofing-calculator', emoji:'🏠', name:'Roofing Calculator',
  tile:'Squares & shingle bundles',
  title:'Roof Shingle Calculator: Bundles, Squares & Waste',
  desc:'Calculate roof shingle bundles and roofing squares from footprint and pitch. Includes a 10% waste allowance and a practical material-planning guide.',
  h1:'Roofing Calculator', sub:'How many shingles do you need? Enter your roof size and pitch.',
  buy:"roofing underlayment",
  buyingTip:"Compare net roll coverage after overlaps with roof area. Check whether the quote includes starter strips and ridge caps.",
  inputs:[
    {id:'len',label:'Roof length',hint:'(feet, footprint)',value:'40',step:'0.1'},
    {id:'wid',label:'Roof width',hint:'(feet, footprint)',value:'30',step:'0.1'},
    {id:'pitch',label:'Roof pitch',type:'select',options:[{v:'1.03',t:'Low (3/12)'},{v:'1.12',t:'Medium (6/12)',sel:true},{v:'1.25',t:'Steep (9/12)'},{v:'1.42',t:'Very steep (12/12)'}]},
    {id:'price',label:'Price per bundle',hint:'(optional, $)',value:'35',step:'1'}
  ],
  lines:[
    {id:'area',label:'Roof area'},
    {id:'squares',label:'Roofing squares'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),M=parseFloat(val('pitch'))||1,P=num('price');
var area=L*W*M,sq=area/100,bundles=Math.ceil(sq*3*1.10);
set('main',bundles+' bundles');
set('area',Math.round(area)+' sq ft');
set('squares',sq.toFixed(1)+' squares');
set('cost',P>0?money(bundles*P):'—');`,
  content:{
    intro:'It takes your roof&rsquo;s footprint, multiplies by a pitch factor to get the true sloped area, converts to roofing &ldquo;squares&rdquo; (100 sq ft each), then to shingle bundles at 3 bundles per square plus 10% waste.',
    example:'<strong>Worked example — a 40&nbsp;ft × 30&nbsp;ft footprint, 6/12 pitch:</strong><br>1,200 × 1.12 = 1,344 sq ft → 13.4 squares → <strong>45 bundles</strong> with waste.',
    h3:'Measure each roof plane separately before adding waste',
    p:'For a simple rectangular gable, enter the building&rsquo;s footprint (length × width as seen from above). For hips, dormers, additions, or intersecting roofs, measure each roof plane separately, calculate its sloped area, and add those areas before converting to squares. The 10% allowance is a starting point for a simple layout; increase it when valleys, hips, dormers, skylights, or many penetrations create cuts. The bundle estimate is for field shingles only; price starter-strip shingles, ridge caps, underlayment, flashing, and fasteners separately; measure rake edges and eaves for starter-strip shingles and ridges and hips for cap shingles. Confirm package coverage and the manufacturer&rsquo;s installation instructions before ordering.',
    faqs:[
      {q:'How many bundles of shingles are in a square?',a:'Many standard architectural shingle products use <strong>3 bundles per square</strong> (100 sq ft), but package coverage varies. Use the coverage printed on the exact shingle package to confirm bundles per square before ordering.'},
      {q:'How much extra should I allow for shingle waste?',a:'For a simple gable roof, 10% is a planning allowance; use 15% when hips, valleys, dormers, or many penetrations create more cuts.'},
      {q:'Are starter shingles and ridge caps included in this estimate?',a:'No. Estimate starter and ridge materials from linear feet, not roof squares, then use the manufacturer&rsquo;s coverage information to convert those lengths to packages.'}
    ]
  }
});

C.push({
  slug:'brick-calculator', emoji:'🧱', name:'Brick Calculator',
  tile:'Bricks needed for any wall',
  title:'Brick Calculator — How Many Bricks Do I Need?',
  desc:'Free brick calculator. Enter your wall size to find how many standard bricks you need, with waste allowance and estimated cost.',
  h1:'Brick Calculator', sub:'How many bricks do you need? Enter your wall size.',
  buy:"brick joint tools",
  buyingTip:"Check the actual brick dimensions and joint width against your estimate. Pick a jointer for the specified joint profile.",
  inputs:[
    {id:'len',label:'Wall length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'height',label:'Wall height',hint:'(feet)',value:'8',step:'0.1'},
    {id:'price',label:'Price per brick',hint:'(optional, $)',value:'0.6',step:'0.05'}
  ],
  lines:[
    {id:'area',label:'Wall area'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),H=num('height'),P=num('price');
var area=L*H,bricks=Math.ceil(area*7*1.05);
set('main',bricks+' bricks');
set('area',area.toFixed(0)+' sq ft');
set('cost',P>0?money(bricks*P):'—');`,
  content:{
    intro:'It calculates your wall area and multiplies by about 7 bricks per square foot — the standard for modular bricks with a 3/8-inch mortar joint — then adds 5% for cuts and breakage.',
    example:'<strong>Worked example — a 20&nbsp;ft × 8&nbsp;ft wall:</strong><br>160 sq ft × 7 × 1.05 = <strong>1,176 bricks</strong>.',
    h3:'Single vs. double layer',
    p:'This assumes a single-brick (veneer) face. A double-thickness structural wall needs roughly twice as many bricks.',
    faqs:[
      {q:'How many bricks per square foot?',a:'About <strong>7 modular bricks</strong> per square foot of wall with standard mortar joints.'},
      {q:'How much extra should I order?',a:'Add <strong>5%</strong> for breakage and cuts; keep a few spares for future repairs.'}
    ]
  }
});

C.push({
  slug:'concrete-block-calculator', emoji:'🟫', name:'Block Calculator',
  tile:'Cinder / concrete blocks for a wall',
  title:'Concrete Block Calculator — How Many Blocks Do I Need?',
  desc:'Free concrete block (cinder block) calculator. Enter your wall size for the number of 8×16 blocks needed, with waste and cost.',
  h1:'Concrete Block Calculator', sub:'How many blocks do you need? Enter your wall size.',
  buy:"masonry line blocks",
  buyingTip:"Count corner, cap and specialty blocks separately from the standard units. Check that line blocks fit the units you selected.",
  inputs:[
    {id:'len',label:'Wall length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'height',label:'Wall height',hint:'(feet)',value:'8',step:'0.1'},
    {id:'price',label:'Price per block',hint:'(optional, $)',value:'2',step:'0.1'}
  ],
  lines:[
    {id:'area',label:'Wall area'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),H=num('height'),P=num('price');
var area=L*H,blocks=Math.ceil(area*1.125*1.05);
set('main',blocks+' blocks');
set('area',area.toFixed(0)+' sq ft');
set('cost',P>0?money(blocks*P):'—');`,
  content:{
    intro:'A standard 8×16 inch concrete block covers about 0.89 sq ft of wall with mortar, so it takes roughly 1.125 blocks per square foot. The calculator applies that rate and adds 5% for waste.',
    example:'<strong>Worked example — a 20&nbsp;ft × 8&nbsp;ft wall:</strong><br>160 sq ft × 1.125 × 1.05 = <strong>189 blocks</strong>.',
    h3:'Blocks per square foot',
    p:'The 1.125 figure assumes the common 8×8×16 inch block. Half-height or specialty blocks will change the count.',
    faqs:[
      {q:'How many concrete blocks per square foot?',a:'About <strong>1.125 blocks</strong> per square foot for standard 8×16 inch units with mortar joints.'},
      {q:'How many blocks for a 20×8 wall?',a:'Roughly <strong>189 blocks</strong> including a 5% waste allowance.'}
    ]
  }
});

C.push({
  slug:'deck-stain-calculator', emoji:'🪣', name:'Deck Stain Calculator',
  tile:'Gallons of stain for a deck',
  title:'Deck Stain Calculator — How Much Stain Do I Need?',
  desc:'Free deck stain calculator. Enter your deck size and coats for the gallons of stain needed and estimated cost.',
  h1:'Deck Stain Calculator', sub:'How much stain do you need? Enter your deck size and coats.',
  buy:"deck stain applicator pads",
  buyingTip:"Check the label for coat count and coverage on weathered wood. Confirm the applicator is compatible with the stain.",
  inputs:[
    {id:'len',label:'Deck length',hint:'(feet)',value:'16',step:'0.1'},
    {id:'wid',label:'Deck width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'coats',label:'Coats',type:'select',options:[{v:'1',t:'1 coat',sel:true},{v:'2',t:'2 coats'}]},
    {id:'price',label:'Price per gallon',hint:'(optional, $)',value:'40',step:'1'}
  ],
  lines:[
    {id:'area',label:'Deck area'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),coats=parseInt(val('coats'),10)||1,P=num('price');
var area=L*W,gal=area*coats/200;
set('main',(Math.ceil(gal*10)/10).toFixed(1)+' gallons (buy '+Math.ceil(gal)+')');
set('area',area.toFixed(0)+' sq ft');
set('cost',P>0?money(Math.ceil(gal)*P):'—');`,
  content:{
    intro:'Deck stain covers about 200 sq ft per gallon on wood. The calculator multiplies your deck area by the number of coats and divides by that coverage.',
    example:'<strong>Worked example — a 16&nbsp;ft × 12&nbsp;ft deck, 1 coat:</strong><br>192 sq ft ÷ 200 = <strong>1 gallon</strong>.',
    h3:'Rough wood drinks more',
    p:'Old, dry, or rough-sawn boards soak up more stain, so coverage can drop to 150 sq ft per gallon. Round up if your deck is weathered.',
    faqs:[
      {q:'How much does a gallon of deck stain cover?',a:'About <strong>200 sq ft</strong> on smooth wood; less on rough or thirsty boards.'},
      {q:'Do I need one coat or two?',a:'Most penetrating stains are <strong>one coat</strong>; some semi-transparent and solid stains recommend two.'}
    ]
  }
});

C.push({
  slug:'grass-seed-calculator', emoji:'🌾', name:'Grass Seed Calculator',
  tile:'Pounds of seed by grass type',
  title:'Grass Seed Calculator — How Much Grass Seed Do I Need? (By Grass Type)',
  desc:'Free grass seed calculator. Pick your grass type (tall fescue, ryegrass, Kentucky bluegrass, bahia) and lawn size for the pounds of seed needed — new lawn or overseeding.',
  h1:'Grass Seed Calculator', sub:'How much grass seed do you need? Pick your grass type and lawn size.',
  buy:"lawn grass seed",
  buyingTip:"Compare the label rate for new lawns with the overseeding rate. Choose the rate for your project before rounding to whole bags.",
  inputs:[
    {id:'len',label:'Lawn length',hint:'(feet)',value:'50',step:'0.1'},
    {id:'wid',label:'Lawn width',hint:'(feet)',value:'40',step:'0.1'},
    {id:'grass',label:'Grass type',type:'select',options:[{v:'3|5',t:'General / mixed (3–5 lb)',sel:true},{v:'4|6',t:'Tall fescue (4–6 lb)'},{v:'5|8',t:'Perennial ryegrass (5–8 lb)'},{v:'2|3',t:'Kentucky bluegrass (2–3 lb)'},{v:'5|10',t:'Bahia (5–10 lb)'}]},
    {id:'mode',label:'Seeding type',type:'select',options:[{v:'new',t:'New lawn (full rate)',sel:true},{v:'over',t:'Overseeding (lighter rate)'}]},
    {id:'price',label:'Price per pound',hint:'(optional, $)',value:'5',step:'0.5'}
  ],
  lines:[
    {id:'area',label:'Lawn area'},
    {id:'rateUsed',label:'Rate applied'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),P=num('price');
var parts=(val('grass')||'3|5').split('|'),low=parseFloat(parts[0])||3,high=parseFloat(parts[1])||5;
var rate=val('mode')==='over'?low:high,area=L*W,lbs=area/1000*rate;
set('main',lbs.toFixed(1)+' pounds');
set('area',area.toFixed(0)+' sq ft');
set('rateUsed',rate+' lb / 1000 sq ft');
set('cost',P>0?money(Math.ceil(lbs)*P):'—');`,
  content:{
    intro:'Seeding rates depend on both the grass species and whether you&rsquo;re starting a new lawn or overseeding. Pick your grass type and the calculator applies the right rate per 1,000 sq ft — the heavier rate for a new lawn, a lighter rate for overseeding.',
    example:'<strong>Worked example — a 50&nbsp;ft × 40&nbsp;ft (2,000 sq ft) new lawn in tall fescue (6 lb / 1,000 sq ft):</strong><br>2,000 ÷ 1,000 × 6 = <strong>12 pounds</strong> of seed.',
    h3:'Why grass type matters',
    p:'Seed size, growth habit, and germination speed change how much you need. Spreading grasses like Kentucky bluegrass (2–3 lb) need less; bunch-type or large-seeded grasses like tall fescue (4–6 lb), perennial ryegrass (5–8 lb), and bahia (5–10 lb) need more. A new lawn uses roughly double the overseeding rate.',
    faqs:[
      {q:'How much grass seed per 1,000 sq ft by type?',a:'For a new lawn, roughly: Kentucky bluegrass <strong>2–3 lb</strong>, tall fescue <strong>4–6 lb</strong>, perennial ryegrass <strong>5–8 lb</strong>, and bahia <strong>5–10 lb</strong> per 1,000 sq ft.'},
      {q:'How much seed for overseeding vs a new lawn?',a:'Overseeding uses about <strong>half</strong> the new-lawn rate — enough to thicken existing turf without crowding it.'}
    ]
  }
});

C.push({
  slug:'plywood-calculator', emoji:'🟧', name:'Plywood Calculator',
  tile:'Sheets for subfloor & sheathing',
  title:'Plywood Calculator — How Many Sheets of Plywood Do I Need?',
  desc:'Free plywood calculator for subfloor and sheathing. Enter the area for the number of 4×8 sheets needed, with waste and cost.',
  h1:'Plywood Calculator', sub:'How much plywood do you need? Enter the area to cover.',
  buy:"plywood cutting guides",
  buyingTip:"Map cuts onto sheets with the required grain direction. Leave room for blade width between adjacent pieces.",
  inputs:[
    {id:'len',label:'Area length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'wid',label:'Area width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'price',label:'Price per sheet',hint:'(optional, $)',value:'45',step:'1'}
  ],
  lines:[
    {id:'area',label:'Area to cover'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),P=num('price');
var area=L*W,sheets=Math.ceil(area*1.10/32);
set('main',sheets+' sheets');
set('area',area.toFixed(0)+' sq ft');
set('cost',P>0?money(sheets*P):'—');`,
  content:{
    intro:'A 4×8 ft sheet of plywood covers 32 sq ft. The calculator divides your area by 32 and adds 10% for cuts and waste.',
    example:'<strong>Worked example — a 20&nbsp;ft × 12&nbsp;ft subfloor:</strong><br>240 sq ft × 1.10 = 264 ÷ 32 = <strong>9 sheets</strong>.',
    h3:'Subfloor, sheathing or roof?',
    p:'The sheet math is the same for floors, walls and roofs — just enter the total area you&rsquo;re covering. Thickness affects price, not sheet count.',
    faqs:[
      {q:'How many square feet in a sheet of plywood?',a:'A standard 4×8 ft sheet covers <strong>32 square feet</strong>.'},
      {q:'How much extra plywood should I buy?',a:'About <strong>10%</strong> to cover offcuts and the occasional damaged sheet.'}
    ]
  }
});

C.push({
  slug:'baseboard-calculator', emoji:'📏', name:'Baseboard Calculator',
  tile:'Linear feet of trim & molding',
  title:'Baseboard Calculator: Linear Feet, Waste & Board Lengths',
  desc:'Baseboard calculator for linear feet of trim. Subtract doorway openings, add 10% waste, and plan stock lengths before buying molding.',
  h1:'Baseboard Calculator', sub:'How much baseboard do you need? Enter your room size and doorways.',
  buy:"baseboard trim cutting guides",
  buyingTip:"List continuous wall lengths before choosing stock sizes. A single 11 foot run may need a 12 foot stick to avoid a joint.",
  inputs:[
    {id:'len',label:'Room length',hint:'(feet)',value:'12',step:'0.1'},
    {id:'wid',label:'Room width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'doors',label:'Doorways',hint:'(3 ft each, subtracted)',value:'1',step:'1'},
    {id:'price',label:'Price per linear foot',hint:'(optional, $)',value:'2',step:'0.25'}
  ],
  lines:[
    {id:'perim',label:'Room perimeter'},
    {id:'linft',label:'With 10% waste'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),doors=intval('doors'),P=num('price');
var perim=Math.max(0,2*(L+W)-doors*3),linft=perim*1.10;
set('main',Math.ceil(linft)+' linear feet');
set('perim',perim.toFixed(0)+' ft');
set('linft',linft.toFixed(0)+' ft');
set('cost',P>0?money(Math.ceil(linft)*P):'—');`,
  content:{
    intro:'The calculator adds your room&rsquo;s perimeter, subtracts 3 feet for each doorway opening, then adds 10% for miter cuts and waste at corners. The calculator uses 3 feet per doorway as a quick planning deduction; measure wider openings separately before buying trim.',
    example:'<strong>Worked example — a 12&nbsp;ft × 12&nbsp;ft room with one 3&nbsp;ft doorway:</strong><br>For a 12 × 12 ft room with one 3 ft doorway: (2 × (12 + 12) − 3) × 1.10 = 49.5 ft, so the calculator rounds up to <strong>50 linear feet</strong>.',
    h3:'Plan board lengths, not just total footage',
    p:'Trim is sold in fixed lengths (8, 12, and 16 ft). Make a wall-by-wall cut list before choosing stock lengths: use one piece on a wall when possible, put scarf joints away from outside corners, and reserve longer boards for the longest uninterrupted runs. Keep usable offcuts for short returns and closets. If you are also sizing ceiling trim, use the <a href="/crown-molding-calculator">crown molding calculator</a>.',
    faqs:[
      {q:'How do I measure for baseboard?',a:'Add the length of every wall (the room perimeter). Add the widths of only the openings that will not receive baseboard; do not subtract door casing or a doorway with trim that returns to the wall.'},
      {q:'How much extra trim should I buy?',a:'This calculator adds <strong>10%</strong> for miter cuts and mistakes. A room with many short walls, outside corners, or returns may need a wall-by-wall cut list rather than relying on a percentage alone.'}
    ]
  }
});

C.push({
  slug:'pool-volume-calculator', emoji:'🏊', name:'Pool Volume Calculator',
  tile:'Gallons of water in a pool',
  title:'Pool Volume Calculator — How Many Gallons Is My Pool?',
  desc:'Free pool volume calculator. Enter your pool size and average depth to find how many gallons of water it holds.',
  h1:'Pool Volume Calculator', sub:'How many gallons is your pool? Enter the size and average depth.',
  buy:"pool water test kits",
  buyingTip:"Check your pool volume against the original specifications if available. Choose a test kit for your sanitizer system before buying treatments.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'32',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'16',step:'0.1'},
    {id:'depth',label:'Average depth',hint:'(feet)',value:'5',step:'0.1'}
  ],
  lines:[
    {id:'area',label:'Surface area'},
    {id:'cf',label:'Volume in cubic feet'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth');
var area=L*W,cf=area*D,gal=cf*7.48;
set('main',Math.round(gal).toLocaleString()+' gallons');
set('area',area.toFixed(0)+' sq ft');
set('cf',cf.toFixed(0)+' cu ft');`,
  content:{
    intro:'It multiplies length × width × average depth for the volume in cubic feet, then converts to gallons (one cubic foot holds about 7.48 gallons).',
    example:'<strong>Worked example — a 32&nbsp;ft × 16&nbsp;ft pool, 5&nbsp;ft average depth:</strong><br>512 sq ft × 5 = 2,560 cubic feet × 7.48 = <strong>≈19,150 gallons</strong>.',
    h3:'Use the average depth',
    p:'For a pool with a shallow and deep end, average the two depths. Knowing the gallons is essential for dosing chlorine and other chemicals correctly.',
    faqs:[
      {q:'How do I calculate pool gallons?',a:'Length × width × average depth × <strong>7.48</strong> for a rectangular pool.'},
      {q:'Why does pool volume matter?',a:'Every chemical dose — chlorine, shock, algaecide — is based on the number of gallons.'}
    ]
  }
});

C.push({
  slug:'excavation-calculator', emoji:'🚜', name:'Excavation Calculator',
  tile:'Cubic yards of dirt to dig or haul',
  title:'Excavation Calculator — How Many Cubic Yards of Dirt?',
  desc:'Free excavation / dirt calculator. Enter area and depth for the cubic yards of soil to dig out or haul away, plus truckloads and cost.',
  h1:'Excavation Calculator', sub:'How much dirt are you digging? Enter area and depth for cubic yards and truckloads.',
  buy:"measuring wheels",
  buyingTip:"Mark and measure separate sections of the dig. Ask haulers whether they price excavated loose volume or in-place volume.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'20',step:'0.1'},
    {id:'depth',label:'Depth',hint:'(inches)',value:'12',step:'1'},
    {id:'price',label:'Haul cost per cubic yard',hint:'(optional, $)',value:'25',step:'1'}
  ],
  lines:[
    {id:'cf',label:'Cubic feet'},
    {id:'loads',label:'Dump-truck loads (10 cu yd)'},
    {id:'cost',label:'Estimated haul cost'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*W*(D/12),cy=cf/27,loads=Math.ceil(cy/10);
set('main',cy.toFixed(2)+' cubic yards');
set('cf',cf.toFixed(0)+' cu ft');
set('loads',loads+' loads');
set('cost',P>0?money(cy*P):'—');`,
  content:{
    intro:'It calculates the volume of soil from your dig area and depth, converts to cubic yards, and estimates how many standard 10-yard dump-truck loads you&rsquo;ll need to haul it away.',
    example:'<strong>Worked example — a 20&nbsp;ft × 20&nbsp;ft area dug 12&nbsp;inches deep:</strong><br>400 × 1 = 400 cubic feet ÷ 27 = <strong>14.8 cubic yards</strong> → 2 truck loads.',
    h3:'Soil swells when dug',
    p:'Loosened soil takes up 15–25% more space than it did in the ground, so hauling volume runs a bit higher than this in-ground estimate.',
    faqs:[
      {q:'How many cubic yards in a dump truck?',a:'A standard dump truck holds about <strong>10–14 cubic yards</strong> of soil.'},
      {q:'How do I calculate dirt to remove?',a:'Multiply length × width × depth (in feet), then divide by 27 for cubic yards.'}
    ]
  }
});

C.push({
  slug:'wallpaper-calculator', emoji:'🖼️', name:'Wallpaper Calculator',
  tile:'Rolls needed for any room',
  title:'Wallpaper Calculator — How Many Rolls of Wallpaper Do I Need?',
  desc:'Free wallpaper calculator. Enter your room size and roll coverage for the number of rolls needed, with waste and estimated cost.',
  h1:'Wallpaper Calculator', sub:'How much wallpaper do you need? Enter your room size and roll type.',
  buy:"wallpaper smoothing tools",
  buyingTip:"Use the pattern repeat to count full strips per roll. Confirm the packaged roll length and match dye lots.",
  inputs:[
    {id:'len',label:'Room length',hint:'(feet)',value:'12',step:'0.1'},
    {id:'wid',label:'Room width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'height',label:'Wall height',hint:'(feet)',value:'8',step:'0.1'},
    {id:'roll',label:'Roll type',type:'select',options:[{v:'25',t:'Single roll (~25 sq ft)',sel:true},{v:'50',t:'Double roll (~50 sq ft)'}]},
    {id:'price',label:'Price per roll',hint:'(optional, $)',value:'35',step:'1'}
  ],
  lines:[
    {id:'area',label:'Wall area'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),H=num('height'),cov=parseFloat(val('roll'))||25,P=num('price');
var wall=2*(L+W)*H,rolls=cov>0?Math.ceil(wall*1.15/cov):0;
set('main',rolls+' rolls');
set('area',Math.round(wall)+' sq ft');
set('cost',P>0?money(rolls*P):'—');`,
  content:{
    intro:'It measures your wall area (room perimeter × wall height) and adds 15% for pattern matching and trimming, then divides by the usable coverage of one roll.',
    example:'<strong>Worked example — a 12&nbsp;ft × 12&nbsp;ft room, 8&nbsp;ft walls, single rolls:</strong><br>Perimeter 48 × 8 = 384 sq ft × 1.15 = 442 ÷ 25 = <strong>18 rolls</strong>.',
    h3:'Patterns need more',
    p:'Big repeating patterns waste more at each seam. For a large pattern repeat, bump your order up by another roll or two.',
    faqs:[
      {q:'How much wallpaper do I need for one room?',a:'Measure the wall area and divide by the roll&rsquo;s usable coverage — most single rolls cover about <strong>25 sq ft</strong> after trimming.'},
      {q:'Should I buy single or double rolls?',a:'Double rolls have fewer seams and less waste on tall walls, but single rolls are easier to handle.'}
    ]
  }
});

C.push({
  slug:'insulation-calculator', emoji:'🧊', name:'Insulation Calculator',
  tile:'Bags or batts to cover an area',
  title:'Insulation Calculator — Bags &amp; Batts by R-Value Coverage',
  desc:'Calculate insulation bags or batt packs by square footage and R-value coverage. Plan attic and wall insulation quantities, rounding, and cost.',
  h1:'Insulation Calculator', sub:'Calculate bags or batt packs from your net area and the package coverage for the R-value you plan to install.',
  buy:"insulation support wires",
  buyingTip:"Measure cavity width and depth before selecting a product. Check the span of supports against the actual joist spacing.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'30',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'25',step:'0.1'},
    {id:'cov',label:'Coverage per bag/pack',hint:'(sq ft)',value:'40',step:'1'},
    {id:'price',label:'Price per bag/pack',hint:'(optional, $)',value:'45',step:'1'}
  ],
  lines:[
    {id:'area',label:'Area to insulate'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),cov=num('cov'),P=num('price');
var area=L*W,packs=cov>0?Math.ceil(area/cov):0;
set('main',packs+' bags / packs');
set('area',area.toFixed(0)+' sq ft');
set('cost',P>0?money(packs*P):'—');`,
  content:{
    intro:'The calculator divides the net area you&rsquo;re insulating by the square footage that one bag of blown-in insulation or one batt pack covers at your selected R-value. Choose the package coverage that matches both the insulation type and the installed R-value; the same package can cover a different area at a different thickness.',
    example:'<strong>Worked example — a 30&nbsp;ft × 25&nbsp;ft attic, 40 sq ft per bag:</strong><br>30 × 25 = 750 sq ft. 750 ÷ 40 = 18.75, so round up to <strong>19 bags</strong>.',
    h3:'Measure the net area, then round the order up',
    p:'Measure each attic floor or wall section separately, subtract areas you will not insulate, then add the net square footage. Round up to whole bags or packs and allow a small cushion for cut batts, irregular bays, and settling. For batts, verify the product width matches your stud or joist spacing. For an unfinished wall project, estimate covering material with the <a href="/drywall-calculator">drywall calculator</a>.',
    faqs:[
      {q:'How do I know how many bags of insulation I need?',a:'Multiply length by width for each section, subtract exclusions, then divide the net area by the package coverage for your target R-value and round up.'},
      {q:'Does insulation coverage change with R-value?',a:'Yes. Higher R-values require more thickness, so a bag of blown-in insulation can cover fewer square feet. Use the manufacturer&rsquo;s coverage chart for the exact R-value and product.'},
      {q:'Should I add extra insulation for waste?',a:'Round up to full packages. A small cushion can help with irregular bays, cut batts, and settling, but confirm the product instructions and local requirements before purchasing.'},
      {q:'What R-value do I need for an attic?',a:'Requirements vary by climate zone and local code. Check the applicable code and the manufacturer&rsquo;s installation instructions before selecting a target R-value.'}
    ]
  }
});

C.push({
  slug:'crown-molding-calculator', emoji:'👑', name:'Crown Molding Calculator',
  tile:'Linear feet of crown molding',
  title:'Crown Molding Calculator — Linear Feet, Stock Lengths &amp; Waste',
  desc:'Calculate crown molding linear feet, add a practical miter waste allowance, and plan whole stock lengths for a room.',
  h1:'Crown Molding Calculator', sub:'Estimate ceiling perimeter, add a miter-cut allowance, then convert the result into the stock lengths your supplier carries.' ,
  buy:"crown molding cutting jigs",
  buyingTip:"List inside and outside corners separately. Match the jig to the spring angle of the molding profile.",
  inputs:[
    {id:'len',label:'Room length',hint:'(feet)',value:'14',step:'0.1'},
    {id:'wid',label:'Room width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'price',label:'Price per linear foot',hint:'(optional, $)',value:'3',step:'0.25'}
  ],
  lines:[
    {id:'perim',label:'Ceiling perimeter'},
    {id:'linft',label:'With 12% waste'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),P=num('price');
var perim=2*(L+W),linft=perim*1.12;
set('main',Math.ceil(linft)+' linear feet');
set('perim',perim.toFixed(0)+' ft');
set('linft',linft.toFixed(0)+' ft');
set('cost',P>0?money(Math.ceil(linft)*P):'—');`,
  content:{
    intro:'Crown molding runs around the ceiling perimeter. For a room with four walls, add every wall length; do not use the floor area. The calculator adds 12% for the compound miter cuts at corners, which use more material than a straight trim cut.',
    example:'<strong>Worked example — a 14&nbsp;ft × 12&nbsp;ft room:</strong><br>A 14 ft × 12 ft room has a 52 ft ceiling perimeter. 52 × 1.12 = <strong>59 linear feet</strong>. If the available molding comes in 8 ft lengths, 59 ÷ 8 = 7.375, so buy <strong>8 lengths</strong>.',
    h3:'Plan cuts around the stock lengths you can buy',
    p:'Divide the waste-adjusted total by the stock length you can actually buy, then round up to whole pieces. Lay out long runs before cutting so offcuts can serve shorter walls where the profile and finish match. Buy an extra length when a long wall, a visible outside corner, or a complex return leaves little usable offcut. Compare straight-trim quantities with the <a href="/baseboard-calculator">baseboard calculator</a>.',
    faqs:[
      {q:'How do I measure for crown molding?',a:'Add every wall length at ceiling height to get the perimeter, then add an allowance for miter cuts before converting the total to the stock lengths you can buy.'},
      {q:'How many crown molding pieces should I buy?',a:'Divide the waste-adjusted linear feet by the length of one piece sold by your supplier and round up. Account for long unbroken runs and outside corners that cannot use short offcuts.'},
      {q:'Why does crown molding waste more than baseboard?',a:'Crown is cut at compound angles, so corners need longer setup cuts and mistakes can consume more of a board than straight baseboard cuts.'}
    ]
  }
});

C.push({
  slug:'stud-calculator', emoji:'🔨', name:'Wall Stud Calculator',
  tile:'Studs & plates for framing a wall',
  title:'Stud Calculator — How Many Studs Do I Need to Frame a Wall?',
  desc:'Free wall stud calculator. Enter the wall length and stud spacing for the number of studs and plate lumber needed, plus cost.',
  h1:'Wall Stud Calculator', sub:'How many studs do you need? Enter the wall length and spacing.',
  buy:"framing layout tools",
  buyingTip:"Separate common studs from extras for corners and openings. Match the layout tool to the specified on-center spacing.",
  inputs:[
    {id:'len',label:'Wall length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'spacing',label:'Stud spacing',type:'select',options:[{v:'16',t:'16 in on center',sel:true},{v:'24',t:'24 in on center'}]},
    {id:'price',label:'Price per stud',hint:'(optional, $)',value:'4',step:'0.25'}
  ],
  lines:[
    {id:'plates',label:'Plate lumber (top + bottom)'},
    {id:'cost',label:'Estimated cost (studs)'}
  ],
  body:`var L=num('len'),sp=parseFloat(val('spacing'))||16,P=num('price');
var studs=Math.ceil(L*12/sp)+1;
set('main',studs+' studs');
set('plates',Math.ceil(L*2)+' ft');
set('cost',P>0?money(studs*P):'—');`,
  content:{
    intro:'It places one stud every 16 or 24 inches along the wall and adds one for the end, then figures the top and bottom plate lumber as twice the wall length.',
    example:'<strong>Worked example — a 20&nbsp;ft wall at 16&nbsp;in on center:</strong><br>240 in ÷ 16 = 15, plus 1 end stud = <strong>16 studs</strong>, plus 40 ft of plate lumber.',
    h3:'Add for openings and corners',
    p:'Doors, windows and corners need extra studs (king studs, jacks, cripples). Add a few more studs per opening on top of this base count.',
    faqs:[
      {q:'How many studs do I need for a 20 ft wall?',a:'About <strong>16 studs</strong> at 16-inch spacing, before adding extras for openings and corners.'},
      {q:'Is 16 or 24 inch spacing better?',a:'16-inch is standard and stronger; 24-inch uses less lumber and is allowed for many non-load-bearing walls.'}
    ]
  }
});

C.push({
  slug:'mortar-calculator', emoji:'🪣', name:'Mortar Calculator',
  tile:'Bags of mortar for brick or block',
  title:'Mortar Calculator — How Many Bags of Mortar Do I Need?',
  desc:'Free mortar calculator. Enter the number of bricks or blocks for the bags of mortar mix needed and estimated cost.',
  h1:'Mortar Calculator', sub:'How much mortar do you need? Enter your brick or block count.',
  buy:"masonry mortar mixing tubs",
  buyingTip:"Check whether the mix includes sand. Compare finished yield per bag using the planned joint thickness.",
  inputs:[
    {id:'count',label:'Number of units',hint:'(bricks or blocks)',value:'500',step:'1'},
    {id:'type',label:'Unit type',type:'select',options:[{v:'brick',t:'Bricks',sel:true},{v:'block',t:'Concrete blocks'}]},
    {id:'price',label:'Price per bag',hint:'(optional, $)',value:'8',step:'0.5'}
  ],
  lines:[
    {id:'units',label:'Units to lay'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var n=intval('count'),type=val('type'),P=num('price');
var per=type==='block'?30:125,bags=Math.ceil(n/per);
set('main',bags+' bags');
set('units',n+' '+(type==='block'?'blocks':'bricks'));
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'A standard 70&nbsp;lb bag of mortar lays roughly 125 bricks or 30 concrete blocks. The calculator divides your unit count by that rate and rounds up.',
    example:'<strong>Worked example — 500 bricks:</strong><br>500 ÷ 125 = <strong>4 bags</strong> of mortar mix.',
    h3:'Joint size changes it',
    p:'Thicker mortar joints use more mix. These figures assume a standard 3/8-inch joint; wider joints or hollow blocks filled with mortar will need more.',
    faqs:[
      {q:'How many bricks does a bag of mortar lay?',a:'About <strong>125 bricks</strong> per 70&nbsp;lb bag with a standard joint.'},
      {q:'How much mortar for concrete block?',a:'Roughly one bag per <strong>30 blocks</strong>.'}
    ]
  }
});

C.push({
  slug:'rebar-calculator', emoji:'🔩', name:'Rebar Calculator',
  tile:'Rebar for a slab grid',
  title:'Rebar Calculator — How Much Rebar Do I Need for a Slab?',
  desc:'Free rebar calculator. Enter your slab size and grid spacing for the linear feet of rebar and number of bars needed.',
  h1:'Rebar Calculator', sub:'How much rebar do you need? Enter your slab size and grid spacing.',
  buy:"rebar tie wire",
  buyingTip:"Count intersections separately from bar length. Use the project schedule for tie spacing, laps and support requirements.",
  inputs:[
    {id:'len',label:'Slab length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'wid',label:'Slab width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'spacing',label:'Grid spacing',hint:'(inches)',value:'16',step:'1'},
    {id:'barlen',label:'Bar length',hint:'(feet)',value:'20',step:'1'},
    {id:'price',label:'Price per bar',hint:'(optional, $)',value:'9',step:'0.5'}
  ],
  lines:[
    {id:'linft',label:'Total rebar length'},
    {id:'gridbars',label:'Grid bars (both directions)'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),sp=num('spacing')||16,BL=num('barlen')||20,P=num('price');
var nL=Math.floor(W*12/sp)+1,nW=Math.floor(L*12/sp)+1,lin=nL*L+nW*W,bars=BL>0?Math.ceil(lin/BL):0;
set('main',bars+' bars');
set('linft',Math.round(lin)+' ft');
set('gridbars',(nL+nW)+' bars');
set('cost',P>0?money(bars*P):'—');`,
  content:{
    intro:'It lays out a grid of rebar at your chosen spacing in both directions, totals the linear feet, and divides by your bar length to get how many bars to buy.',
    example:'<strong>Worked example — a 20&nbsp;ft × 12&nbsp;ft slab, 16&nbsp;in grid, 20&nbsp;ft bars:</strong><br>≈400 linear feet of rebar → <strong>20 bars</strong>.',
    h3:'Don&rsquo;t forget overlap',
    p:'Where bars meet end-to-end they must overlap (about 40× the bar diameter). For long runs, add a bit extra for these laps.',
    faqs:[
      {q:'What spacing should rebar be in a slab?',a:'A <strong>12–18 inch grid</strong> is common for residential slabs; check your project&rsquo;s requirements.'},
      {q:'How much rebar for a 20×12 slab?',a:'About <strong>400 linear feet</strong> on a 16-inch grid — roughly 20 bars of 20 ft.'}
    ]
  }
});

C.push({
  slug:'retaining-wall-calculator', emoji:'🪨', name:'Retaining Wall Calculator',
  tile:'Blocks for a retaining wall',
  title:'Retaining Wall Calculator — How Many Blocks Do I Need?',
  desc:'Free retaining wall block calculator. Enter wall length, height and block size for the number of blocks, courses, and cost.',
  h1:'Retaining Wall Calculator', sub:'How many blocks do you need? Enter your wall size and block size.',
  buy:"retaining wall drainage fabric",
  buyingTip:"Order caps by wall length and blocks by face area. Check the wall system’s drainage details before choosing fabric.",
  inputs:[
    {id:'len',label:'Wall length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'height',label:'Wall height',hint:'(feet)',value:'3',step:'0.1'},
    {id:'blocklen',label:'Block length',hint:'(inches)',value:'12',step:'0.25'},
    {id:'blockht',label:'Block height',hint:'(inches)',value:'4',step:'0.25'},
    {id:'price',label:'Price per block',hint:'(optional, $)',value:'4',step:'0.25'}
  ],
  lines:[
    {id:'courses',label:'Courses (rows) high'},
    {id:'percourse',label:'Blocks per course'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),H=num('height'),BL=num('blocklen')||12,BH=num('blockht')||4,P=num('price');
var per=BL>0?Math.ceil(L*12/BL):0,courses=BH>0?Math.ceil(H*12/BH):0,total=per*courses;
set('main',total+' blocks');
set('courses',courses+' rows');
set('percourse',per+' per row');
set('cost',P>0?money(total*P):'—');`,
  content:{
    intro:'It works out how many blocks fit in one row along the wall, how many rows tall the wall is, and multiplies the two for the total block count.',
    example:'<strong>Worked example — a 20&nbsp;ft long, 3&nbsp;ft high wall with 12&nbsp;×&nbsp;4 in blocks:</strong><br>20 blocks per row × 9 rows = <strong>180 blocks</strong>.',
    h3:'Plan a buried base course',
    p:'The bottom row of a retaining wall should sit below grade on a compacted gravel base. Include that buried course in your height when ordering.',
    faqs:[
      {q:'How many blocks for a retaining wall?',a:'Multiply blocks-per-row by the number of rows — about <strong>180 blocks</strong> for a 20&nbsp;ft × 3&nbsp;ft wall with standard blocks.'},
      {q:'How tall can a DIY retaining wall be?',a:'Walls over about <strong>3–4 feet</strong> usually need engineering and permits — check local rules.'}
    ]
  }
});

C.push({
  slug:'compost-calculator', emoji:'♻️', name:'Compost Calculator',
  tile:'Cubic yards & bags of compost',
  title:'How Much Compost Do I Need? Compost Calculator for Yards & Bags',
  desc:'Find how much compost you need for a garden bed in cubic yards or bags. Choose your bag\'s volume, enter bed size and depth, then compare bulk and bagged volume.',
  h1:'How Much Compost Do I Need? Calculator', sub:'Calculate compost volume for a bed, then compare bulk cubic yards with bagged coverage.',
  buy:"garden compost",
  buyingTip:"Compare cubic feet per bag with your total. Check whether the product is a soil amendment or a ready-to-plant mix.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'depth',label:'Depth',hint:'(inches)',value:'2',step:'0.5'},
    {id:'bagsize',label:'Bag volume',type:'select',options:[{v:'1.5',t:'1.5 cu ft bag',sel:true},{v:'2',t:'2 cu ft bag'}]},
    {id:'price',label:'Price per bag',hint:'(optional, $)',value:'5',step:'0.5'}
  ],
  lines:[
    {id:'cf',label:'Cubic feet needed'},
    {id:'bags',label:'Bags needed'},
    {id:'cost',label:'Estimated cost (bags)'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),B=parseFloat(val('bagsize'))||1.5,P=num('price');
var cf=L*W*(D/12),cy=cf/27,bags=Math.ceil(cf/B);
set('main',(cy?cy.toFixed(2):'0')+' cubic yards');
set('cf',cf.toFixed(1)+' cu ft');
set('bags',bags+' bags');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'The calculator multiplies bed area by spread depth to find volume, then converts that volume to cubic yards for bulk compost and the bag volume you select. It rounds bag purchases up to whole bags; the optional price is your own planning estimate.',
    example:'<strong>Worked example — a 20&nbsp;ft × 10&nbsp;ft bed at 2&nbsp;inches:</strong><br>For a 20 ft × 10 ft bed at 2 inches, the calculator uses 200 × (2 ÷ 12) = 33.3 cubic feet. Divide by 27 for <strong>1.23 cubic yards</strong>, or round 33.3 ÷ 1.5 up to <strong>23 bags</strong>.',
    h3:'Choose depth, then buy by volume',
    p:'A 1–2 inch top dressing is a common planning range for established beds; work a deeper amendment into a new bed only when it fits the planting plan. As a quick check, a 1-inch layer over 100 square feet uses 8.3 cubic feet, or about 0.31 cubic yards. Bulk compost is commonly sold by the cubic yard, while bags list a cubic-foot volume. Use the bag\'s printed volume—not its weight—to compare it with this calculator, because bag weights vary with moisture and product. Measure separate beds individually, add the volumes, and round bulk orders according to the supplier\'s delivery increment. For a new <a href="/raised-bed-soil-calculator">raised bed</a>, calculate its fill separately; for a surface cover, use the <a href="/mulch-calculator">mulch calculator</a>.',
    faqs:[
      {q:'How many bags of compost are in a cubic yard?',a:'A cubic yard is 27 cubic feet, so it takes <strong>18 bags</strong> at 1.5 cubic feet each. Always check the volume printed on your chosen bag.'},
      {q:'How deep should I spread compost?',a:'For an established bed, a <strong>1–2 inch</strong> top dressing is a practical planning range. Select the depth that fits your soil and planting plan.'},
      {q:'How much compost do I need for 100 square feet?',a:'At 2 inches, 100 × (2 ÷ 12) = 16.7 cubic feet, or 0.62 cubic yards. That is 12 bags at 1.5 cubic feet each after rounding up. For a 1-inch layer, use half that volume.'},
      {q:'Do I need to order extra compost for settling?',a:'For a surface application, calculate the depth you plan to spread and buy in the supplier\'s practical increment. If you are filling a low spot or building up a new bed, measure the finished depth you need rather than adding an arbitrary extra percentage.'},
      {q:'Should I buy compost by the bag or cubic yard?',a:'Compare both options by volume. Divide the bulk price by 27 for a cost per cubic foot, then compare it with the bag\'s listed cubic-foot volume, including any delivery charge.'},
      {q:'How do I calculate compost for a circular bed?',a:'Measure the diameter across the bed, divide it by 2 for the radius, then multiply π × radius × radius for square feet. A 10-foot-diameter bed is about 78.5 square feet; at 2 inches deep it needs about 13.1 cubic feet, or 0.49 cubic yards, before bag rounding.'}
    ]
  }
});

C.push({
  slug:'raised-bed-soil-calculator', emoji:'🥕', name:'Raised Bed Soil Calculator',
  tile:'Soil to fill a raised garden bed',
  title:'Raised Bed Soil Calculator — How Much Soil to Fill a Raised Bed?',
  desc:'Free raised bed soil calculator. Enter your bed length, width and depth for the cubic feet, bags, and cost of soil to fill it.',
  h1:'Raised Bed Soil Calculator', sub:'How much soil do you need? Enter your raised bed size.',
  buy:"raised bed soil mix",
  buyingTip:"Measure the interior fill height after accounting for existing soil. Price each blend component separately if mixing your own.",
  inputs:[
    {id:'len',label:'Bed length',hint:'(feet)',value:'4',step:'0.1'},
    {id:'wid',label:'Bed width',hint:'(feet)',value:'4',step:'0.1'},
    {id:'depth',label:'Fill depth',hint:'(inches)',value:'10',step:'0.5'},
    {id:'price',label:'Price per bag',hint:'(optional, $)',value:'6',step:'0.5'}
  ],
  lines:[
    {id:'cy',label:'Cubic yards'},
    {id:'bags',label:'Bags (1.5 cu ft each)'},
    {id:'cost',label:'Estimated cost (bags)'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*W*(D/12),cy=cf/27,bags=Math.ceil(cf/1.5);
set('main',cf.toFixed(1)+' cubic feet');
set('cy',cy.toFixed(2)+' cu yd');
set('bags',bags+' bags');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'It multiplies the bed&rsquo;s length, width and fill depth to find the volume of soil, shown in cubic feet, bags, and cubic yards.',
    example:'<strong>Worked example — a 4&nbsp;ft × 4&nbsp;ft bed filled 10&nbsp;inches deep:</strong><br>16 × (10 ÷ 12) = 13.3 cubic feet → about <strong>9 bags</strong>.',
    h3:'A money-saving mix',
    p:'Filling deep beds entirely with bagged soil gets expensive. Many gardeners fill the bottom third with logs, leaves or cheaper fill, then top with quality soil.',
    faqs:[
      {q:'How much soil for a 4×4 raised bed?',a:'About <strong>13 cubic feet</strong> at a 10-inch fill depth — roughly 9 bags.'},
      {q:'What soil goes in a raised bed?',a:'A blend of topsoil, compost and aeration (like perlite) — often sold as &ldquo;raised bed mix&rdquo;.'}
    ]
  }
});

C.push({
  slug:'fertilizer-calculator', emoji:'🧪', name:'Fertilizer Calculator',
  tile:'Bags of fertilizer for a lawn',
  title:'Fertilizer Calculator — How Much Fertilizer Do I Need for My Lawn?',
  desc:'Free lawn fertilizer calculator. Enter your lawn size and bag coverage for the number of bags needed and estimated cost.',
  h1:'Fertilizer Calculator', sub:'How much fertilizer do you need? Enter your lawn size and bag coverage.',
  buy:"lawn spreaders",
  buyingTip:"Check the bag’s stated coverage for your application rate. Look for a spreader with settings listed for that product.",
  inputs:[
    {id:'len',label:'Lawn length',hint:'(feet)',value:'60',step:'0.1'},
    {id:'wid',label:'Lawn width',hint:'(feet)',value:'40',step:'0.1'},
    {id:'cov',label:'Coverage per bag',hint:'(sq ft)',value:'5000',step:'100'},
    {id:'price',label:'Price per bag',hint:'(optional, $)',value:'25',step:'1'}
  ],
  lines:[
    {id:'area',label:'Lawn area'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),cov=num('cov'),P=num('price');
var area=L*W,bags=cov>0?Math.ceil(area/cov):0;
set('main',bags+' bags');
set('area',area.toFixed(0)+' sq ft');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'Fertilizer bags state the area they cover (e.g. 5,000 sq ft). The calculator divides your lawn area by that coverage and rounds up to whole bags.',
    example:'<strong>Worked example — a 60&nbsp;ft × 40&nbsp;ft lawn, 5,000 sq ft per bag:</strong><br>2,400 sq ft ÷ 5,000 = <strong>1 bag</strong>.',
    h3:'Measure only the grass',
    p:'Subtract the house, driveway and beds — fertilize only the actual lawn area so you don&rsquo;t over-apply (which can burn the grass).',
    faqs:[
      {q:'How much fertilizer for my lawn?',a:'Divide your lawn&rsquo;s square footage by the coverage printed on the bag.'},
      {q:'Can I use too much fertilizer?',a:'Yes — over-applying can burn the lawn and pollute runoff. Stick to the labeled rate.'}
    ]
  }
});

C.push({
  slug:'driveway-sealer-calculator', emoji:'🛢️', name:'Driveway Sealer Calculator',
  tile:'Buckets of sealer for a driveway',
  title:'Asphalt Driveway Sealer Calculator — Gallons, Coats & 5-Gal Pails',
  desc:'Calculate asphalt driveway sealer gallons and 5-gallon pails by area and coats. Check label coverage, plan thin coats, and estimate material cost.',
  h1:'Driveway Sealer Calculator: Gallons & Cost', sub:'Calculate driveway area, gallons of sealer, number of coats, and estimated cost.',
  buy:"driveway sealer squeegees",
  buyingTip:"Compare the label coverage for rough and smooth pavement. Check which applicator the sealer manufacturer recommends.",
  inputs:[
    {id:'len',label:'Driveway length',hint:'(feet)',value:'40',step:'0.1'},
    {id:'wid',label:'Driveway width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'coverage',label:'Label coverage per gallon',hint:'(sq ft per coat)',value:'80',step:'1'},
    {id:'coats',label:'Coats',type:'select',options:[{v:'1',t:'1 coat',sel:true},{v:'2',t:'2 coats'}]},
    {id:'price',label:'Price per gallon',hint:'(optional, $)',value:'18',step:'1'}
  ],
  lines:[
    {id:'area',label:'Driveway area'},
    {id:'pails',label:'5-gallon pails to buy'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),coats=parseInt(val('coats'),10)||1,P=num('price');
var area=L*W,coverage=num('coverage'),gal=coverage>0?area*coats/coverage:0;
set('main',(Math.ceil(gal*10)/10).toFixed(1)+' gallons (buy '+Math.ceil(gal)+')');
set('area',area.toFixed(0)+' sq ft');
set('pails',Math.ceil(gal/5)+' 5-gallon pails');
set('cost',P>0?money(Math.ceil(gal)*P):'—');`,
  content:{
    intro:'Enter the coverage printed on your sealer label for the selected coat count. The calculator multiplies your driveway area by the number of coats and divides by that coverage; 80 sq ft per gallon per coat is the starting value, not a product specification.',
    example:'<strong>Worked example — a 40&nbsp;ft × 12&nbsp;ft driveway, 1 coat:</strong><br>480 sq ft ÷ 80 = <strong>6 gallons</strong> → <strong>2 five-gallon pails</strong>. A label rated at 100 sq ft per gallon needs 4.8 gallons, so buy 5 gallons for this same driveway.',
    h3:'Use the label to plan the purchase',
    p:'Coverage is a planning estimate: use the coverage and coat count on your exact product label, because porous asphalt, rough texture, and repairs can change yield. If your label gives a different coverage rate, divide total coat-area by that label rate and round each container purchase up. Round the estimate up to the container size you are buying — often 5-gallon pails. Fill cracks with a compatible crack filler and let repairs cure as the label directs before sealing; sweep and clean the surface first. Plan a second thin coat as a separate application after the first coat has dried for the label&rsquo;s stated recoat time. Do not seal concrete with an asphalt driveway sealer; use a coating specifically labeled for concrete instead. If the pavement is failing rather than just faded, estimate a replacement with the <a href="/asphalt-calculator">asphalt calculator</a> instead of resealing.',
    faqs:[
      {q:'How many gallons of sealer for a two-car driveway?',a:'A typical 40&times;20&nbsp;ft two-car pad is 800 sq ft. At 80 sq ft per gallon that is about <strong>10 gallons for one coat</strong> or <strong>20 gallons for two coats</strong>.'},
      {q:'How many 5-gallon buckets do I need?',a:'Divide the gallons by 5 and round up. Twenty gallons is four 5-gallon pails; 6 gallons is two pails.'},
      {q:'How much does a gallon of driveway sealer cover?',a:'About <strong>80 sq ft</strong> per coat on older, porous asphalt; a bit more on smooth surfaces.'},
      {q:'How often should I seal my driveway?',a:'Every <strong>2–3 years</strong> is typical, once the surface starts to fade or crack.'},
      {q:'How much does it cost to seal a driveway?',a:'Multiply the gallons or buckets needed by the product price, then add preparation, crack repair, delivery, or labor if applicable.'},
      {q:'How many coats of driveway sealer should I apply?',a:'Many asphalt sealers use <strong>two thin coats</strong>, but follow the product label for coverage, drying time, and application limits.'}
    ]
  }
});

C.push({
  slug:'gutter-calculator', emoji:'🌧️', name:'Gutter Calculator',
  tile:'Gutter & downspouts for a roof',
  title:'Gutter Calculator — How Much Gutter and Downspouts Do I Need?',
  desc:'Free gutter calculator. Enter your roofline length for the linear feet of gutter, number of downspouts, and estimated cost.',
  h1:'Gutter Calculator', sub:'How much gutter do you need? Enter the roofline length.',
  buy:"gutter hangers",
  buyingTip:"Count runs, ends and corners separately. Match hanger shape and width to the gutter profile.",
  inputs:[
    {id:'length',label:'Total roofline length',hint:'(feet)',value:'120',step:'1'},
    {id:'price',label:'Price per linear foot',hint:'(optional, $)',value:'6',step:'0.5'}
  ],
  lines:[
    {id:'downspouts',label:'Downspouts needed'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var Ln=num('length'),P=num('price');
var ds=Math.ceil(Ln/35);
set('main',Math.ceil(Ln)+' linear feet');
set('downspouts',ds+' downspouts');
set('cost',P>0?money(Math.ceil(Ln)*P):'—');`,
  content:{
    intro:'Measure the total length of roof edge (eaves) that needs gutters. The calculator also adds one downspout for roughly every 35 feet of gutter to drain it properly.',
    example:'<strong>Worked example — 120 feet of roofline:</strong><br><strong>120 linear feet</strong> of gutter and about 4 downspouts.',
    h3:'Downspout spacing',
    p:'One downspout per 30–40 feet of gutter keeps water moving. Long runs or heavy-rain areas benefit from more.',
    faqs:[
      {q:'How many downspouts do I need?',a:'About one per <strong>30–40 feet</strong> of gutter run.'},
      {q:'How do I measure for gutters?',a:'Add up the length of every roof edge (eave) where water needs to drain.'}
    ]
  }
});

C.push({
  slug:'stair-calculator', emoji:'🪜', name:'Stair Calculator',
  tile:'Risers & treads for a staircase',
  title:'Stair Calculator — How Many Steps Do I Need? (Risers & Treads)',
  desc:'Free stair calculator. Enter your total rise to get the number of steps, the exact riser height, treads, and total run.',
  h1:'Stair Calculator', sub:'How many steps do you need? Enter the total height to climb.',
  buy:"stair tread measuring gauges",
  buyingTip:"Check the finished width of each tread between the side walls. Verify that the gauge can span the widest step.",
  inputs:[
    {id:'rise',label:'Total rise',hint:'(inches, floor to floor)',value:'108',step:'0.25'},
    {id:'ideal',label:'Target riser height',hint:'(inches)',value:'7.5',step:'0.25'},
    {id:'tread',label:'Tread depth',hint:'(inches)',value:'10',step:'0.25'}
  ],
  lines:[
    {id:'riser',label:'Actual riser height'},
    {id:'treads',label:'Number of treads'},
    {id:'run',label:'Total horizontal run'}
  ],
  body:`var rise=num('rise'),ideal=num('ideal')||7.5,tread=num('tread')||10;
var n=Math.max(1,Math.round(rise/ideal)),rh=rise/n,treads=n-1,run=treads*tread;
set('main',n+' steps');
set('riser',rh.toFixed(2)+' in');
set('treads',treads+' treads');
set('run',run.toFixed(0)+' in');`,
  content:{
    intro:'It divides your total floor-to-floor rise by a comfortable target riser height to get a whole number of steps, then recalculates the exact riser height and the total horizontal run.',
    example:'<strong>Worked example — a 108&nbsp;inch total rise:</strong><br>108 ÷ 7.5 ≈ 14 steps → riser height <strong>7.71 in</strong>, 13 treads, 130 in of run.',
    h3:'Keep every riser equal',
    p:'Building codes require all risers within a staircase to be nearly identical (within 3/8 inch) — uneven steps are a trip hazard. That&rsquo;s why we round to whole steps and recompute.',
    faqs:[
      {q:'What is a comfortable stair riser height?',a:'About <strong>7 to 7.75 inches</strong>; most codes cap risers at 7.75 in.'},
      {q:'How do I calculate number of stairs?',a:'Divide the total floor-to-floor height by your target riser height and round to a whole number.'}
    ]
  }
});

C.push({
  slug:'baluster-calculator', emoji:'🏗️', name:'Baluster Calculator',
  tile:'Balusters / spindles for a railing',
  title:'Baluster Calculator — How Many Balusters Do I Need?',
  desc:'Free baluster (spindle) calculator. Enter your railing length and spacing for the number of balusters needed and cost.',
  h1:'Baluster Calculator', sub:'How many balusters do you need? Enter the railing length and spacing.',
  buy:"baluster connectors",
  buyingTip:"Check whether each baluster needs one or two connectors. Match the connector angle to level rails or stair rails.",
  inputs:[
    {id:'len',label:'Railing length',hint:'(feet)',value:'16',step:'0.1'},
    {id:'spacing',label:'Spacing on center',hint:'(inches)',value:'4.5',step:'0.25'},
    {id:'price',label:'Price per baluster',hint:'(optional, $)',value:'3',step:'0.25'}
  ],
  lines:[
    {id:'railing',label:'Railing length'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),sp=num('spacing')||4.5,P=num('price');
var n=sp>0?Math.ceil(L*12/sp):0;
set('main',n+' balusters');
set('railing',L.toFixed(1)+' ft');
set('cost',P>0?money(n*P):'—');`,
  content:{
    intro:'It converts your railing length to inches and divides by the on-center spacing to find how many balusters fit along the run.',
    example:'<strong>Worked example — a 16&nbsp;ft railing at 4.5&nbsp;in on center:</strong><br>192 in ÷ 4.5 = <strong>43 balusters</strong>.',
    h3:'Mind the 4-inch rule',
    p:'Most codes require that a 4-inch sphere cannot pass between balusters, so the gap must stay under 4 inches. Tighter spacing means more balusters.',
    faqs:[
      {q:'How far apart should balusters be?',a:'Close enough that a <strong>4-inch ball can&rsquo;t pass through</strong> — usually about 4 to 4.5 inches on center.'},
      {q:'How many balusters per foot?',a:'Roughly <strong>2.5–3 per foot</strong> at standard spacing.'}
    ]
  }
});

C.push({
  slug:'river-rock-calculator', emoji:'⚪', name:'River Rock Calculator',
  tile:'Tons of decorative landscape rock',
  title:'River Rock Calculator — How Much River Rock Do I Need? (Tons)',
  desc:'Free river rock calculator for landscaping. Enter area and depth for cubic yards, tons, and the estimated cost of decorative stone.',
  h1:'River Rock Calculator', sub:'How much river rock do you need? Enter the area and depth.',
  buy:"decorative river rock",
  buyingTip:"Compare stone sizes with the planned layer depth. Ask for the actual weight per yard before comparing bulk and bag prices.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'15',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'depth',label:'Depth',hint:'(inches)',value:'2',step:'0.5'},
    {id:'price',label:'Price per ton',hint:'(optional, $)',value:'60',step:'1'}
  ],
  lines:[
    {id:'tons',label:'Estimated tons needed'},
    {id:'cf',label:'Cubic feet'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*W*(D/12),cy=cf/27,tons=cy*1.4;
set('main',(cy?cy.toFixed(2):'0')+' cubic yards');
set('tons',tons.toFixed(2)+' tons');
set('cf',cf.toFixed(1)+' cu ft');
set('cost',P>0?money(tons*P):'—');`,
  content:{
    intro:'It calculates the volume from your area and depth, converts to cubic yards, then to tons using a typical river rock weight of about 1.4 tons per cubic yard.',
    example:'<strong>Worked example — a 15&nbsp;ft × 10&nbsp;ft bed at 2&nbsp;inches:</strong><br>150 × (2 ÷ 12) = 25 cubic feet → ÷ 27 = <strong>0.93 cubic yards</strong> → about 1.3 tons.',
    h3:'How deep for river rock?',
    p:'A 2-inch layer covers the ground for decorative beds; go 3–4 inches for drainage areas or to fully hide landscape fabric.',
    faqs:[
      {q:'How many tons of river rock per cubic yard?',a:'About <strong>1.4 tons</strong>, similar to gravel.'},
      {q:'How deep should river rock be?',a:'<strong>2 inches</strong> for decoration, 3–4 inches for drainage or coverage.'}
    ]
  }
});

C.push({
  slug:'underlayment-calculator', emoji:'📃', name:'Underlayment Calculator',
  tile:'Rolls of floor underlayment',
  title:'Underlayment Calculator — How Much Floor Underlayment Do I Need?',
  desc:'Free flooring underlayment calculator. Enter your room size and roll coverage for the number of rolls needed and cost.',
  h1:'Underlayment Calculator', sub:'How much underlayment do you need? Enter your room size and roll coverage.',
  buy:"floor underlayment rolls",
  buyingTip:"Check the flooring warranty for permitted pad thickness. Subtract required seam overlaps from usable roll width.",
  inputs:[
    {id:'len',label:'Room length',hint:'(feet)',value:'12',step:'0.1'},
    {id:'wid',label:'Room width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'cov',label:'Coverage per roll',hint:'(sq ft)',value:'100',step:'1'},
    {id:'price',label:'Price per roll',hint:'(optional, $)',value:'25',step:'1'}
  ],
  lines:[
    {id:'area',label:'Room area'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),cov=num('cov'),P=num('price');
var area=L*W,rolls=cov>0?Math.ceil(area*1.05/cov):0;
set('main',rolls+' rolls');
set('area',area.toFixed(0)+' sq ft');
set('cost',P>0?money(rolls*P):'—');`,
  content:{
    intro:'It finds your room area, adds 5% for overlap and trimming, then divides by the square footage each roll of underlayment covers.',
    example:'<strong>Worked example — a 12&nbsp;ft × 10&nbsp;ft room, 100 sq ft per roll:</strong><br>120 sq ft × 1.05 = 126 ÷ 100 = <strong>2 rolls</strong>.',
    h3:'Match it to your floor',
    p:'Laminate, vinyl and hardwood each call for a specific underlayment. Some click floors come with padding pre-attached — check before buying separate rolls.',
    faqs:[
      {q:'How much underlayment do I need?',a:'About the same as your floor area plus a small overlap allowance — divide by the roll&rsquo;s coverage.'},
      {q:'Do I need underlayment under vinyl plank?',a:'Only if the planks don&rsquo;t already have an attached pad — and never double up.'}
    ]
  }
});

C.push({
  slug:'potting-soil-calculator', emoji:'🪴', name:'Potting Soil Calculator',
  tile:'Potting mix for pots & containers',
  title:'Potting Soil Calculator — How Much Potting Mix Do I Need?',
  desc:'Free potting soil calculator. Enter your pot size and count for the cubic feet and dry quarts of potting mix needed.',
  h1:'Potting Soil Calculator', sub:'How much potting mix do you need? Enter your pot size and how many.',
  buy:"potting mix",
  buyingTip:"Use the container’s internal dimensions and allow watering space at the rim. Compare bags in the same volume units.",
  inputs:[
    {id:'diam',label:'Pot diameter',hint:'(inches)',value:'12',step:'0.5'},
    {id:'height',label:'Pot height',hint:'(inches)',value:'10',step:'0.5'},
    {id:'pots',label:'Number of pots',hint:'',value:'3',step:'1'},
    {id:'price',label:'Price per cubic foot',hint:'(optional, $)',value:'8',step:'0.5'}
  ],
  lines:[
    {id:'perpot',label:'Per pot'},
    {id:'quarts',label:'Dry quarts needed'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var d=num('diam'),h=num('height'),n=intval('pots')||1,P=num('price');
var perCuFt=(Math.PI*Math.pow(d/2,2)*h)/1728,total=perCuFt*n,quarts=total*25.714;
set('main',total.toFixed(2)+' cubic feet');
set('perpot',perCuFt.toFixed(2)+' cu ft');
set('quarts',Math.ceil(quarts)+' qt');
set('cost',P>0?money(total*P):'—');`,
  content:{
    intro:'It treats each pot as a cylinder (diameter × height), totals the volume across all your pots, and converts it to cubic feet and dry quarts — the two ways potting mix is sold.',
    example:'<strong>Worked example — three 12&nbsp;in × 10&nbsp;in pots:</strong><br>π × 6² × 10 = 1,131 cu in ÷ 1,728 = 0.65 cu ft each → × 3 = <strong>1.96 cubic feet</strong> (about 50 dry quarts).',
    h3:'Pots taper, so you&rsquo;ll have a little extra',
    p:'Most pots are narrower at the base than a true cylinder, so this estimate runs slightly high — which is good, since fresh mix settles and you&rsquo;ll want a little reserve.',
    faqs:[
      {q:'How many quarts of soil for a 12-inch pot?',a:'About <strong>16–17 dry quarts</strong> for a standard 12 in × 10 in pot.'},
      {q:'How do I convert cubic feet to quarts?',a:'Multiply cubic feet by <strong>25.7</strong> to get dry quarts.'}
    ]
  }
});

C.push({
  slug:'thinset-calculator', emoji:'🛠️', name:'Thinset Mortar Calculator',
  tile:'Bags of thinset for tiling',
  title:'Thinset Mortar Calculator — 50 lb Bags Needed by Trowel Size',
  desc:'Calculate 50 lb thinset mortar bags for tile floors, walls, and showers. Choose a trowel size, check coverage, and plan material cost.',
  h1:'Thinset Mortar Calculator: Bags & Coverage', sub:'Calculate 50 lb thinset bags from tile area and trowel size, with coverage and cost.',
  buy:"notched tile trowels",
  buyingTip:"Check bag coverage for the selected notch size. Larger notches can reduce the square feet covered by each bag.",
  inputs:[
    {id:'len',label:'Area length',hint:'(feet)',value:'10',step:'0.1'},
    {id:'wid',label:'Area width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'trowel',label:'Trowel size',type:'select',options:[{v:'95',t:'1/4 in V-notch (~95 sq ft)'},{v:'70',t:'1/4 in square (~70 sq ft)',sel:true},{v:'45',t:'1/2 in square (~45 sq ft)'}]},
    {id:'waste',label:'Waste allowance',hint:'(optional)',type:'select',options:[{v:'0',t:'None',sel:true},{v:'10',t:'10% (uneven surface / back-buttering)'}]},
    {id:'price',label:'Price per bag',hint:'(optional, $)',value:'15',step:'1'}
  ],
  lines:[
    {id:'area',label:'Area to tile'},
    {id:'orderArea',label:'Order area (including waste)'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),cov=parseFloat(val('trowel'))||70,waste=parseFloat(val('waste'))||0,P=num('price');
var area=L*W,orderArea=area*(1+waste/100),bags=cov>0?Math.ceil(orderArea/cov):0;
set('main',bags+' bags');
set('area',area.toFixed(0)+' sq ft');
set('orderArea',orderArea.toFixed(0)+' sq ft');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'Thinset coverage depends mostly on your trowel size — bigger notches lay a thicker bed and cover less area. The calculator divides your tile area by the coverage for the chosen trowel (per 50 lb bag).',
    example:'<strong>Worked example — 100 sq ft with a 1/4&nbsp;in square-notch trowel (~70 sq ft/bag):</strong><br>100 ÷ 70 = 1.43 → <strong>2 bags</strong> of thinset.',
    h3:'Order enough thinset without overmixing',
    p:'Measure floors, walls, niches, and shower benches separately, then add their areas together. Round up to a whole bag after dividing the total by the selected coverage. Use the coverage printed on your exact thinset bag as the purchase check: trowel notch, tile back profile, substrate flatness, and mixing can change actual yield. A 10% planning cushion can help on uneven substrates or when back-buttering large-format tile. Do not use a single bag estimate for both floor and wall work: measure and purchase for each trowel size separately, then round each material order up to whole bags. Match the trowel to your tile size — the manufacturer lists the recommended notch — and mix only what you can spread and tile within the product&rsquo;s pot life. Before ordering, confirm tile quantity with the <a href="/tile-calculator">tile calculator</a> and plan joints with the <a href="/grout-calculator">grout calculator</a>.',
    faqs:[
      {q:'How much thinset for 100 square feet?',a:'Roughly <strong>1–2 bags</strong> (50 lb) depending on trowel size.'},
      {q:'Does thinset coverage include back-buttering?',a:'The coverage on the bag is a planning guide for the stated trowel, so confirm the manufacturer guidance and allow more material when the installation calls for back-buttering.'},
      {q:'How much area does a bag of thinset cover?',a:'About <strong>45–95 sq ft</strong> per 50 lb bag, depending on the trowel notch and substrate.'},
      {q:'How many bags of thinset do I need for 100 square feet?',a:'Usually <strong>2 bags</strong> with a 1/4-inch square-notch trowel, but check the product coverage and add extra for uneven surfaces.'},
      {q:'How much thinset do I need for a shower?',a:'For shower walls, measure each wall, niche, bench, and curb as separate surfaces before totaling them. Do not subtract a small plumbing opening when the surrounding cuts will still use most of a tile. Use a mortar that the tile and waterproofing-system manufacturers approve for the installation, then use the coverage for the recommended trowel to plan whole bags.'},
      {q:'How much thinset do I need for 12×24 tile?',a:'Check the tile and mortar manufacturers&rsquo; trowel recommendation before estimating. Large-format 12 × 24 tile often uses a <strong>1/2-inch square-notch trowel</strong>, but tile flatness, the substrate, and the required mortar coverage can change that choice. Use the selected trowel&rsquo;s bag coverage for the measured area, allow extra when back-buttering is specified, and round the final purchase up to whole bags.'}
    ]
  }
});

C.push({
  slug:'vinyl-siding-calculator', emoji:'🏘️', name:'Vinyl Siding Calculator',
  tile:'Squares of siding for any exterior wall',
  title:'Vinyl Siding Calculator — How Much Vinyl Siding Do I Need? (Squares)',
  desc:'Free vinyl siding calculator. Enter your wall dimensions for the squares of siding needed, with waste allowance and estimated cost.',
  h1:'Vinyl Siding Calculator', sub:'How much vinyl siding do you need? Enter your wall size for squares and cost.',
  buy:"vinyl siding tools",
  buyingTip:"Count trim channels separately by length around openings. Match removal tools to the panel lock profile.",
  inputs:[
    {id:'len',label:'Total wall length',hint:'(feet, all sides)',value:'120',step:'1'},
    {id:'height',label:'Average wall height',hint:'(feet)',value:'9',step:'0.1'},
    {id:'doors',label:'Doors',hint:'(subtracted)',value:'3',step:'1'},
    {id:'windows',label:'Windows',hint:'(subtracted)',value:'8',step:'1'},
    {id:'price',label:'Price per square',hint:'(optional, $)',value:'120',step:'5'}
  ],
  lines:[
    {id:'area',label:'Gross wall area'},
    {id:'net',label:'Net area (minus openings)'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),H=num('height'),doors=intval('doors'),win=intval('windows'),P=num('price');
var gross=L*H,net=Math.max(0,gross-doors*21-win*15),sq=net/100*1.10;
set('main',(Math.ceil(sq*10)/10).toFixed(1)+' squares (buy '+Math.ceil(sq)+')');
set('area',gross.toFixed(0)+' sq ft');
set('net',net.toFixed(0)+' sq ft');
set('cost',P>0?money(Math.ceil(sq)*P):'—');`,
  content:{
    intro:'It multiplies your total wall length by the average height for the gross area, subtracts 21 sq ft per door and 15 sq ft per window, then converts to siding &ldquo;squares&rdquo; (each covering 100 sq ft) and adds 10% for cuts and waste.',
    example:'<strong>Worked example — a house with 120&nbsp;ft of wall at 9&nbsp;ft height, 3 doors and 8 windows:</strong><br>120 × 9 = 1,080 sq ft &minus; (63 + 120) = 897 sq ft net → ÷ 100 × 1.10 = <strong>9.9 squares</strong> → buy 10.',
    h3:'How siding is sold',
    p:'Vinyl siding is sold by the &ldquo;square&rdquo; — a unit covering 100 sq ft. Each carton typically includes several panels and covers one square. Always check the carton label, as coverage can vary by panel style.',
    faqs:[
      {q:'How many squares of siding do I need?',a:'Measure total wall area, subtract openings, divide by 100, and add 10% for waste. A typical 1,500 sq ft ranch-style house takes roughly <strong>12–15 squares</strong>.'},
      {q:'How much does vinyl siding cost per square?',a:'Material cost runs roughly <strong>$80–$150 per square</strong>; installed cost is typically $100–$200 per square.'}
    ]
  }
});

C.push({
  slug:'landscape-fabric-calculator', emoji:'🌿', name:'Landscape Fabric Calculator',
  tile:'Rolls of weed barrier for beds & paths',
  title:'Landscape Fabric Calculator: How Much Weed Barrier Do I Need?',
  desc:'Calculate landscape fabric and weed barrier rolls for garden beds and gravel paths. Account for overlap, roll coverage, square feet, and an estimated cost.',
  h1:'Landscape Fabric Calculator: Rolls & Square Feet', sub:'Calculate weed barrier coverage, rolls needed, overlap, and estimated cost for beds and paths.',
  buy:"landscape fabric rolls",
  buyingTip:"Compare full strips after overlap. A wider roll can cover the same bed with fewer seams and staples.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'10',step:'0.1'},
    {id:'cov',label:'Coverage per roll',hint:'(sq ft)',value:'300',step:'10'},
    {id:'rollwid',label:'Roll width',hint:'(feet)',value:'4',step:'0.5'},
    {id:'price',label:'Price per roll',hint:'(optional, $)',value:'25',step:'1'}
  ],
  lines:[
    {id:'area',label:'Area to cover'},
    {id:'areaW',label:'Area with 10% overlap'},
    {id:'strips',label:'Parallel strips needed'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),cov=num('cov'),RW=num('rollwid'),P=num('price');
var area=L*W,areaW=area*1.10,rolls=cov>0?Math.ceil(areaW/cov):0,effectiveWidth=RW-0.5,strips=effectiveWidth>0?Math.ceil(W/effectiveWidth):0;
set('main',rolls+' rolls');
set('area',area.toFixed(0)+' sq ft');
set('areaW',areaW.toFixed(0)+' sq ft');
set('strips',strips+' strips');
set('cost',P>0?money(rolls*P):'—');`,
  content:{
    intro:'Measure each bed or path separately; add those areas before entering the total. The calculator adds 10% for overlapping seams and tucking edges, then divides by the square footage each roll covers — printed on the label.',
    example:'<strong>Worked example — a 20&nbsp;ft × 10&nbsp;ft bed, 300 sq ft per roll:</strong><br>200 sq ft × 1.10 = 220 sq ft ÷ 300 = <strong>1 roll</strong>.',
    h3:'Plan overlap from the roll width',
    p:'Overlap seams by at least 6 inches so weeds can&rsquo;t push through gaps. A 4 ft-wide roll needs 6 inches of overlap at each seam, so its effective coverage width is closer to 3.5 ft. A 4 ft × 100 ft roll starts with 400 sq ft of material, but its usable coverage is lower once you overlap seams and trim ends; use the manufacturer&rsquo;s stated coverage per roll in the calculator. Run the roll along the longest straight dimension where practical, so you create fewer cross seams. Divide the bed width by the roll&rsquo;s effective width—not its printed width—to estimate how many parallel strips you need, then round the roll count up after checking the product&rsquo;s length and coverage label. Pin the fabric every 18–24 inches and tuck edges under <a href="/landscape-edging-calculator">edging</a> or stones to hold it down. For a gravel path, install and compact the base first; then cut the fabric to follow the finished footprint. Estimate that base with the <a href="/gravel-calculator">gravel calculator</a>.',
    faqs:[
      {q:'How much landscape fabric do I need?',a:'Measure your bed area, add 10% for overlaps, then divide by the roll&rsquo;s square footage.'},
      {q:'How do I keep landscape fabric from shifting?',a:'Use landscape staples or pins every <strong>18–24 inches</strong>, placed more closely on slopes and around curves.'},
      {q:'How much landscape fabric do I need for a 4x8 bed?',a:'A 4 × 8 ft bed is 32 square feet. Add overlap and edge allowance, then choose a roll that covers at least the adjusted area.'},
      {q:'How much landscape fabric do I need for 100 square feet?',a:'Start with 100 sq ft × 1.10 = 110 sq ft to cover overlap and edge trimming. Choose a roll whose label covers at least 110 sq ft. For a simple rectangular area, a 4 ft-wide roll needs about 28 ft of length before allowing for end trimming; use the roll label and your layout to confirm the final purchase.'},
      {q:'How much should landscape fabric overlap?',a:'Overlap adjoining pieces by at least <strong>6 inches</strong>; use more on slopes or where the material may shift.'},
      {q:'Does roll length matter when buying landscape fabric?',a:'Yes. Coverage tells you the total area, but check the roll length before ordering. A 4 ft × 100 ft roll can cover a 100 ft-long bed with one continuous strip; a shorter roll requires an end seam and extra overlap. Plan to run each strip the full 100 ft where practical, then use the calculator&rsquo;s roll count as a purchasing estimate.'},
      {q:'Should I put landscape fabric under mulch?',a:'Landscape fabric is most useful under inorganic stone or gravel, where it separates materials and limits weed growth. For planting beds with organic mulch, use a 2–3 inch mulch layer and refresh it as it breaks down instead of relying on fabric directly around plants. Estimate that mulch with the <a href="/mulch-calculator">mulch calculator</a>.'}
    ]
  }
});

C.push({
  slug:'post-hole-calculator', emoji:'🪛', name:'Post Hole Calculator',
  tile:'Concrete bags for fence or deck post holes',
  title:'Post Hole Calculator — How Many Bags of Concrete for Fence Posts?',
  desc:'Calculate 50 lb concrete bags for fence and deck post holes. Enter hole count, diameter, and concrete-fill depth for a practical material estimate.',
  h1:'Post Hole Calculator', sub:'How much concrete for your fence posts? Enter hole count, size, and concrete-fill depth.',
  buy:"post hole diggers",
  buyingTip:"Check the planned hole diameter against the tool width. Use local supplier yields to convert the concrete volume to bags.",
  inputs:[
    {id:'holes',label:'Number of post holes',hint:'',value:'10',step:'1'},
    {id:'diam',label:'Hole diameter',hint:'(inches)',value:'10',step:'1'},
    {id:'depth',label:'Concrete-fill depth',hint:'(inches)',value:'36',step:'1'},
    {id:'price',label:'Price per bag (50 lb)',hint:'(optional, $)',value:'5',step:'0.5'}
  ],
  lines:[
    {id:'perhole',label:'Cu ft per hole'},
    {id:'totalcf',label:'Total cubic feet'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var n=intval('holes'),d=num('diam'),dep=num('depth'),P=num('price');
var r=d/2/12,cf=Math.PI*r*r*(dep/12),total=cf*n,bags=Math.ceil(total/0.375);
set('main',bags+' bags (50 lb)');
set('perhole',cf.toFixed(2)+' cu ft');
set('totalcf',total.toFixed(2)+' cu ft');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'It treats each hole as a cylinder — π × radius² × depth — to find the volume in cubic feet, multiplies by your hole count, and divides by the 0.375 cubic-foot yield of a standard 50&nbsp;lb bag of concrete mix.',
    example:'<strong>Worked example — 10 holes, 10&nbsp;in diameter, 36&nbsp;in deep:</strong><br>π × (5 ÷ 12)² × 3 = 0.55 cu ft per hole × 10 = 5.5 cu ft → <strong>15 bags</strong>.',
    h3:'Separate hole depth from concrete-fill depth',
    p:'A common rule is to bury at least one-third of the post length. For a 6&nbsp;ft fence using 8&nbsp;ft posts, that means going 2.5–3&nbsp;ft deep — deeper in freeze-thaw climates to get below the frost line. Enter only the depth you plan to fill with concrete, not necessarily the entire hole depth. For a 36-inch-deep hole with a 6-inch gravel base, enter 30 inches; estimate that drainage layer with the <a href="/gravel-calculator">gravel calculator</a>. Confirm the post, footing, drainage, and frost-depth requirements for your site before digging.',
    faqs:[
      {q:'How many bags of concrete per fence post?',a:'About <strong>1–3 bags</strong> (50 lb each) depending on hole size — typically 2 bags for a standard 10-inch diameter, 30-inch deep hole.'},
      {q:'Should I round concrete bags for each post or for the whole project?',a:'Add the cubic feet for every hole, then round the final bag total up once. Ten 10-inch-diameter holes filled 30 inches deep need about 5.45 cubic feet, or 15 50 lb bags. Rounding each hole separately would incorrectly turn that same example into 20 bags.'},
      {q:'What diameter should a post hole be?',a:'About <strong>3 times the post width</strong> — so a 4-inch post needs roughly a 12-inch hole.'}
    ]
  }
});

C.push({
  slug:'board-foot-calculator', emoji:'🪵', name:'Board Foot Calculator',
  tile:'Board feet of lumber for any project',
  title:'Board Foot Calculator (Lumber Cost & Hardwood Formula)',
  desc:'Calculate board feet for hardwood lumber using rough thickness, actual width, length, quantity, and a cut-list waste allowance to estimate material and cost.',
  h1:'Board Foot Calculator', sub:'How many board feet of lumber do you need? Enter board dimensions, quantity, and a waste allowance.',
  buy:"lumber moisture meters",
  buyingTip:"Compare quotes on the same rough or surfaced thickness basis. Check that the meter supports the wood species you plan to buy.",
  inputs:[
    {id:'thick',label:'Thickness (rough)',hint:'(inches)',value:'1',step:'0.25'},
    {id:'wid',label:'Width (actual)',hint:'(inches)',value:'6',step:'0.25'},
    {id:'len',label:'Length',hint:'(feet)',value:'8',step:'0.5'},
    {id:'qty',label:'Number of boards',hint:'',value:'10',step:'1'},
    {id:'waste',label:'Waste allowance',hint:'(%)',value:'10',step:'1'},
    {id:'price',label:'Price per board foot',hint:'(optional, $)',value:'4',step:'0.25'}
  ],
  lines:[
    {id:'perboard',label:'Board feet per board'},
    {id:'withwaste',label:'With waste allowance'},
    {id:'cost',label:'Estimated cost (with waste)'}
  ],
  body:`var T=num('thick'),W=num('wid'),L=num('len'),Q=intval('qty')||1,waste=Math.max(0,num('waste')),P=num('price');
var per=(T*W*L)/12,rawTotal=per*Q,total=rawTotal*(1+waste/100);
set('main',rawTotal.toFixed(1)+' board feet');
set('perboard',per.toFixed(2)+' bf per board');
set('withwaste',total.toFixed(1)+' board feet');
set('cost',P>0?money(total*P):'—');`,
  content:{
    intro:'A board foot is a unit of lumber volume equal to 12 × 12 × 1 inch. Multiply thickness (in) × width (in) × length (ft), divide by 12, then multiply by the number of boards. Hardwood yards commonly calculate board feet from the rough thickness before surfacing and the board\'s measured width. A 4/4 board is billed as 1 inch thick even though surfacing makes its finished thickness smaller; confirm the supplier\'s pricing basis rather than substituting a finished thickness.',
    example:'<strong>Worked example — 10 boards at 1&nbsp;in × 6&nbsp;in × 8&nbsp;ft:</strong><br>(1 × 6 × 8) ÷ 12 = 4 board feet each × 10 = <strong>40 board feet</strong>. At $4 per board foot, the lumber estimate is <strong>$160</strong> before tax and delivery.',
    h3:'Plan the lumber order from a cut list',
    p:'Hardwood (oak, maple, walnut) is commonly priced by the board foot; softwood framing lumber is often sold by the piece or linear foot. For a mixed cut list, calculate each stock size as its own line and add the board-foot totals before applying the waste allowance. For example, four 1 × 6 × 8 ft boards equal 16 board feet; with 10% waste, plan to buy at least 17.6 board feet, then choose available board lengths that cover the cut list. Add 10–15% when your cut list has defects, matching grain, or short offcuts, and buy longer boards only after checking the usable cuts. The price field is your local per-board-foot estimate; confirm the grade, milling, and available lengths on the lumberyard quote before buying. For decking measured by coverage rather than volume, use the <a href="/deck-board-calculator">deck board calculator</a>.',
    faqs:[
      {q:'What is a board foot of lumber?',a:'One board foot equals <strong>144 cubic inches</strong> — the volume of a piece 1 inch thick, 12 inches wide, and 1 foot long.'},
      {q:'How do I calculate board feet?',a:'Multiply thickness (inches) × width (inches) × length (feet), then divide by <strong>12</strong>.'},
      {q:'How many linear feet are in a board foot?',a:'It depends on the board&rsquo;s thickness and width: linear feet per board foot = <strong>12 ÷ (thickness in inches × width in inches)</strong>. A 1 × 6 board contains 2 linear feet per board foot; a 1 × 12 board contains 1. Use the rough thickness and measured width when the yard prices hardwood by board feet.'},
      {q:'Should I use nominal or actual lumber dimensions?',a:'For hardwood sold by the board foot, use the supplier\'s <strong>rough thickness and measured width</strong>; a 4/4 board is normally billed as 1 inch thick before surfacing. For softwood sold by the piece, use the supplier\'s listed actual dimensions when planning fit and coverage. Confirm the yard\'s pricing basis because milling and product conventions vary.'},
      {q:'What do 4/4 and 5/4 mean when buying hardwood?',a:'<strong>4/4 means four quarters of an inch, or 1 inch rough thickness before surfacing;</strong> 5/4 means 1.25 inches rough. Use the supplier\'s listed rough thickness in the board-foot formula and confirm the finished size you need after milling. A 4/4 board that is 6 inches wide and 8 feet long is 4 board feet before surfacing: (1 × 6 × 8) ÷ 12 = 4.'},
      {q:'How much extra hardwood should I order?',a:'A <strong>10–15% allowance</strong> is a practical starting point for defects, grain matching, and offcuts. Complex parts or short stock can require more.'},
      {q:'How do I estimate the price of hardwood by the board foot?',a:'Multiply the board-foot total by the supplier\'s per-board-foot price, then add the waste allowance before comparing the estimate with the quote. The calculator\'s price field is an estimate only: confirm the species, grade, surfacing, and whether the yard prices the rough or finished dimensions.'},
      {q:'How do I estimate board feet from a cut list?',a:'List every finished part, then group parts by the rough board thickness and width you will buy. Add the board feet for each stock group, apply your waste allowance once to the combined total, and round up to available board lengths. Check usable length as well as volume: a 24-inch rail needs at least 24 inches of usable stock before trim or squaring cuts. When a hardwood yard sells random-width boards, use the board-foot total as a budget estimate but bring a cut list showing each part\'s finished width and length. A board-foot total alone does not guarantee that a narrow board will yield a wide panel or that the available lengths will yield every part.'}
    ]
  }
});

C.push({
  slug:'ceiling-tile-calculator', emoji:'🏢', name:'Ceiling Tile Calculator',
  tile:'Tiles for a drop or acoustic ceiling',
  title:'Drop Ceiling Tile Calculator — How Many 2×2 or 2×4 Tiles Do I Need?',
  desc:'Free drop ceiling tile calculator for 2×2 and 2×4 acoustic tiles. Enter room size for tiles, boxes, a 10% waste allowance, and an estimated cost.',
  h1:'Ceiling Tile Calculator', sub:'How many ceiling tiles do you need? Enter your room size and tile size.',
  buy:"acoustic ceiling tiles",
  buyingTip:"Match the tile edge detail and dimensions to the grid. Count border cuts separately before rounding to cartons.",
  inputs:[
    {id:'len',label:'Room length',hint:'(feet)',value:'16',step:'0.1'},
    {id:'wid',label:'Room width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'tile',label:'Tile size',type:'select',options:[{v:'4',t:'2×2 ft (4 sq ft)',sel:true},{v:'8',t:'2×4 ft (8 sq ft)'}]},
    {id:'perbox',label:'Tiles per box',hint:'(optional)',value:'12',step:'1'},
    {id:'price',label:'Price per tile',hint:'(optional, $)',value:'2.5',step:'0.25'}
  ],
  lines:[
    {id:'area',label:'Ceiling area'},
    {id:'boxes',label:'Boxes needed'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),tsf=parseFloat(val('tile'))||4,perbox=intval('perbox'),P=num('price');
var area=L*W,tiles=tsf>0?Math.ceil(area/tsf*1.10):0;
set('main',tiles+' tiles');
set('area',area.toFixed(0)+' sq ft');
set('boxes',perbox>0?Math.ceil(tiles/perbox)+' boxes':'—');
set('cost',P>0?money(tiles*P):'—');`,
  content:{
    intro:'It divides your ceiling area by the area of one tile, adds 10% for edge cuts and waste, and converts to the number of tiles and boxes to buy.',
    example:'<strong>Worked example — a 16&nbsp;ft × 12&nbsp;ft room with 2×2 tiles:</strong><br>192 sq ft ÷ 4 = 48 tiles × 1.10 = <strong>53 tiles</strong> (~5 boxes of 12).',
    h3:'Confirm tile, grid, and box coverage',
    p:'Check that the tile edge detail matches your existing grid and that you are ordering the same 2×2 or 2×4 module. Sketch the grid layout before ordering so you can confirm the border tiles will not leave an impractically narrow cut at either wall. Box counts and coverage vary by product, so enter the package quantity in the calculator before ordering. Perimeter tiles usually need cuts, so keep a few matching tiles for future replacements. For a few stained or damaged tiles, count the openings you will replace and buy a matching box rather than using the room-area estimate. This calculator estimates ceiling tiles only; a new suspended ceiling also needs grid components sized from the room layout.',
    faqs:[
      {q:'How many ceiling tiles for a 12×12 room?',a:'About <strong>40 tiles</strong> using 2×2 ft tiles (144 sq ft ÷ 4, plus 10% waste).'},
      {q:'How many ceiling tiles come in a box?',a:'There is no universal box count. Check the package label for the number of tiles and total coverage, then enter that quantity in the calculator to round your result up to whole boxes.'},
      {q:'How many 2×4 ceiling tiles do I need for a 12×12 room?',a:'A 12 × 12 ft room is 144 sq ft. At 8 sq ft per 2×4 tile, that is 18 tiles before waste; with the calculator’s 10% allowance, round up to <strong>20 tiles</strong>.'},
      {q:'Do I need extra ceiling tiles?',a:'Yes — add about <strong>10%</strong> for edge cuts and the occasional damaged tile, and keep a few spares for future repairs.'},
      {q:'How do I lay out a drop ceiling with equal border tiles?',a:'For a centered layout, divide each room dimension by the tile module and split any remainder equally between the two opposite borders. A 15 ft × 10 ft room using 2×2 tiles has 7.5 tile spaces across its 15-foot width: use seven full tiles and split the 1-foot remainder into two 6-inch border tiles. Calculate material from the full room area; this layout check is for planning cuts, not a replacement for the product installation instructions.'},
      {q:'Should I measure the room or the grid opening for replacement ceiling tiles?',a:'For replacement tiles, measure the exposed grid opening and match the edge detail, rather than relying on the room dimensions. A 2×2 or 2×4 tile that fits the opening can still be incompatible if its edge profile does not fit the existing grid.'}
    ]
  }
});

C.push({
  slug:'stucco-calculator', emoji:'🏡', name:'Stucco Calculator',
  tile:'Bags of stucco mix for exterior walls',
  title:'Stucco Calculator: How Many 80 lb Bags Do I Need? | Coverage',
  desc:'Estimate 80 lb stucco bags from net wall area, coat coverage, openings, and a 10% waste allowance before ordering material.',
  h1:'Stucco Calculator: Bags, Coverage & Cost', sub:'Calculate stucco material from wall area, coat type, coverage, and price per bag.',
  buy:"stucco finishing trowels",
  buyingTip:"Price base and finish coats separately using their own bag yields. Match the float or trowel to your finish sample.",
  inputs:[
    {id:'len',label:'Total wall length',hint:'(feet)',value:'60',step:'0.5'},
    {id:'height',label:'Wall height',hint:'(feet)',value:'9',step:'0.1'},
    {id:'doors',label:'Doors',hint:'(subtracted)',value:'0',step:'1'},
    {id:'windows',label:'Windows',hint:'(subtracted)',value:'0',step:'1'},
    {id:'custom',label:'Other opening area',hint:'(sq ft, optional)',value:'0',step:'0.5'},
    {id:'coat',label:'Application',type:'select',options:[{v:'35',t:'One-coat (3/8 in, ~35 sq ft/bag)',sel:true},{v:'25',t:'Three-coat (full depth, ~25 sq ft/bag)'}]},
    {id:'price',label:'Price per bag (80 lb)',hint:'(optional, $)',value:'18',step:'1'}
  ],
  lines:[
    {id:'area',label:'Net wall area'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),H=num('height'),doors=intval('doors'),win=intval('windows'),custom=Math.max(0,num('custom')),cov=parseFloat(val('coat'))||35,P=num('price');
var area=Math.max(0,L*H-doors*21-win*15-custom),bags=cov>0?Math.ceil(area*1.10/cov):0;
set('main',bags+' bags (80 lb)');
set('area',area.toFixed(0)+' sq ft');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'The calculator multiplies total wall length by height, subtracts standard door and window allowances plus any other opening area, applies the selected planning coverage, adds 10% for cuts and handling, and rounds up to whole 80 lb bags. Measure each wall section separately; enter the total length and average height, then enter the number of standard doors and windows to exclude them. For a garage door, sliding door, or unusually sized window, enter its actual area in Other opening area.',
    example:'<strong>Worked example — net wall area before waste:</strong><br>A 60 ft × 9 ft wall is 540 sq ft; subtracting a 3 × 7 ft door and two 3 × 5 ft windows leaves 489 sq ft. For the one-coat planning coverage: 489 × 1.10 ÷ 35 = <strong>16 bags</strong>.',
    h3:'Match coverage to the system and surface',
    p:'One-coat and traditional multi-coat systems use different thicknesses, mixes, reinforcement, and substrates. Use the bag manufacturer&rsquo;s coverage for your exact mix, coat thickness, and substrate rather than treating the calculator&rsquo;s coverage figures as a product specification. Before ordering, separate base-coat material from finish-coat material and confirm whether your system calls for lath, trim, reinforcement, or a bonding agent. For adjacent finish planning, compare your wall-area measurement with the <a href="/paint-calculator">paint calculator</a>; for an alternative exterior cladding estimate, use the <a href="/vinyl-siding-calculator">vinyl siding calculator</a>.',
    faqs:[
      {q:'How much does a bag of stucco cover?',a:'An 80&nbsp;lb bag covers roughly <strong>35&nbsp;sq&nbsp;ft</strong> at 3/8&nbsp;inch for a one-coat application, or about <strong>25&nbsp;sq&nbsp;ft</strong> for a thicker three-coat system.'},
      {q:'How many bags of stucco do I need for 100 square feet?',a:'For the calculator&rsquo;s one-coat planning coverage, 100 × 1.10 ÷ 35 = 3.14, so round up to <strong>4 80 lb bags</strong>. At 25 sq ft per bag for the thicker three-coat planning coverage, 100 × 1.10 ÷ 25 = 4.4, so round up to <strong>5 bags</strong>. Confirm the coverage and number of coats on the exact product and system before buying.'},
      {q:'How many bags of stucco do I need for 500 square feet?',a:'For 500 sq ft of net wall area, the calculator&rsquo;s one-coat planning coverage is 500 × 1.10 ÷ 35 = 15.71, so round up to <strong>16 80 lb bags</strong>. At 25 sq ft per bag for the thicker three-coat planning coverage, 500 × 1.10 ÷ 25 = 22, so round up to <strong>22 bags</strong>. This is a material estimate; use the coverage and coat requirements on the exact stucco system before ordering.'},
      {q:'Should I subtract windows and doors when estimating stucco?',a:'Yes. Calculate gross wall area first, then subtract the area of doors, windows, and other openings. Keep the calculator&rsquo;s 10% allowance for cuts, corners, and small measurement differences.'},
      {q:'How much does stucco cost per square foot?',a:'Multiply the bags required by the price per bag, then divide by the wall square footage. Installed labor, scaffolding, repairs, and finish coats can change the final project cost.'},
      {q:'How do I calculate stucco material?',a:'Multiply wall length by height, choose the coverage for your coat system, add a waste allowance, and round up to whole bags.'},
      {q:'How do I estimate stucco for a gable end?',a:'Treat the rectangular wall and the triangular gable as separate areas. For a wall that is 20 ft wide with an 8 ft eave height and a 4 ft rise to the peak, calculate 20 × 8 = 160 sq ft for the rectangle, then 20 × 4 ÷ 2 = 40 sq ft for the triangle: 200 sq ft total before openings. To use this calculator for that wall, divide the total gross area by the wall width to get an average height (200 ÷ 20 = 10 ft), then subtract openings as usual.'},
      {q:'How do I estimate stucco for several walls with different heights?',a:'Add each wall’s width × height separately, then subtract the actual area of every door, window, and other opening before applying the coverage and 10% allowance. For example, a 24 × 8 ft wall plus a 16 × 10 ft wall equals 352 sq ft before openings. Add returns, gables, and soffits as separate shapes rather than using one average height when their areas are known.'},
      {q:'Do I include wall returns and soffits in a stucco estimate?',a:'Yes. Measure each exposed return, parapet, soffit, or column face as its own length × height area and add it to the wall total before subtracting openings. Do not add an extra percentage for corners when their faces are already included in your measurement; the calculator&rsquo;s 10% allowance is for cuts, handling, and small measurement differences.'},
      {q:'Should I combine base-coat and finish-coat bags in one estimate?',a:'No. Estimate and round up each coat separately using the coverage on its own product data. A combined bag count can hide that the products have different coverage, colors, or package sizes. Keep the base-coat and finish-coat quantities as separate order lines, then confirm the system&rsquo;s required coats before buying.'}
    ]
  }
});

C.push({
  slug:'grout-calculator', emoji:'🔲', name:'Grout Calculator',
  tile:'Bags of grout for floor or wall tile',
  title:'Grout Calculator — How Many Bags of Grout Do I Need?',
  desc:'Free grout calculator. Enter your tile size, grout joint width, and area for the number of 25 lb bags needed and estimated cost.',
  h1:'Grout Calculator', sub:'How much grout do you need? Enter your tile size and joint width for bags and cost.',
  buy:"tile grout floats",
  buyingTip:"Check joint width and tile finish against the grout label. Choose a compatible float for cement or epoxy grout.",
  inputs:[
    {id:'area',label:'Area to tile',hint:'(square feet)',value:'100',step:'1'},
    {id:'tile',label:'Tile size',type:'select',options:[
      {v:'4',t:'4"×4" (mosaic)'},
      {v:'6',t:'6"×6"'},
      {v:'12',t:'12"×12"',sel:true},
      {v:'18',t:'18"×18"'},
      {v:'24',t:'24"×24"'}
    ]},
    {id:'joint',label:'Grout joint width',type:'select',options:[
      {v:'0.125',t:'1/8" — narrow'},
      {v:'0.1875',t:'3/16" — standard',sel:true},
      {v:'0.25',t:'1/4" — wide'},
      {v:'0.375',t:'3/8" — extra wide'}
    ]},
    {id:'price',label:'Price per 25 lb bag',hint:'(optional, $)',value:'18',step:'1'}
  ],
  lines:[
    {id:'lbs',label:'Dry grout needed'},
    {id:'coverage',label:'Coverage per bag'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var A=num('area'),TS=parseFloat(val('tile'))||12,JW=parseFloat(val('joint'))||0.1875,P=num('price');
var lbs=A*(2*TS)*JW*0.375*38/(TS*TS)*1.10;
var bags=Math.ceil(lbs/25);
set('main',bags+' bags (25 lb)');
set('lbs',lbs.toFixed(1)+' lbs');
set('coverage',bags>0?(A/bags).toFixed(0)+' sq ft / bag':'—');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'The calculator uses your tile size and joint width to estimate total grout joint volume, converts it to dry bag weight using an industry-calibrated density factor, and adds a 10% waste allowance for squeeze-out and cleanup.',
    example:'<strong>Worked example — 100&nbsp;sq&nbsp;ft, 12"×12" tile, 3/16" joint:</strong><br>(2×12)/12² × 0.1875 × 0.375 × 38 × 100 × 1.10 = <strong>≈50&nbsp;lbs → 2 bags</strong>.',
    h3:'Sanded vs. unsanded grout',
    p:'Use <strong>sanded grout</strong> for joints 1/8" and wider — the sand prevents cracking as the joint cures. Use <strong>unsanded grout</strong> for joints narrower than 1/8", or for soft natural stone (marble, limestone) where sand would scratch the face.',
    faqs:[
      {q:'How much grout do I need for 100 square feet?',a:'For standard 12"×12" tile with a 3/16" joint, expect about <strong>2 bags (25 lb each)</strong> of sanded grout. Smaller tiles or wider joints require significantly more — 4"×4" mosaic with a 3/16" joint uses roughly 6 bags per 100 sq ft.'},
      {q:'How many square feet does a bag of grout cover?',a:'A 25&nbsp;lb bag of sanded grout covers roughly <strong>50–65 square feet</strong> for 12"×12" tile with a standard 3/16" joint. Coverage drops sharply with smaller tiles or wider joints.'}
    ]
  }
});

C.push({
  slug:'caulk-calculator', emoji:'🪝', name:'Caulk Calculator',
  tile:'Tubes of caulk for windows, doors & trim',
  title:'Caulk Calculator — Estimate 10 oz Tubes by Linear Feet & Bead Size',
  desc:'Caulk estimator for windows, doors, trim, and siding. Enter linear feet and bead size to estimate 10 oz tubes, coverage, and project cost. Includes backer-rod planning guidance.',
  h1:'Caulk Calculator', sub:'How much caulk do you need? Enter the linear feet and bead size for tubes and cost.',
  buy:"caulking guns",
  buyingTip:"Check the cartridge volume before rounding up. A gun for standard cartridges may not fit larger tubes or foil packs.",
  inputs:[
    {id:'feet',label:'Linear feet to caulk',hint:'(feet)',value:'40',step:'1'},
    {id:'bead',label:'Bead diameter',type:'select',options:[
      {v:'0.1875',t:'3/16" — trim & windows',sel:true},
      {v:'0.25',t:'1/4" — general purpose'},
      {v:'0.375',t:'3/8" — gaps & siding'},
      {v:'0.5',t:'1/2" — large gaps'}
    ]},
    {id:'price',label:'Price per tube (10 oz)',hint:'(optional, $)',value:'6',step:'0.5'}
  ],
  lines:[
    {id:'perTube',label:'Coverage per tube'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var LF=num('feet'),bead=parseFloat(val('bead'))||0.25,P=num('price');
var ftPerTube=1.9148/(bead*bead);
var tubes=Math.ceil(LF*1.10/ftPerTube);
set('main',tubes+' tubes (10 oz)');
set('perTube',ftPerTube.toFixed(0)+' ft per tube');
set('cost',P>0?money(tubes*P):'—');`,
  content:{
    intro:'A standard 10&nbsp;oz caulk tube holds about 18 cubic inches of material. Dividing that by the cross-sectional area of a round bead gives the linear feet per tube, and the calculator adds 10% for starts, stops, and tooling waste.',
    example:'<strong>Worked example — caulking 40&nbsp;ft of window and door trim at 3/16" bead:</strong><br>18 ÷ (π × 0.094²) ÷ 12 = 54&nbsp;ft per tube → ceil(40 × 1.10 / 54) = <strong>1 tube</strong>.',
    h3:'Match the caulk and joint to the job',
    p:'Use <strong>paintable latex caulk</strong> for interior trim and baseboards. Use <strong>silicone or siliconized acrylic</strong> for wet areas (tub surrounds, sinks) and exterior joints. Use <strong>polyurethane caulk</strong> for driveways and masonry joints that get heavy movement. If you are sealing trim before painting, use the <a href="/paint-calculator">paint calculator</a> to plan the coating separately; caulk coverage and paint coverage are different measurements.',
    faqs:[
      {q:'How many linear feet does a tube of caulk cover?',a:'A 10&nbsp;oz tube covers about <strong>54&nbsp;ft at 3/16"</strong>, 30&nbsp;ft at 1/4", 13&nbsp;ft at 3/8", or 7&nbsp;ft at 1/2" — depending on bead size.'},
      {q:'How much caulk do I need for windows and doors?',a:'A typical exterior window or door perimeter is about 20–25 linear feet. With a 3/16" bead, <strong>one 10&nbsp;oz tube</strong> handles 2–3 windows comfortably.'},
      {q:'How do I measure linear feet for a caulk estimate?',a:'Measure each joint that will receive caulk from end to end, then add the lengths. For a rectangular window, add all four sides rather than using only its width or height. Subtract sections that will not be caulked, such as an open doorway or a trim joint you are leaving unsealed.'},
      {q:'When should I use backer rod before caulking?',a:'Use foam backer rod in a joint that is too wide or deep for the bead you need; it supports the sealant, sets the depth, and helps prevent three-sided adhesion. Choose a rod slightly wider than the joint so it stays in place, then follow the sealant manufacturer&rsquo;s stated joint-size and depth limits.'}
    ]
  }
});

C.push({
  slug:'epoxy-floor-calculator', emoji:'🏎️', name:'Epoxy Floor Calculator',
  tile:'Gallons of epoxy coating for a garage or basement floor',
  title:'Epoxy Floor Calculator — How Much Epoxy Do I Need for My Garage?',
  desc:'Free epoxy floor coating calculator. Enter your floor size and number of coats for the gallons of epoxy needed and estimated cost.',
  h1:'Epoxy Floor Calculator', sub:'How much epoxy floor coating do you need? Enter your floor size for gallons and cost.',
  buy:"garage floor epoxy kits",
  buyingTip:"Check coverage at the specified film thickness. Verify whether the kit includes primer, flakes and a topcoat.",
  inputs:[
    {id:'len',label:'Floor length',hint:'(feet)',value:'20',step:'0.5'},
    {id:'wid',label:'Floor width',hint:'(feet)',value:'20',step:'0.5'},
    {id:'coats',label:'Number of coats',type:'select',options:[
      {v:'1',t:'1 coat (touch-up / budget)'},
      {v:'2',t:'2 coats (standard)',sel:true},
      {v:'3',t:'3 coats (high-durability)'}
    ]},
    {id:'price',label:'Price per gallon',hint:'(optional, $)',value:'60',step:'5'}
  ],
  lines:[
    {id:'area',label:'Floor area'},
    {id:'coatCount',label:'Coats'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),C=parseInt(val('coats'),10)||2,P=num('price');
var area=L*W,gal=Math.ceil(area*1.10*C/250);
set('main',gal+' gallon'+(gal!==1?'s':''));
set('area',area.toFixed(0)+' sq ft');
set('coatCount',C+' coat'+(C!==1?'s':''));
set('cost',P>0?money(gal*P):'—');`,
  content:{
    intro:'Most water-based epoxy floor paints cover 200–250 square feet per gallon on properly etched concrete. The calculator uses 250 sq ft per gallon as a typical rate, adds 10% for roll-off and edges, and multiplies by your number of coats.',
    example:'<strong>Worked example — a 20&nbsp;ft × 20&nbsp;ft garage, 2 coats:</strong><br>400 sq ft × 1.10 × 2 ÷ 250 = 3.52 → <strong>4 gallons</strong>.',
    h3:'Prep is everything',
    p:'Etching or diamond-grinding the concrete surface is critical — un-prepped concrete causes epoxy to peel. Acid etching opens the pores so the epoxy bonds. Fill cracks and oil stains with an appropriate primer before the first coat.',
    faqs:[
      {q:'How many gallons of epoxy do I need for a 2-car garage?',a:'A typical 2-car garage floor is 400–500 sq ft. For 2 coats, plan on <strong>4–5 gallons</strong> (one 2-gallon kit per coat, plus a spare quart for edges).'},
      {q:'How many square feet does a gallon of floor epoxy cover?',a:'Most products cover <strong>200–250 square feet per gallon</strong> on properly prepared concrete. Rough, porous, or first-coat application consumes more — use the lower end for planning.'}
    ]
  }
});

C.push({
  slug:'joint-compound-calculator', emoji:'🪣', name:'Joint Compound Calculator',
  tile:'Pails of drywall mud for taping & finishing',
  title:'Joint Compound Calculator — How Much Drywall Mud Do I Need?',
  desc:'Free joint compound calculator. Enter your drywall area and number of coats for the pails of mud needed and estimated cost.',
  h1:'Joint Compound Calculator', sub:'How much joint compound do you need? Enter your drywall area for pails and cost.',
  buy:"drywall taping knives",
  buyingTip:"Separate bedding and finish coats when buying compound. A wider finishing knife helps feather the final joint.",
  inputs:[
    {id:'area',label:'Drywall area',hint:'(square feet)',value:'500',step:'10'},
    {id:'level',label:'Finish level',type:'select',options:[
      {v:'2',t:'2 coats (tape + skim, quick)'},
      {v:'3',t:'3 coats (tape, fill, finish)',sel:true},
      {v:'skim',t:'Full skim coat (whole surface)'}
    ]},
    {id:'price',label:'Price per pail (4.5 gal)',hint:'(optional, $)',value:'18',step:'1'}
  ],
  lines:[
    {id:'coverage',label:'Coverage per pail'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var A=num('area'),lvl=val('level'),P=num('price');
var cov = lvl==='skim'?150:(lvl==='2'?600:400);
var pails=Math.ceil(A*1.10/cov);
set('main',pails+' pails (4.5 gal)');
set('coverage',cov+' sq ft / pail');
set('cost',P>0?money(pails*P):'—');`,
  content:{
    intro:'The calculator uses standard manufacturer coverage rates for premixed all-purpose joint compound — lighter use for a quick 2-coat job, the typical 400 sq ft per 4.5-gallon pail for a standard 3-coat tape/fill/finish system, or much heavier use for a full skim coat over an entire wall or ceiling — then adds 10% for tooling and touch-ups.',
    example:'<strong>Worked example — 500&nbsp;sq&nbsp;ft of new drywall, standard 3-coat finish:</strong><br>500 × 1.10 ÷ 400 = 1.375 → <strong>2 pails</strong>.',
    h3:'Why coverage drops so much for a skim coat',
    p:'Taping only covers the joints themselves — a narrow strip along each seam. A full skim coat covers <strong>every square foot of the surface</strong> in a thin layer to hide texture or damage, so the same pail covers far less area than it would just taping joints.',
    faqs:[
      {q:'How many pails of joint compound do I need for 500 sq ft of drywall?',a:'For a standard 3-coat tape/fill/finish job, plan on about <strong>2 pails</strong> (4.5 gal each). A quick 2-coat job needs less; a full skim coat needs several times more.'},
      {q:'How much area does a pail of joint compound cover?',a:'A 4.5-gallon pail covers roughly <strong>400 sq ft</strong> through a standard 3-coat finish, up to 600 sq ft for a light 2-coat job, but only about <strong>150 sq ft</strong> if skim-coating the entire surface.'}
    ]
  }
});

C.push({
  slug:'artificial-turf-calculator', emoji:'🟩', name:'Artificial Turf Calculator',
  tile:'Square feet of turf & infill for a lawn or patch',
  title:'Artificial Turf Calculator — How Much Turf Do I Need?',
  desc:'Free artificial turf calculator. Enter your yard size and infill type for square feet of turf, infill bags, and estimated cost.',
  h1:'Artificial Turf Calculator', sub:'How much artificial turf do you need? Enter your yard size for turf, infill, and cost.',
  buy:"artificial turf seam tape",
  buyingTip:"Keep the pile direction consistent when laying out rolls. Add up shared seam lengths to size the tape order.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'20',step:'0.5'},
    {id:'wid',label:'Width',hint:'(feet)',value:'15',step:'0.5'},
    {id:'infill',label:'Infill type',type:'select',options:[
      {v:'sand',t:'Silica sand',sel:true},
      {v:'rubber',t:'Rubber crumb'},
      {v:'none',t:'Pre-infilled / none'}
    ]},
    {id:'price',label:'Price per sq ft of turf',hint:'(optional, $)',value:'3',step:'0.25'}
  ],
  lines:[
    {id:'actual',label:'Actual yard area'},
    {id:'infillOut',label:'Infill needed'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),type=val('infill'),P=num('price');
var area=L*W,turf=Math.ceil(area*1.10);
var rate=type==='rubber'?2:(type==='sand'?1.5:0);
var lbs=area*rate,bags=Math.ceil(lbs/50);
set('main',turf+' sq ft of turf');
set('actual',area.toFixed(0)+' sq ft');
set('infillOut',rate>0?bags+' bags (50 lb)':'Not needed');
set('cost',P>0?money(turf*P):'—');`,
  content:{
    intro:'The calculator adds a 10% waste allowance on top of your actual yard area — artificial turf has a directional grain, so every piece must run the same way, which costs more material than trimming real sod or gravel. It then estimates infill weight using standard application rates for the infill type you choose.',
    example:'<strong>Worked example — a 20&nbsp;ft × 15&nbsp;ft yard with silica sand infill:</strong><br>300 sq ft × 1.10 = 330 sq ft of turf. Infill: 300 × 1.5 lb = 450 lbs → <strong>9 bags</strong> (50 lb each).',
    h3:'Why turf needs more waste than sod',
    p:'Turf rolls are typically 12–15 ft wide, and every seam must line up with the pile direction (the "grain") so the seams don&rsquo;t show. On odd-shaped or narrow yards this can push waste well above 10% — measure your longest run against the roll width before ordering.',
    faqs:[
      {q:'How much artificial turf do I need for a 300 sq ft yard?',a:'Order about <strong>330 sq ft</strong> (10% extra) to allow for seaming and trimming to match the grain direction.'},
      {q:'How much infill does artificial turf need?',a:'Silica sand infill is typically applied at about <strong>1–2 lbs per sq ft</strong>; rubber crumb infill runs a bit heavier at roughly 2 lbs per sq ft. Some premium turf comes pre-infilled and needs none.'}
    ]
  }
});

C.push({
  slug:'landscape-edging-calculator', emoji:'〰️', name:'Landscape Edging Calculator',
  tile:'Linear feet of edging & stakes for a garden bed',
  title:'Landscape Edging Calculator — How Much Edging Do I Need?',
  desc:'Free landscape edging calculator. Enter your bed dimensions and edging type for linear feet, stakes, and estimated cost.',
  h1:'Landscape Edging Calculator', sub:'How much edging do you need? Enter your bed size for linear feet, stakes, and cost.',
  buy:"landscape edging kits",
  buyingTip:"Measure curves with a flexible line. Check how many stakes and connectors come with each section.",
  inputs:[
    {id:'len',label:'Bed length',hint:'(feet)',value:'20',step:'0.5'},
    {id:'wid',label:'Bed width',hint:'(feet)',value:'10',step:'0.5'},
    {id:'type',label:'Edging type',type:'select',options:[
      {v:'roll',t:'Flexible roll (20 ft)',sel:true},
      {v:'rigid',t:'Rigid sections (4 ft)'}
    ]},
    {id:'price',label:'Price per unit',hint:'(optional, $)',value:'25',step:'1'}
  ],
  lines:[
    {id:'perimeter',label:'Perimeter needed'},
    {id:'stakes',label:'Stakes needed'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),type=val('type'),P=num('price');
var perimeter=2*(L+W)*1.05;
var unitLen=type==='rigid'?4:20;
var units=Math.ceil(perimeter/unitLen);
var stakes=type==='rigid'?units*2:Math.ceil(perimeter/2);
set('main',units+' '+(type==='rigid'?'sections (4 ft)':'rolls (20 ft)'));
set('perimeter',perimeter.toFixed(0)+' ft');
set('stakes',stakes+' stakes');
set('cost',P>0?money(units*P):'—');`,
  content:{
    intro:'The calculator finds the perimeter of your bed and adds 5% for cuts around curves and corners — the same allowance used for sod — then converts it to whichever way your edging is sold: 20 ft flexible rolls or 4 ft rigid sections, each with the stakes needed to anchor it.',
    example:'<strong>Worked example — a 20&nbsp;ft × 10&nbsp;ft bed with rigid sections:</strong><br>2 × (20 + 10) × 1.05 = 63 ft → 63 ÷ 4 = <strong>16 sections</strong>, with 32 stakes (2 per section).',
    h3:'Flexible vs. rigid edging',
    p:'Flexible roll edging bends easily around curves and is cheaper per foot, making it the better fit for organic bed shapes. Rigid sections hold a straighter, cleaner line and resist lawn-mower damage better, which makes them the common choice for straight bed borders next to a lawn.',
    faqs:[
      {q:'How much edging do I need for a 20x10 garden bed?',a:'The perimeter is 60 ft; with 5% extra for corners that&rsquo;s about 63 ft — <strong>4 rolls</strong> of 20 ft flexible edging, or <strong>16 sections</strong> of 4 ft rigid edging.'},
      {q:'How many stakes does landscape edging need?',a:'Flexible edging typically needs a stake about every <strong>2 ft</strong> to hold its shape. Rigid sections usually come with 2 stakes per section built into the connection points.'}
    ]
  }
});

C.push({
  slug:'firewood-calculator', emoji:'🔥', name:'Firewood Calculator',
  tile:'Cords of wood for a stack or a heating season',
  title:'Firewood Calculator — How Much Firewood Do I Need? (Cords)',
  desc:'Free firewood calculator. Enter your stack length, height and depth for cords, face cords, and estimated cost.',
  h1:'Firewood Calculator', sub:'How much firewood do you need? Enter your stack size for cords and cost.',
  buy:"firewood racks",
  buyingTip:"Compare the internal stacked length, height and log depth with your order. A rack’s outside dimensions can overstate storage volume.",
  inputs:[
    {id:'len',label:'Stack length',hint:'(feet)',value:'8',step:'0.5'},
    {id:'height',label:'Stack height',hint:'(feet)',value:'4',step:'0.5'},
    {id:'depth',label:'Log length / stack depth',hint:'(feet, 16in = 1.33)',value:'1.33',step:'0.01'},
    {id:'price',label:'Price per full cord',hint:'(optional, $)',value:'300',step:'10'}
  ],
  lines:[
    {id:'cf',label:'Cubic feet stacked'},
    {id:'faceCords',label:'Face cords (16in logs)'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),H=num('height'),D=num('depth'),P=num('price');
var cf=L*H*D,cords=cf/128,faceCords=cords*3;
set('main',(cords?cords.toFixed(2):'0')+' cords');
set('cf',cf.toFixed(0)+' cu ft');
set('faceCords',faceCords.toFixed(2)+' face cords');
set('cost',P>0?money(cords*P):'—');`,
  content:{
    intro:'A full cord is a stack measuring 4&nbsp;ft high × 8&nbsp;ft long × 4&nbsp;ft deep — 128 cubic feet of stacked wood. The calculator multiplies your stack&rsquo;s length, height and depth to get cubic feet, then divides by 128 to get cords.',
    example:'<strong>Worked example — an 8&nbsp;ft long, 4&nbsp;ft high stack of 16-inch logs (1.33&nbsp;ft deep):</strong><br>8 × 4 × 1.33 = 42.6 cubic feet → 42.6 ÷ 128 = <strong>0.33 cords</strong> — exactly <strong>1 face cord</strong>.',
    h3:'Cord vs. face cord',
    p:'A full cord is always 128 cubic feet, but a &ldquo;face cord&rdquo; (also called a rick) is a 4×8 stack of shorter logs — commonly 16 inches — and equals about one-third of a full cord. Always confirm which one a seller means before you buy.',
    faqs:[
      {q:'How many cords of firewood do I need for winter?',a:'Most homes burning wood as a primary heat source use <strong>3–6 full cords</strong> per heating season, depending on climate, stove efficiency, and how often it&rsquo;s used.'},
      {q:'What&rsquo;s the difference between a cord and a face cord?',a:'A full cord is 4×4×8&nbsp;ft (128 cubic feet). A face cord is a 4×8&nbsp;ft stack of shorter logs (often 16in) — about <strong>1/3 of a full cord</strong>.'}
    ]
  }
});

C.push({
  slug:'decomposed-granite-calculator', emoji:'🟤', name:'Decomposed Granite Calculator',
  tile:'Tons & cubic yards for pathways & patios',
  title:'Decomposed Granite Calculator — How Much DG Do I Need? (Tons & Yards)',
  desc:'Free decomposed granite calculator. Enter your area and depth for cubic yards, tons, and estimated cost.',
  h1:'Decomposed Granite Calculator', sub:'How much decomposed granite do you need? Enter your area and depth for yards, tons, and cost.',
  buy:"landscape hand tampers",
  buyingTip:"Ask the supplier how loose volume translates to your finished compacted depth. Compare hand tools with local rentals for large paths.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'20',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'5',step:'0.1'},
    {id:'depth',label:'Depth',hint:'(inches)',value:'3',step:'0.5'},
    {id:'price',label:'Price per ton',hint:'(optional, $)',value:'45',step:'1'}
  ],
  lines:[
    {id:'tons',label:'Estimated tons needed'},
    {id:'cf',label:'Cubic feet'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*W*(D/12),cy=cf/27,tons=cy*1.5;
set('main',(cy?cy.toFixed(2):'0')+' cubic yards');
set('tons',tons.toFixed(2)+' tons');
set('cf',cf.toFixed(1)+' cu ft');
set('cost',P>0?money(tons*P):'—');`,
  content:{
    intro:'It calculates the volume of your path or patio, converts it to cubic yards, then to tons using a typical compacted decomposed granite weight of about 1.5 tons per cubic yard.',
    example:'<strong>Worked example — a 20&nbsp;ft × 5&nbsp;ft path at 3&nbsp;inches deep:</strong><br>20 × 5 × (3 ÷ 12) = 25 cubic feet → ÷ 27 = <strong>0.93 cubic yards</strong> → × 1.5 = <strong>1.39 tons</strong>.',
    h3:'Decomposed granite vs. gravel',
    p:'Decomposed granite (DG) contains fine particles that compact into a firm, sandy-textured surface — unlike loose gravel, which stays loose underfoot. That makes it a popular choice for walking paths and patios where a solid, walkable surface matters more than drainage. Calculate a base layer separately from the DG topping; they can have different depths and material weights. Use the <a href="/gravel-calculator">gravel calculator</a> for a separate base-material estimate.',
    faqs:[
      {q:'How many tons of decomposed granite do I need per cubic yard?',a:'About <strong>1.5 tons</strong> per cubic yard once compacted, though it varies slightly by moisture and particle size.'},
      {q:'How deep should decomposed granite be for a path?',a:'<strong>2–3 inches</strong> compacted is standard for a walking path. Driveways or patios that see more weight typically want <strong>3–4 inches</strong> over a compacted base.'},
      {q:'Should I order extra decomposed granite for compaction?',a:'Enter the finished compacted depth you want, then confirm whether the supplier quotes its coverage or tonnage loose or compacted. Do not apply a universal compaction percentage: material gradation, moisture, and the supplier&rsquo;s stated yield can change the delivered quantity.'}
    ]
  }
});

C.push({
  slug:'ice-melt-calculator', emoji:'❄️', name:'Ice Melt Calculator',
  tile:'Bags of rock salt or ice melt for driveways & walkways',
  title:'Ice Melt Calculator — How Much Rock Salt Do I Need? (Bags & Cost)',
  desc:'Free ice melt calculator. Enter your area and application rate for pounds needed, 50lb bags, and estimated cost.',
  h1:'Ice Melt Calculator', sub:'How much rock salt or ice melt do you need? Enter your area for pounds, bags, and cost.',
  buy:"ice melt spreaders",
  buyingTip:"Check the label rate for the surface and temperature. Match the spreader opening to the granule size.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'50',step:'1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'12',step:'1'},
    {id:'rate',label:'Application rate',hint:'(lb per 1,000 sq ft)',value:'4',step:'0.5'},
    {id:'price',label:'Price per 50 lb bag',hint:'(optional, $)',value:'12',step:'1'}
  ],
  lines:[
    {id:'area',label:'Area to treat'},
    {id:'lbs',label:'Pounds of salt needed'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),R=num('rate'),P=num('price');
var area=L*W,lbs=area*(R/1000),bags=Math.ceil(lbs/50)||1;
set('main',bags+' bags (50 lb)');
set('area',area.toFixed(0)+' sq ft');
set('lbs',lbs.toFixed(1)+' lb');
set('cost',P>0?money(bags*P):'—');`,
  content:{
    intro:'The calculator finds the area you need to treat, then applies your chosen spread rate (in pounds per 1,000 square feet) to get total pounds needed, rounded up to whole 50&nbsp;lb bags.',
    example:'<strong>Worked example — a 50&nbsp;ft × 12&nbsp;ft driveway (600 sq ft) at the standard 4&nbsp;lb/1,000&nbsp;sq&nbsp;ft rate:</strong><br>600 × (4 ÷ 1000) = <strong>2.4 lb</strong> per application — well under one 50&nbsp;lb bag, which is why a single bag usually lasts most driveways several applications.',
    h3:'Picking the right application rate',
    p:'Use about <strong>4 lb per 1,000 sq ft</strong> for a light, preventative coating on fresh snow. For packed ice or heavy buildup, bump that up to <strong>8–10 lb per 1,000 sq ft</strong>. Applying more than needed wastes product and can harm nearby grass and concrete.',
    faqs:[
      {q:'How much rock salt do I need for my driveway?',a:'For an average two-car driveway (~600 sq ft) at a light application rate, about <strong>2–3 lb</strong> per application — a single 50&nbsp;lb bag typically covers most driveways for the whole season.'},
      {q:'What ice melt application rate should I use?',a:'<strong>4 lb per 1,000 sq ft</strong> for a light coating on fresh snow, up to <strong>8–10 lb per 1,000 sq ft</strong> for packed ice or heavy snow.'}
    ]
  }
});

C.push({
  slug:'riprap-calculator', emoji:'🪨', name:'Riprap Calculator',
  tile:'Tons of rock for erosion control & slopes',
  title:'Riprap Calculator — How Much Rip Rap Do I Need? (Tons & Yards)',
  desc:'Free riprap calculator. Enter your area and depth for cubic yards, tons, and the estimated cost of erosion-control rock.',
  h1:'Riprap Calculator', sub:'How much riprap do you need? Enter your area and depth for yards, tons, and cost.',
  buy:"geotextile filter fabric",
  buyingTip:"Confirm the specified rock gradation with the quarry. Include overlaps and edge allowances when pricing the specified filter layer.",
  inputs:[
    {id:'len',label:'Length',hint:'(feet)',value:'30',step:'0.1'},
    {id:'wid',label:'Width',hint:'(feet)',value:'6',step:'0.1'},
    {id:'depth',label:'Depth',hint:'(inches)',value:'12',step:'1'},
    {id:'price',label:'Price per ton',hint:'(optional, $)',value:'65',step:'1'}
  ],
  lines:[
    {id:'tons',label:'Estimated tons needed'},
    {id:'cf',label:'Cubic feet'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*W*(D/12),cy=cf/27,tons=cy*1.4;
set('main',(cy?cy.toFixed(2):'0')+' cubic yards');
set('tons',tons.toFixed(2)+' tons');
set('cf',cf.toFixed(1)+' cu ft');
set('cost',P>0?money(tons*P):'—');`,
  content:{
    intro:'It calculates the volume of your slope or drainage area from length, width and depth, converts that to cubic yards, then to tons using a typical riprap weight of about 1.4 tons per cubic yard.',
    example:'<strong>Worked example — a 30&nbsp;ft × 6&nbsp;ft streambank section at 12&nbsp;inches deep:</strong><br>30 × 6 × (12 ÷ 12) = 180 cubic feet → ÷ 27 = <strong>6.67 cubic yards</strong> → × 1.4 = <strong>9.33 tons</strong>.',
    h3:'How thick should a riprap layer be?',
    p:'Layer thickness should run about <strong>1.5–2× the diameter</strong> of the largest stone in the mix, which usually works out to <strong>9–24 inches</strong> depending on the riprap class and how much erosion energy the slope needs to handle.',
    faqs:[
      {q:'How many tons of riprap per cubic yard?',a:'About <strong>1.4 tons</strong> per cubic yard, though larger, more angular classes can run slightly heavier or lighter depending on void space.'},
      {q:'How deep should a riprap layer be?',a:'Typically <strong>1.5–2 times</strong> the largest stone diameter — commonly <strong>9–24 inches</strong> for slope and streambank protection.'}
    ]
  }
});

C.push({
  slug:'french-drain-calculator', emoji:'🚰', name:'French Drain Calculator',
  tile:'Gravel & pipe for a French drain trench',
  title:'French Drain Calculator — How Much Gravel & Pipe Do I Need?',
  desc:'Free French drain calculator. Enter your trench length, width, and depth for gravel needed in tons, perforated pipe length, and estimated cost.',
  h1:'French Drain Calculator', sub:'How much gravel and pipe do you need? Enter your trench dimensions for tons, pipe, and cost.',
  buy:"perforated drain pipe",
  buyingTip:"Measure collection runs and solid outlet runs separately. Check fittings against the actual pipe diameter and wall type.",
  inputs:[
    {id:'len',label:'Trench length',hint:'(feet)',value:'50',step:'1'},
    {id:'wid',label:'Trench width',hint:'(inches)',value:'12',step:'1'},
    {id:'depth',label:'Trench depth',hint:'(inches)',value:'18',step:'1'},
    {id:'price',label:'Price per ton of gravel',hint:'(optional, $)',value:'45',step:'1'}
  ],
  lines:[
    {id:'cy',label:'Cubic yards of gravel'},
    {id:'pipe',label:'Perforated pipe needed'},
    {id:'cost',label:'Estimated gravel cost'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),P=num('price');
var cf=L*(W/12)*(D/12),cy=cf/27,tons=cy*1.4,pipe=Math.ceil(L*1.1);
set('main',(tons?tons.toFixed(2):'0')+' tons of gravel');
set('cy',cy.toFixed(2)+' cu yd');
set('pipe',pipe+' ft');
set('cost',P>0?money(tons*P):'—');`,
  content:{
    intro:'It finds the trench volume from its length, width and depth, converts that to cubic yards and tons of drain rock (at about 1.4 tons per cubic yard), and adds 10% to the trench length for the perforated pipe to cover fittings and waste.',
    example:'<strong>Worked example — a 50&nbsp;ft trench, 12&nbsp;in wide, 18&nbsp;in deep:</strong><br>50 × 1 × 1.5 = 75 cubic feet → ÷ 27 = <strong>2.78 cubic yards</strong> → × 1.4 = <strong>3.89 tons</strong> of gravel, plus <strong>55&nbsp;ft</strong> of perforated pipe.',
    h3:'How deep and wide should a French drain trench be?',
    p:'Most residential French drains use a trench <strong>12–18 inches wide</strong> and <strong>18–24 inches deep</strong>, sloped at roughly a 1% grade (about 1 inch of drop per 8 ft) toward the outlet so water keeps moving.',
    faqs:[
      {q:'How much gravel do I need for a French drain?',a:'About <strong>1.4 tons per cubic yard</strong> of trench volume — for a typical 12in-wide, 18in-deep trench that&rsquo;s roughly <strong>0.08 tons per linear foot</strong>.'},
      {q:'What size perforated pipe is used for a French drain?',a:'Most residential drains use <strong>4-inch perforated pipe</strong>, wrapped in fabric sock and surrounded by gravel to filter out sediment.'}
    ]
  }
});

C.push({
  slug:'chain-link-fence-calculator', emoji:'🔗', name:'Chain Link Fence Calculator',
  tile:'Posts, rail & mesh for a chain link fence',
  title:'Chain Link Fence Calculator — How Many Posts & How Much Mesh?',
  desc:'Free chain link fence calculator. Enter your fence length and post spacing for the number of posts, mesh footage, and estimated cost.',
  h1:'Chain Link Fence Calculator', sub:'How many posts and how much mesh do you need? Enter your fence length and spacing.',
  buy:"chain link fence fittings",
  buyingTip:"Separate terminal and line posts by diameter. Count gate hardware separately before buying fittings.",
  inputs:[
    {id:'len',label:'Total fence length',hint:'(feet)',value:'100',step:'1'},
    {id:'spacing',label:'Post spacing',hint:'(feet)',value:'10',step:'0.5'},
    {id:'meshPrice',label:'Price per foot of mesh',hint:'(optional, $)',value:'8',step:'0.5'},
    {id:'postPrice',label:'Price per post',hint:'(optional, $)',value:'25',step:'1'}
  ],
  lines:[
    {id:'mesh',label:'Mesh fabric needed'},
    {id:'rail',label:'Top rail needed'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var Ln=num('len'),S=num('spacing'),Mp=num('meshPrice'),Pp=num('postPrice');
var posts=S>0?Math.ceil(Ln/S)+1:0,mesh=Ln,rail=Ln;
set('main',posts+' posts needed');
set('mesh',mesh.toFixed(0)+' ft');
set('rail',rail.toFixed(0)+' ft');
set('cost',(Mp>0||Pp>0)?money(Ln*Mp+posts*Pp):'—');`,
  content:{
    intro:'It divides your total fence length by the post spacing to get the number of line posts (plus one extra end post), then sets the chain link fabric and top rail footage equal to the total run length.',
    example:'<strong>Worked example — a 100&nbsp;ft fence line at 10&nbsp;ft post spacing:</strong><br>100 ÷ 10 = 10 sections → <strong>11 posts</strong>, plus 100&nbsp;ft of mesh fabric and 100&nbsp;ft of top rail.',
    h3:'Plan the gate opening before ordering fabric',
    p:'Subtract the clear gate width from the fence run when you order mesh and top rail; the opening is not covered by fabric. Each gate uses two terminal posts, and corners and ends need terminal posts too. Do not assume a 100 ft fabric roll can cover a 100 ft run with a gate: reserve the opening and check the usable roll length before buying. Size the concrete footings separately with the <a href="/post-hole-calculator">post-hole calculator</a>.',
    faqs:[
      {q:'How far apart should chain link fence posts be?',a:'Line posts are typically spaced <strong>8–10 ft</strong> apart, with terminal posts at every corner, end, and gate.'},
      {q:'How much does chain link fencing cost per foot?',a:'Materials alone usually run <strong>$6–$12 per linear foot</strong> for standard residential-height fabric, before installation labor.'}
    ]
  }
});

C.push({
  slug:'shiplap-calculator', emoji:'🪵', name:'Shiplap Calculator',
  tile:'Boards & linear feet for a shiplap wall',
  title:'Shiplap Calculator — How Much Shiplap Do I Need?',
  desc:'Free shiplap calculator. Enter your wall width, height, and board face width for total linear feet, number of boards, and estimated cost including waste.',
  h1:'Shiplap Calculator', sub:'How much shiplap do you need? Enter your wall size and board width for boards, linear feet, and cost.',
  buy:"shiplap spacers",
  buyingTip:"Use installed face width after the overlap. Check whether your boards already include a built-in reveal.",
  inputs:[
    {id:'wid',label:'Wall width',hint:'(feet)',value:'12',step:'0.1'},
    {id:'ht',label:'Wall height',hint:'(feet)',value:'8',step:'0.1'},
    {id:'face',label:'Board face width',hint:'(inches, exposed)',value:'5.25',step:'0.05'},
    {id:'blen',label:'Board length',hint:'(feet)',value:'8',step:'1'},
    {id:'waste',label:'Waste allowance',hint:'(%)',value:'10',step:'1'},
    {id:'price',label:'Price per linear foot',hint:'(optional, $)',value:'1.5',step:'0.05'}
  ],
  lines:[
    {id:'lf',label:'Total linear feet'},
    {id:'sf',label:'Wall area covered'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var W=num('wid'),H=num('ht'),F=num('face'),B=num('blen'),X=num('waste'),P=num('price');
var courses=F>0?Math.ceil(H*12/F):0,lf=Math.ceil(courses*W*(1+X/100)),boards=B>0?Math.ceil(lf/B):0;
set('main',boards+' boards ('+B+' ft)');
set('lf',lf+' linear ft');
set('sf',(W*H).toFixed(0)+' sq ft');
set('cost',P>0?money(lf*P):'—');`,
  content:{
    intro:'It divides the wall height by the exposed face width of one board to get the number of rows (rounded up), multiplies by the wall width for total linear feet, adds your waste allowance, and divides by board length to get the number of boards.',
    example:'<strong>Worked example — a 12&nbsp;ft wide × 8&nbsp;ft tall wall with 5.25&nbsp;in exposed-face boards:</strong><br>96 in ÷ 5.25 in = 18.3 → <strong>19 rows</strong> × 12 ft = 228 linear feet → + 10% waste = <strong>251 linear feet</strong> → ÷ 8 ft boards = <strong>32 boards</strong>.',
    h3:'Nominal vs. actual (exposed) board width',
    p:'A &ldquo;1×6&rdquo; shiplap board is about 5.5&nbsp;in wide, but the <strong>overlap (rabbet) hides roughly ¼–½ inch</strong>, so the visible face is closer to <strong>5–5.25 inches</strong>. Always use the exposed face width, not the nominal size, or you will come up short.',
    faqs:[
      {q:'How much extra shiplap should I buy for waste?',a:'Plan on <strong>10%</strong> for a straight wall, and <strong>15%</strong> if you have many outlets, windows, or angled cuts.'},
      {q:'How do I calculate how many shiplap boards I need?',a:'Divide wall height by the exposed board width to get rows, multiply by wall width for linear feet, add waste, then divide by the board length and round up.'}
    ]
  }
});

C.push({
  slug:'flagstone-calculator', emoji:'🪨', name:'Flagstone Calculator',
  tile:'Tons of flagstone for a patio or walkway',
  title:'Flagstone Calculator — How Much Flagstone Do I Need?',
  desc:'Free flagstone calculator. Enter your patio or walkway size and stone thickness for tons of flagstone needed, square feet to order, and estimated cost.',
  h1:'Flagstone Calculator', sub:'How much flagstone do you need? Enter your area and stone thickness for tons and cost.',
  buy:"flagstone joint filler",
  buyingTip:"Check stone coverage at your chosen joint spacing. Confirm that the filler supports the widest gap in your layout.",
  inputs:[
    {id:'len',label:'Area length',hint:'(feet)',value:'20',step:'0.5'},
    {id:'wid',label:'Area width',hint:'(feet)',value:'10',step:'0.5'},
    {id:'thick',label:'Stone thickness',hint:'(inches)',value:'1.5',step:'0.25'},
    {id:'waste',label:'Waste allowance',hint:'(%)',value:'10',step:'1'},
    {id:'price',label:'Price per ton',hint:'(optional, $)',value:'300',step:'5'}
  ],
  lines:[
    {id:'sf',label:'Square feet to order'},
    {id:'lb',label:'Total weight'},
    {id:'cost',label:'Estimated cost'}
  ],
  body:`var L=num('len'),W=num('wid'),T=num('thick'),X=num('waste'),P=num('price');
var area=L*W,sf=area*(1+X/100),lb=sf*T*13,tons=lb/2000;
set('main',tons.toFixed(2)+' tons of flagstone');
set('sf',sf.toFixed(0)+' sq ft');
set('lb',Math.round(lb).toLocaleString()+' lb');
set('cost',P>0?money(tons*P):'—');`,
  content:{
    intro:'It multiplies your area by a waste allowance to get the square feet to order, then estimates weight at about 13 pounds per square foot for every inch of stone thickness (roughly 155 lb per cubic foot), and converts pounds to tons.',
    example:'<strong>Worked example — a 20&nbsp;ft × 10&nbsp;ft patio with 1.5&nbsp;in thick flagstone and 10% waste:</strong><br>200 sq ft × 1.10 = <strong>220 sq ft</strong> → 220 × 1.5 × 13 = 4,290 lb → ÷ 2,000 = <strong>2.15 tons</strong>.',
    h3:'Why flagstone is sold by the ton',
    p:'Irregular flagstone varies in thickness and shape, so suppliers sell it by weight. Most yards quote roughly <strong>100–150 square feet per ton</strong> at 1–1.5 inches thick, and irregular pieces need <strong>10–15% extra</strong> for cutting and fitting.',
    extra:'<h3>Separate the stone estimate from the base</h3><p>For a dry-laid patio, estimate the compacted base and bedding material separately from the flagstone. The stone thickness field is for the flagstone itself; it is not the excavation depth. Use the <a href="/gravel-calculator">gravel calculator</a> for a compacted base and the <a href="/sand-calculator">sand calculator</a> for bedding, based on the depths in your installation plan. Ask the supplier whether its tonnage coverage assumes the thickness range you selected.</p>',
    faqs:[
      {q:'How many square feet does a ton of flagstone cover?',a:'About <strong>150 square feet</strong> at 1 inch thick, <strong>100 square feet</strong> at 1.5 inches, and <strong>75 square feet</strong> at 2 inches.'},
      {q:'How much waste should I allow for a flagstone patio?',a:'Allow <strong>10–15%</strong>. Irregular shapes need more cutting and fitting than uniform pavers, so a little extra makes for a better-looking layout.'}
    ]
  }
});

C.push({
  slug:'pond-liner-calculator', emoji:'💧', name:'Pond Liner Calculator',
  tile:'Liner size & volume for a backyard pond',
  title:'Pond Liner Calculator — What Size Pond Liner Do I Need?',
  desc:'Free pond liner calculator. Enter your pond length, width, depth, and overlap for the liner size to buy, pond volume in gallons, and estimated cost.',
  h1:'Pond Liner Calculator', sub:'What size liner do you need? Enter your pond dimensions for liner size, gallons, and cost.',
  buy:"pond liners",
  buyingTip:"Compare both required dimensions with the available sheet sizes. Enough total square footage can still leave one side too short.",
  inputs:[
    {id:'len',label:'Pond length',hint:'(feet)',value:'10',step:'0.5'},
    {id:'wid',label:'Pond width',hint:'(feet)',value:'8',step:'0.5'},
    {id:'depth',label:'Maximum depth',hint:'(feet)',value:'2',step:'0.5'},
    {id:'over',label:'Overlap on each side',hint:'(feet)',value:'1',step:'0.5'},
    {id:'price',label:'Price per sq ft of liner',hint:'(optional, $)',value:'1',step:'0.05'}
  ],
  lines:[
    {id:'area',label:'Liner area'},
    {id:'order',label:'Standard size to order'},
    {id:'gal',label:'Approx. pond volume'},
    {id:'cost',label:'Estimated liner cost'}
  ],
  body:`var L=num('len'),W=num('wid'),D=num('depth'),O=num('over'),P=num('price');
var ll=L+2*D+2*O,lw=W+2*D+2*O,area=ll*lw;
var ol=Math.ceil(ll/5)*5,ow=Math.ceil(lw/5)*5;
var gal=L*W*D*0.7*7.48;
set('main',ll.toFixed(0)+' × '+lw.toFixed(0)+' ft liner');
set('area',area.toFixed(0)+' sq ft');
set('order',ol+' × '+ow+' ft');
set('gal',Math.round(gal).toLocaleString()+' gallons');
set('cost',P>0?money(ol*ow*P):'—');`,
  content:{
    intro:'It adds twice the maximum depth (so the liner can run down one side and up the other) plus an overlap allowance on every edge to the pond&rsquo;s length and width. Pond volume uses length × width × depth × 0.7 (a shape factor for sloped sides) × 7.48 gallons per cubic foot.',
    example:'<strong>Worked example — a 10&nbsp;ft × 8&nbsp;ft pond, 2&nbsp;ft deep, with a 1&nbsp;ft overlap on each side:</strong><br>Length: 10 + (2 × 2) + (2 × 1) = <strong>16 ft</strong>; width: 8 + 4 + 2 = <strong>14 ft</strong> → 224 sq ft. Round up to the standard <strong>20 × 15 ft</strong> liner. Volume: 10 × 8 × 2 × 0.7 × 7.48 ≈ <strong>838 gallons</strong>.',
    h3:'Measure the maximum depth, not the average',
    p:'Use the <strong>deepest point</strong> of the pond, including any shelves you dig, and the <strong>longest and widest</strong> dimensions. Liners are sold in standard sizes (usually 5&nbsp;ft increments), so round up rather than down.',
    faqs:[
      {q:'How much overlap should a pond liner have?',a:'Plan on <strong>1–2 feet</strong> of overlap on every side so the edge can be tucked under rocks or coping and sit above the waterline.'},
      {q:'How do I figure out how many gallons my pond holds?',a:'Multiply length × width × average depth in feet, then by <strong>7.48</strong>. For irregular ponds with sloped sides, multiply by about <strong>0.7</strong> first for a realistic estimate.'}
    ]
  }
});

// Use installed dimensions and supplier yields. Do not infer bag yield from weight.
const fields = rows => rows.map(([id,label,hint,value])=>({id,label,hint,value,step:'any'}));
const breakdown = rows => rows.map(([id,label])=>({id,label}));
const bagLines = breakdown([['netVolume','Joint or bed volume'],['grossVolume','Including allowance'],['orderCost','Whole bag cost']]);
const orderBags = `
var yieldFt=num('yieldFt'), allowance=num('allowance'), price=num('price');
var gross=volume*(1+allowance/100), count=Math.ceil(gross/yieldFt-1e-10);
var valid=volume>0 && yieldFt>0 && Number.isSafeInteger(count) && count>0;
set('main',valid?count+(count===1?' bag':' bags'):'Check dimensions and yield');
set('netVolume',volume>0?Number(volume.toPrecision(5))+' cu ft':'—');
set('grossVolume',volume>0?Number(gross.toPrecision(5))+' cu ft':'—');
set('orderCost',valid && price>0?'$'+(price*count).toFixed(2):'—');`;

C.push({
  slug:'deck-mud-calculator', emoji:'📐', name:'Deck Mud Calculator',
  tile:'Floor mud bags by square feet and bed thickness',
  title:'Deck Mud Calculator for Floor Area, Thickness and Bag Yield',
  desc:'Estimate floor mud volume and whole bags from square feet, average depth in inches and your product yield. Compare a level bed with a tapered bed.',
  h1:'Deck Mud Calculator', sub:'Enter the floor area and average mortar bed thickness. Replace the example yield with the figure on your bag.',
  buy:'mortar screed tools',
  buyingTip:'Check the finished volume per bag, then compare total bag costs. Confirm screed length against your work area.',
  inputs:fields([['area','Floor area','(sq ft)',60],['depth','Average thickness','(in)',1.25],['yieldFt','Yield per bag','(cu ft)',0.66],['allowance','Extra material','(%)',10],['price','Bag price','(optional, $)',0]]),
  lines:bagLines,
  body:"var volume=num('area')*num('depth')/12;"+orderBags,
  content:{
    intro:'Divide thickness in inches by 12 to get feet. Multiply by the actual floor area, add your allowance, then divide by finished yield. Round up once at the end.',
    example:'<strong>60 square feet at 1¼ inches</strong><br>60 × 1.25 ÷ 12 = 6.25 cubic feet. With 10% extra, 6.875 ÷ 0.66 means 11 bags. At 0.50 cubic feet per bag the same bed takes 14 bags.',
    h3:'When is the midpoint depth accurate?',
    p:'For a rectangular strip tapering evenly from 1 inch to 1½ inches in one direction, use 1¼ inches. For several planes or an offset drain, calculate each section separately. Add the unrounded volumes before applying waste and rounding to bags.',
    extra:'<h3>Where the example yields come from</h3><p>The <a href="https://www.quikrete.com/construction-products-guide/-/assets/files/data%20sheet%20-%20floor%20mud%201548-81.pdf">QUIKRETE Floor Mud data sheet</a> lists approximate yields of 0.66 cubic feet for 80 lb and 0.50 for 60 lb. Use your own product instructions for allowable thickness and installation.</p>',
    faqs:[
      {q:'Should I use the tile order area?',a:'Use the installed footprint. Spare tiles and cuts increase the order without increasing the mortar bed.'},
      {q:'Is bonding mortar included?',a:'No. Estimate the separate bonding layer with the <a href="/thinset-calculator">thinset calculator</a> using the specified trowel coverage.'},
      {q:'What if the bag lists coverage in square feet?',a:'Multiply the stated coverage by its reference thickness in inches and divide by 12. For example, 6 square feet at 1 inch is 0.5 cubic feet.'}
    ]
  }
});

C.push({
  slug:'pointing-calculator', emoji:'🧱', name:'Pointing Calculator',
  tile:'Repointing mortar by joint length, width and depth',
  title:'Pointing Calculator for Mortar Joints and Repointing Bags',
  desc:'Estimate mortar volume for repointing brick or stone using measured joint length, average width, repair depth and bag yield.',
  h1:'Pointing Calculator', sub:'Measure the joints you plan to refill. Enter total linear feet rather than the square footage of the wall.',
  buy:'masonry pointing trowels',
  buyingTip:'Compare the blade width with your narrowest joint. Have the mortar specification checked for compatibility with the existing masonry.',
  inputs:fields([['run','Total joint length','(ft)',200],['width','Joint width','(in)',0.375],['depth','Repair depth','(in)',0.75],['yieldFt','Yield per bag','(cu ft)',0.5],['allowance','Extra material','(%)',10],['price','Bag price','(optional, $)',0]]),
  lines:bagLines,
  body:"var volume=num('run')*num('width')*num('depth')/144;"+orderBags,
  content:{
    intro:'The estimate treats each cleaned joint as a rectangular channel. Multiply length in feet by width and depth in inches, then divide by 144 to convert the cross section to square feet.',
    example:'<strong>200 feet of joints, ⅜ inch wide and ¾ inch deep</strong><br>200 × 0.375 × 0.75 ÷ 144 = 0.390625 cubic feet. Adding 10% gives about 0.43 cubic feet, within one example half-cubic-foot bag.',
    h3:'How to measure a patch without counting intersections twice',
    p:'Measure the continuous horizontal runs first. Add the short vertical gaps between those runs, stopping at the edges of the horizontal joints. Leave sound areas out of the total. For uneven joints, group similar widths and add their volumes before ordering.',
    extra:'<h3>Scaling from a sample</h3><p>If a representative 10 square foot patch contains 36 linear feet of joints, a similar 50 square foot patch contains about 180 feet. If only a third needs repair, start with 60 feet. Check another patch before using that ratio for the entire wall.</p>',
    faqs:[
      {q:'Can I use this for new brickwork?',a:'For full-depth bedding, use the <a href="/mortar-calculator">mortar calculator</a>. This tool covers the measured face repair only.'},
      {q:'Do the example dimensions specify how far to rake out a joint?',a:'No. They illustrate volume only. Use the actual repair specification, especially on historic masonry.'},
      {q:'What if the repair depth doubles?',a:'For the same width and run, doubling depth doubles the volume. In the example, that changes the order to two half-cubic-foot bags.'}
    ]
  }
});


/* ---------- categories ---------- */
const CATEGORIES = ['Concrete & Masonry','Landscaping','Flooring & Tile','Walls & Paint','Decking','Roofing','Outdoor'];
const CAT = {
  'pointing-calculator':'Concrete & Masonry',
  'deck-mud-calculator':'Flooring & Tile',
  'concrete-calculator':'Concrete & Masonry',
  'paver-calculator':'Concrete & Masonry',
  'brick-calculator':'Concrete & Masonry',
  'concrete-block-calculator':'Concrete & Masonry',
  'sand-calculator':'Concrete & Masonry',
  'mulch-calculator':'Landscaping',
  'gravel-calculator':'Landscaping',
  'topsoil-calculator':'Landscaping',
  'sod-calculator':'Landscaping',
  'grass-seed-calculator':'Landscaping',
  'tile-calculator':'Flooring & Tile',
  'flooring-calculator':'Flooring & Tile',
  'carpet-calculator':'Flooring & Tile',
  'paint-calculator':'Walls & Paint',
  'drywall-calculator':'Walls & Paint',
  'baseboard-calculator':'Walls & Paint',
  'plywood-calculator':'Walls & Paint',
  'deck-board-calculator':'Decking',
  'deck-stain-calculator':'Decking',
  'roofing-calculator':'Roofing',
  'fence-calculator':'Outdoor',
  'asphalt-calculator':'Outdoor',
  'pool-volume-calculator':'Outdoor',
  'excavation-calculator':'Outdoor',
  'wallpaper-calculator':'Walls & Paint',
  'insulation-calculator':'Walls & Paint',
  'crown-molding-calculator':'Walls & Paint',
  'stud-calculator':'Walls & Paint',
  'mortar-calculator':'Concrete & Masonry',
  'rebar-calculator':'Concrete & Masonry',
  'retaining-wall-calculator':'Outdoor',
  'compost-calculator':'Landscaping',
  'raised-bed-soil-calculator':'Landscaping',
  'fertilizer-calculator':'Landscaping',
  'driveway-sealer-calculator':'Outdoor',
  'gutter-calculator':'Outdoor',
  'stair-calculator':'Decking',
  'baluster-calculator':'Decking',
  'river-rock-calculator':'Landscaping',
  'underlayment-calculator':'Flooring & Tile',
  'potting-soil-calculator':'Landscaping',
  'thinset-calculator':'Flooring & Tile',
  'vinyl-siding-calculator':'Outdoor',
  'landscape-fabric-calculator':'Landscaping',
  'post-hole-calculator':'Concrete & Masonry',
  'board-foot-calculator':'Walls & Paint',
  'ceiling-tile-calculator':'Flooring & Tile',
  'stucco-calculator':'Outdoor',
  'grout-calculator':'Flooring & Tile',
  'caulk-calculator':'Walls & Paint',
  'epoxy-floor-calculator':'Flooring & Tile',
  'joint-compound-calculator':'Walls & Paint',
  'artificial-turf-calculator':'Landscaping',
  'landscape-edging-calculator':'Landscaping',
  'firewood-calculator':'Outdoor',
  'decomposed-granite-calculator':'Landscaping',
  'ice-melt-calculator':'Outdoor',
  'riprap-calculator':'Landscaping',
  'french-drain-calculator':'Outdoor',
  'chain-link-fence-calculator':'Outdoor',
  'shiplap-calculator':'Walls & Paint',
  'flagstone-calculator':'Concrete & Masonry',
  'pond-liner-calculator':'Outdoor'
};
function catOf(slug){ return CAT[slug] || 'Other'; }

/* ---------- templates ---------- */
const FONT = `<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#ff5c35">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet">`;

function esc(s){ return s; }

function renderInputs(inputs){
  let html = '';
  for (let i=0;i<inputs.length;i+=2){
    html += '    <div class="inputrow">\n';
    for (let j=i;j<Math.min(i+2,inputs.length);j++){
      const f = inputs[j];
      const hint = f.hint ? ` <span class="hint">${f.hint}</span>` : '';
      let control;
      if (f.type === 'select'){
        const opts = f.options.map(o=>`<option value="${o.v}"${o.sel?' selected':''}>${o.t}</option>`).join('');
        control = `<select id="${f.id}">${opts}</select>`;
      } else {
        control = `<input type="number" id="${f.id}" value="${f.value}" min="0" step="${f.step||'0.1'}" inputmode="decimal">`;
      }
      html += `      <div class="field">\n        <label for="${f.id}">${f.label}${hint}</label>\n        ${control}\n      </div>\n`;
    }
    html += '    </div>\n';
  }
  return html;
}

function renderLines(lines){
  return lines.map(l=>`        <div><span>${l.label}</span><span id="${l.id}">—</span></div>`).join('\n');
}

function faqSchema(c){
  const items = c.content.faqs.map(f=>({"@type":"Question","name":stripTags(f.q),"acceptedAnswer":{"@type":"Answer","text":stripTags(f.a)}}));
  return JSON.stringify({"@context":"https://schema.org","@type":"FAQPage","mainEntity":items});
}
function pageSchema(c){
  const faqs = c.content.faqs.map(f=>({"@type":"Question","name":stripTags(f.q),"acceptedAnswer":{"@type":"Answer","text":stripTags(f.a)}}));
  return JSON.stringify({
    "@context":"https://schema.org",
    "@graph":[
      {
        "@type":"WebApplication",
        "name":stripTags(c.name),
        "url":SITE+"/"+c.slug,
        "description":stripTags(c.desc),
        "applicationCategory":"BrowserApplication",
        "operatingSystem":"Any",
        "offers":{"@type":"Offer","price":"0","priceCurrency":"USD"}
      },
      {"@type":"FAQPage","mainEntity":faqs},
      {
        "@type":"BreadcrumbList",
        "itemListElement":[
          {"@type":"ListItem","position":1,"name":"Calculapedia","item":SITE+"/"},
          {"@type":"ListItem","position":2,"name":stripTags(c.name),"item":SITE+"/"+c.slug}
        ]
      }
    ]
  });
}
function stripTags(s){ return s.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&rsquo;/g,"'").replace(/&ldquo;|&rdquo;/g,'"').replace(/&amp;/g,'&'); }
function escapeHtml(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function socialMeta(title, desc, url){
  return `<meta property="og:type" content="website">
<meta property="og:site_name" content="Calculapedia">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${desc}">`;
}

// Optional affiliate configuration. Set AMAZON_TAG in the Cloudflare Pages
// build environment after joining the relevant affiliate program.
const AMAZON_TAG = process.env.AMAZON_TAG || 'calculapedia-20';
const AMAZON_DISCLOSURE = 'As an Amazon Associate I earn from qualifying purchases.';
function shopUrl(c){
  const query = encodeURIComponent(c.buy);
  const url = 'https://www.amazon.com/s?k=' + query;
  return AMAZON_TAG ? url + '&tag=' + encodeURIComponent(AMAZON_TAG) : url;
}

function relatedCalculators(c){
  const group = C.filter(x=>catOf(x.slug)===catOf(c.slug));
  const pos = group.indexOf(c);
  const pairs = {
    'tile':['deck-mud','thinset','grout'], 'thinset':['deck-mud','tile','grout'],
    'deck-mud':['tile','thinset','grout'], 'brick':['pointing','mortar'],
    'mortar':['pointing','brick'], 'pointing':['mortar','brick']
  };
  const first = (pairs[c.slug.replace(/-calculator$/,'')] || []).map(key=>C.find(x=>x.slug===key+'-calculator'));
  const related = [...new Set([...first, ...group.slice(pos+1), ...group.slice(0,pos)])].slice(0,4);
  if (!related.length) return '';
  return `<section class="content related">
    <h2>Related ${catOf(c.slug)} Calculators</h2>
    <div class="related-grid">
${related.map(x=>`      <a class="related-link" href="/${x.slug}"><strong>${x.name}</strong><span>${x.tile}</span></a>`).join('\n')}
    </div>
  </section>`;
}

const GUIDANCE = {
  'Concrete & Masonry': {
    heading:'Planning a concrete or masonry project',
    body:'Material estimates are only one part of a masonry job. Check the product yield on the bag or supplier quote, allow for the shape of the site, and confirm delivery minimums before ordering. For structural work, follow local building requirements and get advice from a qualified professional.'
  },
  'Landscaping': {
    heading:'Planning a landscaping project',
    body:'Measure each section separately when a bed or lawn is not a perfect rectangle, then add the sections together. Depth, moisture, compaction, and the way a supplier loads material can change the final quantity, so use the result as a purchasing estimate and confirm the supplier\'s coverage information.'
  },
  'Flooring & Tile': {
    heading:'Planning a flooring or tile project',
    body:'Buy the material for one room from the same product batch when possible. Layout, pattern direction, damaged pieces, and cuts around doors or cabinets affect waste, so a simple rectangular calculation is a starting point rather than a cutting plan.'
  },
  'Walls & Paint': {
    heading:'Planning a wall or paint project',
    body:'Surface condition matters as much as area. Rough, porous, repaired, or strongly colored surfaces may need extra primer or paint. Check the coverage printed on the product you plan to use and account for trim, ceilings, openings, and a second coat where applicable.'
  },
  'Decking': {
    heading:'Planning a decking project',
    body:'Board dimensions are nominal sizes and can vary by product. Include joist layout, picture framing, stairs, fascia, seams, and the direction of the boards in a final takeoff. Structural sizing and ledger details should be checked against local code or reviewed by a qualified builder.'
  },
  'Roofing': {
    heading:'Planning a roofing project',
    body:'Roofing quantities depend on pitch, valleys, hips, ridges, penetrations, starter strips, and local product packaging. Treat this estimate as an early budget check and confirm the final takeoff with the shingle manufacturer\'s installation instructions or a roofing professional.'
  },
  'Outdoor': {
    heading:'Planning an outdoor project',
    body:'Outdoor quantities vary with site shape, access, drainage, soil conditions, and local material availability. Break irregular areas into simple sections, confirm the product specification with your supplier, and check permits or utility requirements before starting work.'
  }
};

function qualityGuidance(c){
  const g = GUIDANCE[catOf(c.slug)] || GUIDANCE.Outdoor;
  return `<section class="content guidance">
    <h2>${g.heading}</h2>
    <p>${g.body}</p>
    <h3>How to use this estimate</h3>
    <ul>
      <li>Measure the project in the units shown and recheck your measurements before ordering.</li>
      <li>Use the waste allowance as a planning buffer, not as a substitute for a detailed material takeoff.</li>
      <li>Compare the result with the package yield, coverage, or weight listed by your supplier.</li>
      <li>Prices are user-entered estimates and may change by location, product, delivery, and season.</li>
    </ul>
    <h3>Accuracy and limitations</h3>
    <p>Calculapedia provides educational planning estimates. It does not inspect your site, select products, guarantee quantities, or replace a contractor, engineer, architect, building official, or supplier. Confirm the final quantity and any safety or code requirements before buying or building.</p>
  </section>`;
}

// Fixed iframe height per calculator (inputs render 2-up inside the embed).
function embedHeight(c){ return 70 + Math.ceil(c.inputs.length/2)*90 + 70 + c.lines.length*34 + 60; }
function embedSnippet(c){
  return '<iframe src="'+SITE+'/embed/'+c.slug+'" width="100%" height="'+embedHeight(c)+'" '
    + 'style="border:1px solid #e5e7eb;border-radius:14px;max-width:480px" '
    + 'title="'+stripTags(c.h1)+' — Calculapedia" loading="lazy"></iframe>';
}
function embedPage(c){
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.h1} — Calculapedia</title>
<meta name="robots" content="noindex">
${FONT}
<link rel="stylesheet" href="../style.css?v=${VERSION}">
</head>
<body class="embed">
<div class="container">
  <section class="calc">
    <h1 style="font-size:21px;margin:0 0 14px;">${c.h1}</h1>
${renderInputs(c.inputs)}
    <div class="result">
      <div class="big" id="main">—</div>
      <div class="lines">
${renderLines(c.lines)}
      </div>
    </div>
    <a class="embed-credit" href="${SITE}/${c.slug}" target="_blank" rel="noopener">Powered by <b>Calculapedia</b> ↗</a>
  </section>
</div>
<script>
(function(){
function num(id){var e=document.getElementById(id);if(!e)return 0;var v=parseFloat(e.value);return isFinite(v)&&v>0?v:0;}
function val(id){var e=document.getElementById(id);return e?e.value:'';}
function intval(id){var v=parseInt(val(id),10);return isFinite(v)&&v>0?v:0;}
function money(n){return '$'+Math.round(n).toLocaleString();}
function set(id,t){var e=document.getElementById(id);if(e)e.textContent=t;}
function calc(){${c.body}}
document.querySelectorAll('.calc input, .calc select').forEach(function(el){el.addEventListener('input',calc);});
calc();
})();
</script>
</body>
</html>
`;
}

function renderFaqs(faqs){
  return faqs.map(f=>`    <h3>${f.q}</h3>\n    <p>${f.a}</p>`).join('\n');
}

// Set this to your AdSense publisher ID after approval, e.g. 'ca-pub-1234567890123456'.
// When set, the AdSense loader is injected into every page head and ads.txt is generated.
const ADSENSE_PUB = 'ca-pub-5602511390549170';
const ADSENSE_HEAD = ADSENSE_PUB
  ? `\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUB}" crossorigin="anonymous"></script>`
  : '';

const HEADER = `<header class="site">
  <div class="container">
    <a class="brand" href="/"><span class="wm">Calcula<i>pedia</i></span></a>
    <nav><a href="/">All calculators</a></nav>
  </div>
</header>`;

const FOOTER = `<footer class="site">
  <div class="container">
    <nav class="foot-nav"><a href="/">Calculators</a> · <a href="/methodology">Methodology</a> · <a href="/editorial-policy">Editorial policy</a> · <a href="/about">About</a> · <a href="/privacy">Privacy</a> · <a href="/business">For businesses</a> · <a href="/contact">Contact</a></nav>
    <div>© <span id="yr"></span> Calculapedia — free project calculators.</div>
    <div class="disclaimer">Estimates are for planning only. Always confirm quantities with your supplier or contractor before purchasing.</div>
    <div class="associate-statement">${AMAZON_DISCLOSURE}</div>
  </div>
</footer>`;

const commercialPages = [
  {
    slug:'business', title:'Custom Calculators and Sponsorship Inquiries | Calculapedia',
    desc:'Explore custom estimating tools for material suppliers, branded worksheets and clearly labeled sponsorship inquiries.',
    h1:'Calculapedia for businesses',
    body:`<p>Help customers turn a project measurement into an order they can check. Try the <a href="/supplier-comparison">printable supplier comparison</a> or explore the options below.</p>
    <section class="biz-block" id="custom">
      <h2>Custom calculators and licensing</h2>
      <p>A tile distributor might want to quote full cartons and pallets from a project area. A landscape yard might need to apply a delivery minimum and round mulch orders to half yards.</p>
      <p>For a custom project inquiry, include your website, product type, order increments and a public product sheet. Describe where the calculator would run and which results your customers need.</p>
      <a class="biz-link" href="mailto:hello@calculapedia.com?subject=Calculapedia%20%7C%20Custom%20calculator">Discuss a custom calculator</a>
    </section>
    <section class="biz-block" id="sponsor">
      <h2>Project sponsorships</h2>
      <p>Material suppliers and tool makers can propose a sponsorship for a relevant project guide. Include the category, target region, proposed dates and product information.</p>
      <p>Any paid placement must be labeled and separate from the estimate. Sponsors cannot change formulas, quantities or editorial conclusions. We do not promise traffic or sales.</p>
      <a class="biz-link" href="mailto:hello@calculapedia.com?subject=Calculapedia%20%7C%20Sponsorship">Propose a sponsorship</a>
    </section>
    <h2>Need the standard calculator?</h2>
    <p>The standard embed remains free. Choose a <a href="/">calculator</a> and copy the code below its guide. For a custom version, scope, pricing and usage rights require a separate agreement.</p>
    <p>These links open your email app. You decide what to send. You can also email hello@calculapedia.com directly. Please leave out customer records, credentials and private project details.</p>`
  },
  {
    slug:'supplier-comparison', title:'Material Quote Comparison | Pack Sizes and Delivery Costs',
    desc:'Compare two material quotes with different package sizes, minimum orders and delivery charges. Print a project purchasing worksheet without signing up.',
    h1:'Compare supplier quotes',
    body:`<p>Use the same unit for the quantity and both pack sizes, such as square feet of tile or cubic yards of mulch. Include any waste allowance once in the quantity.</p>
    <div id="quotes">
      <div class="field"><label for="need">Quantity needed, including waste</label><input id="need" type="number" min="0" step="any" value="110"></div>
      <div class="quote-grid">
      ${['A','B'].map((id,i)=>`<fieldset><legend>Supplier ${id}</legend>
        ${[['size','Units per pack',i?12:10],['price','Price per pack ($)',i?32:28],['minimum','Minimum packs',1],['fees','Total extra fees ($)',i?0:25]].map(([key,label,value])=>`<div class="field"><label for="${key+id}">${label}</label><input id="${key+id}" type="number" min="0" step="${key==='minimum'?1:'any'}" value="${value}"></div>`).join('')}
        <output id="total${id}"></output></fieldset>`).join('')}
      </div>
      <div class="quote-result" id="difference" role="status"></div>
      <button type="button" class="biz-link" id="print-quote">Print or save as PDF</button>
    </div>
    <noscript>Enable JavaScript for live totals. You can also use the example below to compare quotes by hand.</noscript>
    <script>
    (function(){
      const field = id => document.getElementById(id);
      const usd = cents => '$'+(cents/100).toFixed(2);
      function total(id){
        const [need,size,price,min,fees] = ['need','size'+id,'price'+id,'minimum'+id,'fees'+id].map(k=>field(k).valueAsNumber);
        const packs=Math.max(min,Math.ceil(need/size-1e-10));
        const cents=packs*Math.round(price*100)+Math.round(fees*100);
        if(!(need>0 && size>0 && price>=0 && fees>=0 && min>=0 && Number.isSafeInteger(min) && Number.isSafeInteger(packs) && packs>0 && Number.isSafeInteger(cents))){
          field('total'+id).textContent='Check quantities, whole pack minimum and costs.';
          return null;
        }
        field('total'+id).textContent=packs+(packs===1?' pack':' packs')+' · '+Number((packs*size).toFixed(4))+' units · '+usd(cents);
        return cents;
      }
      function update(){
        const a=total('A'), b=total('B');
        field('difference').textContent=a===null || b===null?'Complete both quotes to compare.':a===b?'The two totals are equal.':'Supplier '+(a<b?'A':'B')+' costs '+usd(Math.abs(a-b))+' less.';
      }
      field('quotes').addEventListener('input',update);
      field('print-quote').addEventListener('click',()=>window.print());
      update();
    })();
    </script>
    <section class="quote-notes">
      <h2>How a lower pack price can cost more</h2>
      <p>For 110 square feet, supplier A sells 10-square-foot cartons at $28. Eleven cartons cost $308, plus $25 delivery, for $333. Supplier B sells 12-square-foot cartons at $32. Ten cartons cover 120 square feet for $320 delivered. B saves $13 and leaves 10 square feet extra.</p>
      <p>These are example quotes. Replace all values with comparable products. Each quote rounds the required pack count up, applies the minimum pack count and adds fees once. Enter tax and delivery in extra fees if they are missing from the pack price. Prices round to cents.</p>
      <p>The comparison runs in your browser. It does not submit a quote or contact suppliers. Use the print button to keep a copy before closing the page.</p>
      <p>Estimate quantities for <a href="/tile-calculator">tile</a>, <a href="/mulch-calculator">mulch</a> or <a href="/deck-mud-calculator">floor mud</a>. Suppliers can <a href="/business#custom">ask about a branded version</a>.</p>
    </section>`
  }
];


const STATIC = [
  ...commercialPages,
  {
    slug:'about',
    title:'About Calculapedia — Free Material &amp; Cost Calculators',
    desc:'Calculapedia is a free collection of material and cost calculators for home and building projects.',
    h1:'About Calculapedia',
    body:`    <p>Calculapedia is a free collection of material and cost calculators for home and building projects. Whether you&rsquo;re pouring a concrete slab, mulching a garden bed, or tiling a floor, our tools tell you exactly how much material to buy &mdash; and roughly what it will cost &mdash; in seconds.</p>
    <h2>Why we built it</h2>
    <p>Estimating materials usually means hunting for a formula, converting units, and second-guessing yourself at the store. We wanted a faster way: enter your measurements, get a clear answer with a sensible waste allowance built in, and get on with the project.</p>
    <h2>How the estimates work</h2>
    <p>Every calculator uses standard industry formulas and rounds up with a reasonable allowance for waste and offcuts, so you&rsquo;re less likely to run short. Each one shows a worked example so you can see exactly how the number was reached.</p>
    <p>Our estimates are for planning only &mdash; always confirm quantities with your supplier or contractor before buying.</p>
    <h2>Free to use, free to share</h2>
    <p>All calculators are free, with no signup. You&rsquo;re welcome to embed any of them on your own website using the embed code at the bottom of each calculator page.</p>`
  },
  {
    slug:'privacy',
    title:'Privacy Policy — Calculapedia',
    desc:'How Calculapedia handles information, cookies, advertising, and affiliate links.',
    h1:'Privacy Policy',
    body:`    <p class="muted-date">Last updated December 30, 2026</p>
    <p>Calculapedia (&ldquo;we&rdquo;, &ldquo;us&rdquo;) operates calculapedia.com. This page explains what information is involved when you use our calculators and how it is handled.</p>
    <h2>Information we collect</h2>
    <p>Our calculators run entirely in your browser. We do not ask you to create an account, and the numbers you type into a calculator are not sent to us or stored on our servers.</p>
    <h2>Cookies and advertising</h2>
    <p>We use third-party advertising companies, including Google, to serve ads when you visit the site. These companies may use cookies and similar technologies to show ads based on your visits to this and other websites.</p>
    <ul>
      <li>Google&rsquo;s use of advertising cookies enables it and its partners to serve ads to you based on your visits to our site and/or other sites on the internet.</li>
      <li>You may opt out of personalized advertising by visiting <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a>.</li>
      <li>You can also opt out of some third-party vendors&rsquo; use of cookies for personalized advertising at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">aboutads.info/choices</a>.</li>
    </ul>
    <h2>Analytics</h2>
    <p>We may use privacy-respecting analytics to understand which calculators are popular and how the site performs. Any such data is aggregated and does not identify you personally.</p>
    <h2>Business inquiries and quote comparisons</h2>
    <p>Quote comparisons stay in the browser. An inquiry link opens a draft in your mail app with a topic in the subject. Calculapedia receives only the email you choose to send, including your reply address. We use it to handle your inquiry.</p>
    <h2>Affiliate links</h2>
    <p>Some &ldquo;Shop&rdquo; links on our calculators are affiliate links. If you buy through them, we may earn a small commission at no extra cost to you. This helps keep the calculators free.</p>
    <h2>Children&rsquo;s privacy</h2>
    <p>Our site is intended for a general audience and is not directed at children under 13.</p>
    <h2>Changes to this policy</h2>
    <p>We may update this policy from time to time. The &ldquo;last updated&rdquo; date above reflects the latest revision.</p>
    <h2>Contact</h2>
    <p>Questions about this policy? Email <a href="mailto:hello@calculapedia.com">hello@calculapedia.com</a>.</p>`
  },
  {
    slug:'contact',
    title:'Contact — Calculapedia',
    desc:'Get in touch with Calculapedia to report an error, suggest a calculator, or ask a question.',
    h1:'Contact Us',
    body:`    <p>We&rsquo;d love to hear from you &mdash; whether you&rsquo;ve spotted an error in a calculation, want a new calculator added, or have a partnership question.</p>
    <h2>Email</h2>
    <p>Reach us at <a href="mailto:hello@calculapedia.com">hello@calculapedia.com</a> and we&rsquo;ll get back to you as soon as we can.</p>
    <h2>Commercial inquiries</h2>
    <p>Explore <a href="/business">custom estimating tools and project sponsorships</a>.</p>
    <h2>Suggest a calculator</h2>
    <p>Is there a material or project calculator you wish existed? Tell us what you&rsquo;d find useful and we&rsquo;ll consider adding it to the site.</p>`
  },
  {
    slug:'methodology',
    title:'Calculator Methodology — How Calculapedia Estimates Materials',
    desc:'Learn how Calculapedia calculates material quantities, waste allowances, bag counts, coverage, and estimated project costs.',
    h1:'How Calculapedia Calculates Estimates',
    body:`    <p>Calculapedia turns common project measurements into practical purchasing estimates. Each calculator states its inputs, shows a worked example, and explains the assumptions behind the result so you can check the math before buying materials.</p>
    <h2>Volume and area</h2>
    <p>For rectangular areas, we multiply length by width. For materials installed by depth, we multiply that area by depth after converting inches to feet. Cubic feet are divided by 27 to convert to cubic yards. Square feet are divided by 9 to convert to square yards.</p>
    <h2>Waste and rounding</h2>
    <p>Most calculators round up to whole bags, boxes, sheets, rolls, panels, or pallets because materials are purchased in discrete packages. Waste allowances are estimates for cuts, breakage, trimming, and irregular edges. The appropriate allowance depends on the material and installation pattern.</p>
    <h2>Coverage and product variation</h2>
    <p>Bag yields, paint coverage, pallet sizes, stone weight, and package coverage vary by product. We use a common planning assumption where a standard value is needed, but the package label or supplier quote should take priority over any online estimate.</p>
    <h2>Prices</h2>
    <p>Cost fields are optional, user-entered budgeting tools. They are not live prices and do not include every possible tax, delivery fee, labor charge, permit, tool, or disposal cost.</p>
    <h2>Editorial review and corrections</h2>
    <p>We aim to keep formulas understandable and practical. If you find a calculation error, an outdated assumption, or a product-specific exception, please contact us with the calculator name and details so we can investigate and correct it.</p>`
  },
  {
    slug:'editorial-policy',
    title:'Editorial Policy — Calculapedia',
    desc:'How Calculapedia creates, reviews, updates, and corrects material calculator content.',
    h1:'Editorial Policy',
    body:`    <p>Calculapedia publishes free educational tools for planning home, landscaping, and building-material purchases. Our goal is to make the underlying calculation visible and understandable, not to replace an on-site estimate or professional advice.</p>
    <h2>How content is created</h2>
    <p>Calculator pages are built from documented formulas and include explanations, examples, frequently asked questions, and practical limitations. We avoid presenting estimates as guarantees and identify where product specifications can change the result.</p>
    <h2>Updates</h2>
    <p>We update calculators when formulas, package conventions, or common project practices change. Product coverage and local prices can change more often than a web page, so readers should verify those details with the product label or supplier.</p>
    <h2>Corrections</h2>
    <p>Readers can report errors or suggest improvements through our contact page. Reports are reviewed against the stated formula and assumptions, and material corrections are incorporated into the calculator generator so they apply consistently.</p>
    <h2>Commercial relationships</h2>
    <p>Some shopping links may be affiliate links. They do not change the calculator result or the price shown by a retailer. Any commission helps support the free tools and does not replace independent checking of quantities or product suitability.</p>`
  }
];

function staticPage(p){
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.desc}">
${socialMeta(p.title, p.desc, `${SITE}/${p.slug}`)}
<link rel="canonical" href="${SITE}/${p.slug}">
${FONT}${ADSENSE_HEAD}
<link rel="stylesheet" href="/style.css?v=${VERSION}">
</head>
<body>
${HEADER}

<main class="container">
  <article class="content prose">
    <h1>${p.h1}</h1>
${p.body}
  </article>
</main>

${FOOTER}
<script>document.getElementById('yr').textContent=new Date().getFullYear();</script>
</body>
</html>
`;
}

function page(c){
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.title}</title>
<meta name="description" content="${c.desc}">
${socialMeta(c.title, c.desc, `${SITE}/${c.slug}`)}
<link rel="canonical" href="${SITE}/${c.slug}">
${FONT}${ADSENSE_HEAD}
<link rel="stylesheet" href="/style.css?v=${VERSION}">
<script type="application/ld+json">
${pageSchema(c)}
</script>
</head>
<body>
${HEADER}

<main class="container">
  <div class="layout">
    <div class="col-stack">
      <section class="calc">
        <h1>${c.h1}</h1>
        <p class="sub">${c.sub}</p>

${renderInputs(c.inputs)}
        <div class="result">
          <div class="big" id="main">—</div>
          <div class="lines">
${renderLines(c.lines)}
          </div>
        </div>

        <a class="compare-link" href="/supplier-comparison">Compare pack prices and delivery costs</a>
        <div class="buy-tip"><strong>Before you buy</strong> ${escapeHtml(c.buyingTip)}</div>
        <p class="buy-disclosure" id="buy-disclosure"><strong>Paid link to Amazon</strong> ${AMAZON_DISCLOSURE}</p>
        <a class="buy" href="${shopUrl(c)}" target="_blank" rel="sponsored nofollow noopener" aria-describedby="buy-disclosure">Shop ${escapeHtml(c.buy)} on Amazon</a>
      </section>

    </div>

    <section class="content">
      <h2>How this calculator works</h2>
      <p>${c.content.intro}</p>
      <div class="example">${c.content.example}</div>
      <h3>${c.content.h3}</h3>
      <p>${c.content.p}</p>
      ${c.content.extra||''}
      ${c.slug==='tile-calculator' ? '<h3>Estimating marble tile by box</h3><p>For a 90 square foot room with 15% extra for cuts and matching, plan for 103.5 square feet. At 8 square feet per carton, order 13 cartons covering 104 square feet. Sort by color and veining before cutting. For a mirrored vein pattern, map left and right pieces separately. A percentage alone cannot guarantee matched pairs. This calculation covers modular tiles, not a slab cutting plan.</p>' : ''}

      <h2>Frequently asked questions</h2>
${renderFaqs(c.content.faqs)}
    </section>
  </div>
${qualityGuidance(c)}
${relatedCalculators(c)}

  <section class="embed-box">
    <h2>Add this calculator to your site &mdash; free</h2>
    <p>Paste this code onto any web page (blog, forum, business site). It always shows the latest version and links back here.</p>
    <p>Need your own pack sizes or branding? <a href="/business#custom">Explore custom calculators</a>.</p>
    <textarea class="embed-code" readonly rows="3" onclick="this.select()">${escapeHtml(embedSnippet(c))}</textarea>
    <div class="embed-actions"><button class="embed-copy" type="button">Copy code</button> <span class="embed-copied" hidden>Copied!</span></div>
  </section>
</main>

${FOOTER}

<script>
document.getElementById('yr').textContent=new Date().getFullYear();
(function(){
function num(id){var e=document.getElementById(id);if(!e)return 0;var v=parseFloat(e.value);return isFinite(v)&&v>0?v:0;}
function val(id){var e=document.getElementById(id);return e?e.value:'';}
function intval(id){var v=parseInt(val(id),10);return isFinite(v)&&v>0?v:0;}
function money(n){return '$'+Math.round(n).toLocaleString();}
function set(id,t){var e=document.getElementById(id);if(e)e.textContent=t;}
function calc(){${c.body}}
document.querySelectorAll('.calc input, .calc select').forEach(function(el){el.addEventListener('input',calc);});
calc();
})();
(function(){
var cp=document.querySelector('.embed-copy');
if(!cp)return;
cp.addEventListener('click',function(){
  var ta=document.querySelector('.embed-code');
  ta.focus(); ta.select();
  try{ navigator.clipboard.writeText(ta.value); }catch(e){ try{ document.execCommand('copy'); }catch(_){} }
  var m=document.querySelector('.embed-copied');
  if(m){ m.hidden=false; setTimeout(function(){ m.hidden=true; },2000); }
});
})();
</script>
</body>
</html>
`;
}

function homepage(){
  const tiles = C.map(c=>{
    const cat = catOf(c.slug);
    const aliases = {'tile-calculator':'marble tiles quantity natural stone', 'pointing-calculator':'repointing tuckpointing', 'deck-mud-calculator':'dry pack mortar bed square feet'};
    const search = (c.name+' '+c.tile+' '+cat+' '+(aliases[c.slug]||'')).toLowerCase().replace(/"/g,'');
    return `    <a class="tile" href="/${c.slug}" data-cat="${cat}" data-search="${search}">
      <div class="emoji">${c.emoji}</div>
      <div class="name">${c.name}</div>
      <div class="desc">${c.tile}</div>
      <div class="go">Calculate →</div>
    </a>`;
  }).join('\n');
  const chips = ['All', ...CATEGORIES].map((cat,i)=>
    `      <button class="chip${i===0?' active':''}" data-cat="${cat}">${cat}</button>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Calculapedia — Free Material &amp; Cost Calculators for DIY and Contractors</title>
<meta name="description" content="Browse free Calculapedia tools for home and building projects. Open a calculator to estimate materials, waste, and cost. No signup.">
${socialMeta('Calculapedia — Free Material & Cost Calculators for DIY and Contractors', 'Free, instant material calculators for home and building projects.', `${SITE}/`)}
<link rel="canonical" href="${SITE}/">
${FONT}${ADSENSE_HEAD}
<link rel="stylesheet" href="/style.css?v=${VERSION}">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"WebSite","name":"Calculapedia","url":"${SITE}/","description":"Free material and cost calculators for home projects."}
</script>
<script type="application/ld+json">
${JSON.stringify({"@context":"https://schema.org","@type":"ItemList","name":"Calculapedia calculators","itemListElement":C.map((c,i)=>({"@type":"ListItem","position":i+1,"url":SITE+"/"+c.slug,"name":c.name}))})}
</script>
</head>
<body>
${HEADER}

<main class="container">
  <section class="hero">
    <div class="eyebrow">Free · Instant · No signup</div>
    <h1>Building material calculators</h1>
    <p>Estimate quantities, waste and costs for ${C.length} home and garden projects. Choose a calculator or search by material.</p>
  </section>

  <div class="tools-bar">
    <input type="search" id="search" class="search" placeholder="Search calculators — concrete, paint, mulch…" autocomplete="off" aria-label="Search calculators">
    <div class="chips" id="chips">
${chips}
    </div>
  </div>

  <p class="compare-home"><a href="/supplier-comparison">Compare supplier quotes</a> · <a href="/business">Custom tools and sponsorships</a></p>
  <div class="grid" id="grid">
${tiles}
  </div>
  <p class="noresults" id="noresults" hidden>No calculators match &mdash; try another word.</p>


  <section class="content">
    <h2>Plan a project across calculators</h2>
    <p><strong>Compare material quotes.</strong> Enter pack sizes, minimums and delivery fees in the <a href="/supplier-comparison">printable supplier comparison</a> before choosing a supplier.</p>
    <p><strong>Repair existing masonry.</strong> Measure only the damaged joints for the <a href="/pointing-calculator">pointing calculator</a>. Use the <a href="/mortar-calculator">mortar calculator</a> for new construction.</p>
    <p><strong>Tile a floor.</strong> Use the <a href="/tile-calculator">tile calculator</a> to order whole boxes with spares. Use the actual floor area, excluding spare tile, for the <a href="/deck-mud-calculator">floor mud bed</a>, <a href="/thinset-calculator">thinset</a> and <a href="/grout-calculator">grout</a>.</p>
    <p><strong>Build a patio.</strong> Start with the <a href="/paver-calculator">paver layout</a>. Measure the base footprint separately if it extends beyond the patio. Estimate <a href="/gravel-calculator">gravel</a> and <a href="/sand-calculator">bedding sand</a> at their individual depths.</p>
    <p><strong>Finish a wall.</strong> Estimate <a href="/drywall-calculator">drywall sheets</a>, then plan <a href="/joint-compound-calculator">joint compound</a> and <a href="/paint-calculator">paint</a>. Cut waste increases the sheet order without increasing the wall area to paint.</p>
    <h2>Estimate materials the easy way</h2>
    <p>Every Calculapedia tool uses the same simple idea: tell it the size of your project, and it gives you a transparent estimate of how much material to buy. Results are rounded up with a sensible waste allowance, and each page explains the formula and shows a worked example so you can check the result.</p>
    <p>Use the <a href="/methodology">methodology guide</a> to learn how area, volume, coverage, package sizes, waste, and user-entered prices are handled. These are planning estimates, so confirm the final quantity with the product label or supplier.</p>
    <p>Pick a calculator above to get started. They work instantly as you type, on your phone or computer.</p>
  </section>
</main>

${FOOTER}
<script>
document.getElementById('yr').textContent=new Date().getFullYear();
(function(){
  var search=document.getElementById('search'),grid=document.getElementById('grid'),
      tiles=[].slice.call(grid.querySelectorAll('.tile')),
      chips=[].slice.call(document.querySelectorAll('.chip')),
      noresults=document.getElementById('noresults'),
      activeCat='All';
  function apply(){
    var q=search.value.trim().toLowerCase(),shown=0;
    tiles.forEach(function(t){
      var okCat=activeCat==='All'||t.getAttribute('data-cat')===activeCat;
      var terms=t.getAttribute('data-search');
      var okText=q.split(/\\s+/).every(function(word){return terms.indexOf(word)>-1;});
      var show=okCat&&okText;
      t.classList.toggle('hide',!show);
      if(show)shown++;
    });
    noresults.hidden=shown>0;
  }
  search.addEventListener('input',apply);
  chips.forEach(function(ch){
    ch.addEventListener('click',function(){
      chips.forEach(function(c){c.classList.remove('active');});
      ch.classList.add('active');
      activeCat=ch.getAttribute('data-cat');
      apply();
    });
  });
})();
</script>
</body>
</html>
`;
}

function sitemap(){
  const urls = ['', ...C.map(c=>c.slug), ...STATIC.map(s=>s.slug)];
  const body = urls.map(u=>`  <url><loc>${SITE}/${u}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

/* ---------- write ---------- */
fs.mkdirSync(OUT, { recursive: true });
let count = 0;
for (const c of C){ fs.writeFileSync(path.join(OUT, c.slug+'.html'), page(c)); count++; }
for (const s of STATIC){ fs.writeFileSync(path.join(OUT, s.slug+'.html'), staticPage(s)); }
fs.writeFileSync(path.join(OUT,'index.html'), homepage());
if (ADSENSE_PUB){ fs.writeFileSync(path.join(OUT,'ads.txt'), `google.com, ${ADSENSE_PUB.replace(/^ca-/,'')}, DIRECT, f08c47fec0942fa0\n`); }
fs.writeFileSync(path.join(OUT,'sitemap.xml'), sitemap());
fs.writeFileSync(path.join(OUT,'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
const EMBED_DIR = path.join(OUT,'embed');
fs.mkdirSync(EMBED_DIR,{recursive:true});
for (const c of C){ fs.writeFileSync(path.join(EMBED_DIR, c.slug+'.html'), embedPage(c)); }
fs.copyFileSync(path.join(__dirname,'style.css'), path.join(OUT,'style.css'));
fs.copyFileSync(path.join(__dirname,'favicon.svg'), path.join(OUT,'favicon.svg'));
console.log('Generated '+count+' calculator pages + index.html, sitemap.xml, robots.txt, style.css into /dist');
console.log('Calculators: '+C.map(c=>c.slug).join(', '));
