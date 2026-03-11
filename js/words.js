// WordCrush – Therapeutic Word List
// Curated for apraxia therapy: meaningful, everyday words
// Organized by length and therapeutic value

// ── Therapeutic Core Vocabulary ─────────────────────────────────────────
// Words the user actually says and needs: communication, feelings, objects

const THERAPY_WORDS_4 = [
  // Communication essentials
  'GOOD','HELP','MORE','STOP','OPEN','WAIT','COME','LOOK',
  'OKAY','DONE','COOL','SURE','NICE','WELL','LOVE','WANT',
  'NEED','MOVE','JOIN','TAKE','GIVE','TELL','SHOW','FIND',

  // Daily greetings & responses
  'HELLO','GREAT','SUPER','THANK','SORRY','HAPPY','BRAVE','SMART',

  // Actions – daily life
  'WALK','TALK','JUMP','PLAY','READ','SING','SWIM','DRAW',
  'HOLD','KEEP','MAKE','COOK','WASH','WIPE','CLAP','WAVE',
  'KICK','RIDE','PULL','PUSH','LIFT','DROP','SLIP','SKIP',
  'BEND','FOLD','PICK','PACK','WRAP','POUR','BLOW','TOSS',

  // Objects – daily life
  'BALL','BOOK','CAKE','DOOR','FOOD','GAME','HAND','HOME',
  'MILK','TREE','STAR','BIRD','FISH','DESK','LAMP','BOWL',
  'SOFA','BATH','SHOE','SOCK','COAT','BELT','RING','COIN',
  'CARD','FILM','SONG','TUNE','BELL','DRUM','PIPE','ROPE',

  // Feelings & descriptions
  'GLAD','SAFE','WARM','CALM','KIND','BOLD','FAST','SOFT',
  'TALL','HUGE','TINY','ABLE','FREE','FAIR','PURE','REAL',
  'BUSY','LAZY','LOUD','DEAR','COZY','SNUG','WILD','WISE',

  // People/family
  'MAMA','PAPA','BABY','GIRL','BOYS','KIDS','TWIN','CHEF',

  // Nature & environment
  'RAIN','WIND','FIRE','SNOW','LAKE','HILL','LEAF','SEED',
  'ROCK','SAND','MOON','STAR','GOLD','ROSE','FERN','PINE',

  // Numbers/time
  'HOUR','YEAR','WEEK','DAYS','NOON','DAWN','DUSK','TIME',
];

const THERAPY_WORDS_5 = [
  // First words for communication
  'GREAT','HAPPY','SMART','BRAVE','SWEET','FUNNY','LUCKY',
  'SUPER','HELLO','THANK','SORRY','MAGIC','DANCE','ENJOY',
  'SMILE','LAUGH','CHEER','SHARE','CLEAN','DREAM','TRUST',
  'LIGHT','MUSIC','PARTY','LEARN','TEACH','REACH','TOUCH',
  'HOUSE','CHAIR','TABLE','SPOON','BREAD','WATER','JUICE',
  'APPLE','GRAPE','PEACH','MANGO','LEMON','CANDY','SUGAR',
  'HEART','HANDS','VOICE','GRACE','PEACE','EARTH','OCEAN',
  'SUNNY','CLOUD','STORM','FROST','BLOOM','GRASS','TREES',
  'HONEY','SLEEP','AWAKE','ARISE','CLOWN','ANGEL','FAIRY',
  'TIGER','HORSE','SHEEP','MOUSE','EAGLE','ROBIN','TULIP',
  'START','STAND','SWING','SLIDE','CLIMB','SKATE','STACK',
  'BUILD','PAINT','WRITE','COUNT','MATCH','SENSE','THINK',
];

const THERAPY_WORDS_6 = [
  'BUTTON','FAMILY','FRIEND','GARDEN','KITTEN','RABBIT',
  'CASTLE','FLOWER','BRIDGE','ORANGE','BANANA','MUFFIN',
  'COOKIE','PUDDING','PLEASE','ALWAYS','WONDER','HAPPEN',
  'JOYFUL','GENTLE','PRETTY','TENDER','STRONG','BRIGHT',
  'SILVER','GOLDEN','ANIMAL','FOREST','ARRIVE','TICKLE',
];

// ── Short words kept for harder levels (3 letters) ───────────────────
// Only meaningful communication/therapy words
const THERAPY_WORDS_3 = [
  'HOW','WOW','YES','NOW','SAY','TRY','FUN','JOY','WIN',
  'HUG','HIT','SIT','RUN','EAT','SEE','HEY','BYE','OWN',
  'TOP','POP','HOP','MAP','CUP','POT','PAN','BOX','CAR',
  'BUS','SHY','SKY','DAY','MOM','DAD','BOY','DOG','CAT',
  'BIG','OLD','NEW','HOT','WET','DRY','RAW','RAD','MAD',
];

// ── Full valid word set (for word checking) ──────────────────────────
const ALL_VALID = new Set([
  ...THERAPY_WORDS_3,
  ...THERAPY_WORDS_4,
  ...THERAPY_WORDS_5,
  ...THERAPY_WORDS_6,

  // Extra common words (for when random tiles happen to form them)
  'ABLE','ALSO','AREA','BACK','BAND','BASE','BEEN','BEST','BOTH','CALL',
  'CAME','CASE','CENT','CITY','COST','DARK','DATA','DATE','EACH','EARN',
  'EAST','EDGE','ELSE','EVEN','EVER','FACE','FACT','FAIL','FALL','FARM',
  'FEEL','FELT','FILL','FLAT','FLEW','FLOW','FORM','FOUR','FROM','FULL',
  'GAIN','GAVE','GEAR','GONE','GREW','GROW','GULF','HARD','HARM','HAVE',
  'HEAD','HEAL','HEAT','HERO','HIGH','HILL','HOPE','HOST','HURT','IDEA',
  'INTO','IRON','JUST','LAST','LATE','LEAD','LEAN','LEAN','LEFT','LEND',
  'LESS','LIFE','LIKE','LIME','LINK','LIST','LIVE','LOAD','LOAN','LONG',
  'LOSE','LOST','LOUD','MAIN','MALE','MANY','MARK','MEAN','MEET','MILD',
  'MILE','MIND','MINE','MINT','MISS','NODE','NONE','NORM','NOSE','NOTE',
  'NOUN','ONLY','OVEN','OVER','PACE','PAID','PAIR','PALE','PALM','PART',
  'PASS','PAST','PATH','PEAK','PEAR','PEEL','PLAN','PLOT','POEM','POLE',
  'POLL','POOL','POOR','PORT','POSE','PULL','PURE','RACE','RACK','RAGE',
  'RAIL','RAMP','RANK','RANT','RATE','REAL','RELY','RENT','REST','RICH',
  'RIDE','RIFT','RIOT','RISE','RISK','ROAM','ROAR','ROBE','RODE','ROLE',
  'ROPE','RUIN','RULE','RUSH','RUST','SAIL','SAKE','SALE','SALT','SAME',
  'SAVE','SCAN','SEAL','SEEM','SELF','SELL','SEND','SITE','SIZE','SKIN',
  'SKIP','SLAM','SLAP','SLIM','SLIP','SLOT','SLOW','SLUG','SOAK','SOAR',
  'SOCK','SOIL','SOLD','SOLE','SOME','SORT','SOUL','SOUP','SOUR','SPAN',
  'SPIN','SPOT','SPUR','STIR','STUB','STUN','SUCK','SUIT','SUNG','SURF',
  'SWAP','SWAY','TACK','TAME','TANK','TAPE','TASK','TEAM','TEAR','TEND',
  'TENS','TENT','TERM','TEST','TEXT','THAN','THAT','THEN','THEY','THIN',
  'THIS','TIDE','TILL','TINY','TIRE','TOLD','TOLL','TOMB','TONE','TOOL',
  'TORN','TOSS','TOUR','TOWN','TUCK','TUFT','TWIN','UGLY','UNDO','UNIT',
  'UPON','USED','USER','VALE','VARY','VEIL','VEIN','VERB','VERY','VEST',
  'VIEW','VINE','VOID','VOTE','WADE','WAGE','WAKE','WAND','WARD','WEAR',
  'WEED','WENT','WERE','WEST','WHAT','WHEN','WHOM','WIDE','WIFE','WILL',
  'WINE','WING','WIRE','WISH','WOKE','WOLF','WOOD','WOOL','WORD','WORE',
  'WORK','WORN','WRAP','YARD','YARN','YAWN','YELL','YOUR','ZEAL','ZERO',
  'ZONE','ZOOM',

  // 5-letter utility
  'ABOUT','ABOVE','AFTER','AGAIN','AGREE','ALONE','ALONG','ALSO',
  'AMONG','ANGER','ANGLE','APPLY','ARROW','ASIDE','ASKED','BASIC',
  'BEACH','BEGAN','BEGIN','BEING','BELLY','BELOW','BENCH','BLACK',
  'BLADE','BLAME','BLAST','BLAZE','BLEED','BLEND','BLESS','BLIND',
  'BLOCK','BLOOD','BLOWN','BOARD','BONUS','BREAK','BRING','BROKE',
  'BROOK','BROOM','BROWN','BRUSH','BUILT','BUNCH','BURST','CARRY',
  'CATCH','CAUSE','CHAIR','CHALK','CHARM','CHECK','CHEEK','CHESS',
  'CHEST','CHICK','CHIEF','CHINA','CLAIM','CLASS','CLEAR','CLICK',
  'CLIMB','CLOCK','CLOSE','CLOUD','CLOWN','COACH','CORAL','COULD',
  'COUNT','COURT','COVER','CRACK','CRANE','CRASH','CRAWL','CREAM',
  'CRISP','CROSS','CROWD','CROWN','CRUEL','CRUSH','CURVE','CYCLE',
  'DEPTH','DIRTY','DOUBT','DOUGH','DRAIN','DRAMA','DRAWN','DRESS',
  'DRINK','DRIVE','EIGHT','ELECT','ENEMY','ENTER','EQUAL','EVERY',
  'EXACT','EXTRA','FABLE','FANCY','FIFTH','FIFTY','FINAL','FIRST',
  'FIXED','FLASH','FLOAT','FLOOR','FLOUR','FLUID','FLUSH','FLUTE',
  'FOCUS','FORCE','FORGE','FORTY','FORUM','FOUND','FRAME','FRESH',
  'FRONT','FRUIT','GIANT','GIVEN','GOING','GRACE','GRADE','GRAIN',
  'GRAND','GRANT','GRASP','GRASS','GRAVE','GREET','GRIEF','GRIND',
  'GROAN','GROUP','GROVE','GROWN','GUARD','GUIDE','GUISE','GUILT',
  'GUSTO','HATCH','HEAVY','HENCE','HUMAN','HURRY','IMAGE','ISSUE',
  'JUMPY','KNIFE','KNOCK','LAYER','LEAVE','LEVEL','LOCAL','LOOSE',
  'LOWER','LUNCH','MATCH','MAYOR','MEDIA','MERGE','MERRY','METAL',
  'MIGHT','MIXED','MODEL','MONEY','MONTH','MOUND','MOUNT','MOVED',
  'NIGHT','NORTH','NOTED','NOVEL','OFTEN','OFFER','ORBIT','ORDER',
  'OTHER','OUTER','OWNED','OWNER','PAINT','PANEL','PAPER','PATCH',
  'PIECE','PILOT','PIZZA','PLACE','PLAIN','PLANE','PLANT','PLATE',
  'PLUCK','POINT','POLAR','POWER','PRICE','PRIME','PRINT','PRIZE',
  'PROUD','PROVE','QUEEN','QUERY','QUEST','QUICK','QUIET','QUITE',
  'QUOTE','RADIO','RAISE','RANCH','RANGE','RAPID','READY','REALM',
  'REBEL','REFER','REIGN','RELAX','REPLY','RIDER','RIDGE','RIGHT',
  'RIGID','RISKY','RIVER','ROBOT','ROCKY','ROUND','ROYAL','RUGBY',
  'SAUCE','SCALE','SCENE','SCOUT','SERVE','SEVEN','SHADE','SHAKE',
  'SHARK','SHEEP','SHEER','SHELL','SHIFT','SHINE','SHIRT','SHOCK',
  'SHORE','SHORT','SHOUT','SIGHT','SINCE','SIXTY','SKILL','SLEEP',
  'SLICE','SLOPE','SMALL','SMOKE','SNACK','SNAKE','SOLAR','SOLID',
  'SOLVE','SPACE','SPARE','SPARK','SPEAK','SPEED','SPEND','SPINE',
  'SPORT','SPRAY','STAFF','STAGE','STAIN','STAIR','STAKE','STARK',
  'STATE','STEAM','STEEL','STEEP','STEER','STIFF','STILL','STOCK',
  'STONE','STOOL','STORE','STORM','STORY','STOUT','SWEEP','SWEPT',
  'SWORD','TABLE','TASTE','TEACH','THREE','THROW','TIGHT','TITLE',
  'TODAY','TOKEN','TOTAL','TOUGH','TOWER','TRACK','TRADE','TRAIN',
  'TRAIT','TREAT','TREND','TRIAL','TRIBE','THICK','TULIP','TWICE',
  'UNDER','UNTIL','UPPER','UPSET','USUAL','VALID','VALUE','VIDEO',
  'VISIT','VOICE','WAGES','WASTE','WATCH','WEAVE','WEDGE','WHEAT',
  'WHEEL','WHERE','WHILE','WHITE','WHOLE','WHOSE','WEIRD','WORLD',
  'WORSE','WORST','WORTH','WOULD','WRITE','WRONG','YOUTH','YUMMY',
  'ZEBRA'
]);

// ── Weighted letter pool: vowel-rich for apraxia ─────────────────────
const LETTER_WEIGHTS = {
  A:10, B:3, C:4, D:4, E:13, F:2, G:3, H:4, I:9,
  J:1,  K:2, L:5, M:4, N:7, O:9, P:4, Q:1, R:7,
  S:6,  T:7, U:5, V:2, W:3, X:1, Y:3, Z:1
};

const LETTER_POOL = (() => {
  const pool = [];
  for (const [l, w] of Object.entries(LETTER_WEIGHTS))
    for (let i=0;i<w;i++) pool.push(l);
  return pool;
})();

function getRandomLetter() {
  return LETTER_POOL[Math.floor(Math.random() * LETTER_POOL.length)];
}

function isValidWord(word) {
  return word && word.length >= 2 && ALL_VALID.has(word.toUpperCase());
}

// ── Find all valid words on board ────────────────────────────────────
function findAllWords(grid, rows, cols, minLen = 2) {
  const found = [];
  const seen  = new Set();

  // Horizontal
  for (let r=0;r<rows;r++) {
    for (let c=0;c<cols;c++) {
      for (let len=minLen; len<=cols-c; len++) {
        let word=''; const cells=[];
        for (let i=0;i<len;i++) {
          const t=grid[r][c+i];
          if (!t) break;
          word+=t.letter; cells.push({r,c:c+i});
        }
        if (cells.length===len && isValidWord(word)) {
          const key=word+'H'+r+','+c;
          if (!seen.has(key)) { seen.add(key); found.push({word,cells,direction:'H'}); }
        }
      }
    }
  }
  // Vertical
  for (let c=0;c<cols;c++) {
    for (let r=0;r<rows;r++) {
      for (let len=minLen; len<=rows-r; len++) {
        let word=''; const cells=[];
        for (let i=0;i<len;i++) {
          const t=grid[r+i] && grid[r+i][c];
          if (!t) break;
          word+=t.letter; cells.push({r:r+i,c});
        }
        if (cells.length===len && isValidWord(word)) {
          const key=word+'V'+r+','+c;
          if (!seen.has(key)) { seen.add(key); found.push({word,cells,direction:'V'}); }
        }
      }
    }
  }
  return found;
}

function getPathWord(grid, path) {
  if (path.length < 2) return null;
  const word = path.map(({r,c})=> grid[r]&&grid[r][c] ? grid[r][c].letter : '').join('');
  if (word.includes('')) return null;
  return isValidWord(word) ? word : null;
}

// ── Therapy word pools by min length (for seeding) ──────────────────
const SEED_POOL = {
  4: THERAPY_WORDS_4,
  5: THERAPY_WORDS_5,
  6: THERAPY_WORDS_6,
};

function getSeedWord(minLen = 4, maxLen = 6) {
  const pool = [];
  for (let l=minLen; l<=maxLen; l++) {
    if (SEED_POOL[l]) pool.push(...SEED_POOL[l]);
  }
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ── Export ───────────────────────────────────────────────────────────
window.WordCrushWords = {
  ALL_VALID, THERAPY_WORDS_3, THERAPY_WORDS_4, THERAPY_WORDS_5,
  LETTER_WEIGHTS, LETTER_POOL,
  getRandomLetter, isValidWord, findAllWords, getPathWord, getSeedWord,
};
