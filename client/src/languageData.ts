// Battle Book Language Lab — Phase 2 content (Dec 5, 2026).
//
// The lessons behind the Language Lab shelf: for each of the six
// languages (Spanish, Japanese, Korean, Arabic — Phase 2; German
// and French — the Dec 5, 2026 additions wave) and each of the
// three levels the Phase 1 picker stores (picker ids "starting" /
// "some" / "solid" → beginner / intermediate / advanced here), a
// flashcard deck (~30 cards), an 8-question quiz, and — via the
// member's own marks — a review deck.
//
// Accuracy rule used throughout: standard, textbook-correct forms
// only; where a form was uncertain, a simpler phrase that is
// certain took its place (the simplifications are listed in
// DATA-PLAN.md's Phase 2 entry). Japanese is polite (desu/masu)
// with Hepburn romanization; Korean is polite everyday speech
// with Revised Romanization; Arabic is Modern Standard Arabic
// with a simple readable transliteration, and gendered forms are
// noted on the card where they matter. Spanish, German, and
// French need no romanization (Latin script); German cards use
// formal (Sie) address and French cards formal (vous) address,
// matching the service-facing register of the other decks.
//
// Quiz questions are defined BY CARD ID (the question's card plus
// three distractor cards from the same deck), so a quiz can never
// drift from the deck's vocabulary and the correct answer is
// correct by construction; resolveQuiz() turns a spec into a
// shuffled, ready-to-render question.
//
// Progress is per profile, on-device, in localStorage — the
// study-pack pattern (Flashcards.tsx): one key per profile /
// language / level holding { known: [...ids], still: [...ids] },
// and one key per profile / language / level holding the last
// quiz result. "Know it" files a card under known and clears any
// still-learning mark; "Still learning" does the reverse, and the
// review deck is exactly the still set.

import { currentProfileId } from "./offlineCore";

export type LangLevelId = "beginner" | "intermediate" | "advanced";

/** The Phase 1 level picker's stored ids → lab levels. */
export const PICKER_TO_LEVEL: Record<string, LangLevelId> = {
  starting: "beginner",
  some: "intermediate",
  solid: "advanced",
};

export const LANG_LEVEL_LABEL: Record<LangLevelId, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export interface LangCard {
  id: string;
  /** The word or phrase in the target language (native script). */
  front: string;
  /** The English meaning. */
  back: string;
  /** Romanization — present on every Japanese/Korean/Arabic card. */
  roman?: string;
  /** An occasional short usage note. */
  note?: string;
}

export type LangQuizDir = "to-en" | "to-target";

export interface LangQuizSpec {
  /** Id of the deck card this question asks about. */
  card: string;
  /** to-en: prompt is the target phrase, options are English.
   * to-target: prompt is English, options are target phrases. */
  dir: LangQuizDir;
  /** Ids of three other cards in the same deck — the wrong options. */
  wrong: [string, string, string];
}

export interface LangLevelPack {
  cards: LangCard[];
  quiz: LangQuizSpec[];
}

export interface LanguageContent {
  /** The libraryData.ts item id (lang-spanish, …). */
  itemId: string;
  name: string;
  /** speechSynthesis language tag for the listen button. */
  speechLang: string;
  /** True when card fronts render right-to-left (Arabic). */
  rtl: boolean;
  /** True when every card carries a romanization line. */
  hasRoman: boolean;
  levels: Record<LangLevelId, LangLevelPack>;
}

const C = (id: string, front: string, back: string, roman?: string, note?: string): LangCard => ({
  id,
  front,
  back,
  ...(roman ? { roman } : {}),
  ...(note ? { note } : {}),
});

const Q = (card: string, dir: LangQuizDir, wrong: [string, string, string]): LangQuizSpec => ({
  card,
  dir,
  wrong,
});

// ── Spanish ──────────────────────────────────────────────────────

const SPANISH: LanguageContent = {
  itemId: "lang-spanish",
  name: "Spanish",
  speechLang: "es",
  rtl: false,
  hasRoman: false,
  levels: {
    beginner: {
      cards: [
        C("es-b01", "Hola", "Hello"),
        C("es-b02", "Buenos días", "Good morning"),
        C("es-b03", "Buenas tardes", "Good afternoon"),
        C("es-b04", "Buenas noches", "Good evening / Good night", undefined, "Used both as an evening greeting and to say good night."),
        C("es-b05", "Adiós", "Goodbye"),
        C("es-b06", "Hasta luego", "See you later"),
        C("es-b07", "Por favor", "Please"),
        C("es-b08", "Gracias", "Thank you"),
        C("es-b09", "De nada", "You're welcome"),
        C("es-b10", "Disculpe", "Excuse me", undefined, "To get someone's attention, or to pass by them."),
        C("es-b11", "Lo siento", "I'm sorry"),
        C("es-b12", "Sí", "Yes"),
        C("es-b13", "No", "No"),
        C("es-b14", "Me llamo…", "My name is…"),
        C("es-b15", "Soy estadounidense", "I am American"),
        C("es-b16", "Mucho gusto", "Nice to meet you"),
        C("es-b17", "¿Cómo está usted?", "How are you?", undefined, "Formal — the safe form with strangers and elders."),
        C("es-b18", "¿Habla inglés?", "Do you speak English?"),
        C("es-b19", "No entiendo", "I don't understand"),
        C("es-b20", "Agua", "Water"),
        C("es-b21", "Comida", "Food"),
        C("es-b22", "¡Ayuda!", "Help!"),
        C("es-b23", "Un médico", "A doctor"),
        C("es-b24", "¿Dónde está el baño?", "Where is the bathroom?"),
        C("es-b25", "Uno", "One (1)"),
        C("es-b26", "Dos", "Two (2)"),
        C("es-b27", "Tres", "Three (3)"),
        C("es-b28", "Cuatro", "Four (4)"),
        C("es-b29", "Cinco", "Five (5)"),
        C("es-b30", "Seis", "Six (6)"),
        C("es-b31", "Siete", "Seven (7)"),
        C("es-b32", "Ocho", "Eight (8)"),
        C("es-b33", "Nueve", "Nine (9)"),
        C("es-b34", "Diez", "Ten (10)"),
      ],
      quiz: [
        Q("es-b08", "to-en", ["es-b07", "es-b09", "es-b11"]),
        Q("es-b22", "to-en", ["es-b20", "es-b21", "es-b23"]),
        Q("es-b25", "to-target", ["es-b26", "es-b28", "es-b30"]),
        Q("es-b14", "to-en", ["es-b15", "es-b16", "es-b19"]),
        Q("es-b02", "to-target", ["es-b03", "es-b04", "es-b01"]),
        Q("es-b24", "to-en", ["es-b17", "es-b18", "es-b19"]),
        Q("es-b33", "to-en", ["es-b31", "es-b32", "es-b34"]),
        Q("es-b12", "to-target", ["es-b13", "es-b07", "es-b10"]),
      ],
    },
    intermediate: {
      cards: [
        C("es-i01", "Once", "Eleven (11)"),
        C("es-i02", "Doce", "Twelve (12)"),
        C("es-i03", "Quince", "Fifteen (15)"),
        C("es-i04", "Veinte", "Twenty (20)"),
        C("es-i05", "Treinta", "Thirty (30)"),
        C("es-i06", "Cincuenta", "Fifty (50)"),
        C("es-i07", "Cien", "One hundred (100)"),
        C("es-i08", "A la izquierda", "To the left"),
        C("es-i09", "A la derecha", "To the right"),
        C("es-i10", "Siga derecho", "Go straight ahead"),
        C("es-i11", "El norte", "The north"),
        C("es-i12", "¡Pare!", "Stop!"),
        C("es-i13", "Adelante", "Go ahead"),
        C("es-i14", "¿Qué hora es?", "What time is it?"),
        C("es-i15", "Hoy", "Today"),
        C("es-i16", "Mañana", "Tomorrow", undefined, "Also means “morning.”"),
        C("es-i17", "Ahora", "Now"),
        C("es-i18", "Ir", "To go"),
        C("es-i19", "Venir", "To come"),
        C("es-i20", "Esperar", "To wait"),
        C("es-i21", "Mirar", "To look"),
        C("es-i22", "Hablar", "To speak"),
        C("es-i23", "La base", "The base"),
        C("es-i24", "La puerta", "The gate", undefined, "A door or a gate — at an installation, the gate."),
        C("es-i25", "El vehículo", "The vehicle"),
        C("es-i26", "El uniforme", "The uniform"),
        C("es-i27", "¿Dónde?", "Where?"),
        C("es-i28", "¿Cuándo?", "When?"),
        C("es-i29", "¿Cuánto cuesta?", "How much does it cost?"),
        C("es-i30", "¿Por qué?", "Why?"),
      ],
      quiz: [
        Q("es-i08", "to-en", ["es-i09", "es-i10", "es-i11"]),
        Q("es-i04", "to-target", ["es-i05", "es-i06", "es-i07"]),
        Q("es-i12", "to-en", ["es-i13", "es-i10", "es-i08"]),
        Q("es-i23", "to-target", ["es-i24", "es-i25", "es-i26"]),
        Q("es-i29", "to-en", ["es-i27", "es-i28", "es-i30"]),
        Q("es-i16", "to-en", ["es-i15", "es-i17", "es-i14"]),
        Q("es-i20", "to-target", ["es-i18", "es-i19", "es-i22"]),
        Q("es-i07", "to-en", ["es-i04", "es-i05", "es-i06"]),
      ],
    },
    advanced: {
      cards: [
        C("es-a01", "Estamos aquí para ayudar.", "We are here to help."),
        C("es-a02", "¿Necesita agua?", "Do you need water?"),
        C("es-a03", "Por favor, quédese aquí.", "Please stay here."),
        C("es-a04", "Volveremos mañana.", "We will return tomorrow."),
        C("es-a05", "¿Hay alguien herido?", "Is anyone hurt?"),
        C("es-a06", "El médico viene.", "The doctor is coming."),
        C("es-a07", "No tenga miedo.", "Do not be afraid."),
        C("es-a08", "Todo va a estar bien.", "Everything will be all right."),
        C("es-a09", "¿Dónde le duele?", "Where does it hurt?"),
        C("es-a10", "Necesitamos su ayuda.", "We need your help."),
        C("es-a11", "Por favor, muéstreme.", "Please show me."),
        C("es-a12", "Hable despacio, por favor.", "Speak slowly, please."),
        C("es-a13", "¿Entiende?", "Do you understand?"),
        C("es-a14", "Vamos a traer comida.", "We are going to bring food."),
        C("es-a15", "El agua es segura para beber.", "The water is safe to drink."),
        C("es-a16", "Por favor, haga una fila.", "Please form a line."),
        C("es-a17", "Quédese con su familia.", "Stay with your family."),
        C("es-a18", "No se mueva.", "Do not move."),
        C("es-a19", "¿Cuántas personas hay?", "How many people are there?"),
        C("es-a20", "¿Hay niños aquí?", "Are there children here?"),
        C("es-a21", "Podemos ayudarle.", "We can help you."),
        C("es-a22", "Espere aquí, por favor.", "Wait here, please."),
        C("es-a23", "La ayuda está en camino.", "Help is on the way."),
        C("es-a24", "¿Necesita medicina?", "Do you need medicine?"),
        C("es-a25", "Dígale que estamos aquí.", "Tell him (or her) that we are here."),
        C("es-a26", "Por favor, traiga su identificación.", "Please bring your identification."),
        C("es-a27", "Vamos a quedarnos hasta mañana.", "We are going to stay until tomorrow."),
        C("es-a28", "¿Dónde está su casa?", "Where is your house?"),
        C("es-a29", "Mantenga la calma.", "Stay calm."),
        C("es-a30", "Gracias por su paciencia.", "Thank you for your patience."),
      ],
      quiz: [
        Q("es-a01", "to-en", ["es-a10", "es-a21", "es-a23"]),
        Q("es-a05", "to-en", ["es-a20", "es-a19", "es-a09"]),
        Q("es-a04", "to-target", ["es-a27", "es-a14", "es-a23"]),
        Q("es-a06", "to-en", ["es-a23", "es-a24", "es-a02"]),
        Q("es-a15", "to-target", ["es-a08", "es-a14", "es-a02"]),
        Q("es-a18", "to-en", ["es-a03", "es-a22", "es-a29"]),
        Q("es-a12", "to-target", ["es-a11", "es-a13", "es-a25"]),
        Q("es-a02", "to-en", ["es-a24", "es-a14", "es-a10"]),
      ],
    },
  },
};

// ── Japanese ─────────────────────────────────────────────────────

const JAPANESE: LanguageContent = {
  itemId: "lang-japanese",
  name: "Japanese",
  speechLang: "ja-JP",
  rtl: false,
  hasRoman: true,
  levels: {
    beginner: {
      cards: [
        C("ja-b01", "こんにちは", "Hello", "konnichiwa"),
        C("ja-b02", "おはようございます", "Good morning", "ohayō gozaimasu"),
        C("ja-b03", "こんばんは", "Good evening", "konbanwa"),
        C("ja-b04", "おやすみなさい", "Good night", "oyasuminasai"),
        C("ja-b05", "さようなら", "Goodbye", "sayōnara"),
        C("ja-b06", "じゃあ、また", "See you later", "jā, mata"),
        C("ja-b07", "ありがとうございます", "Thank you", "arigatō gozaimasu"),
        C("ja-b08", "どういたしまして", "You're welcome", "dō itashimashite"),
        C("ja-b09", "お願いします", "Please", "onegaishimasu", "The “please” used when asking for something."),
        C("ja-b10", "すみません", "Excuse me / I'm sorry", "sumimasen"),
        C("ja-b11", "はい", "Yes", "hai"),
        C("ja-b12", "いいえ", "No", "iie"),
        C("ja-b13", "私の名前は…です", "My name is…", "watashi no namae wa … desu"),
        C("ja-b14", "私はアメリカ人です", "I am American", "watashi wa Amerikajin desu"),
        C("ja-b15", "はじめまして", "Nice to meet you", "hajimemashite", "Said the first time you meet someone."),
        C("ja-b16", "お元気ですか", "How are you?", "o-genki desu ka"),
        C("ja-b17", "英語が話せますか", "Do you speak English?", "Eigo ga hanasemasu ka"),
        C("ja-b18", "分かりません", "I don't understand", "wakarimasen"),
        C("ja-b19", "水", "Water", "mizu"),
        C("ja-b20", "食べ物", "Food", "tabemono"),
        C("ja-b21", "助けてください", "Help, please", "tasukete kudasai"),
        C("ja-b22", "医者", "Doctor", "isha"),
        C("ja-b23", "トイレはどこですか", "Where is the bathroom?", "toire wa doko desu ka"),
        C("ja-b24", "一", "One (1)", "ichi"),
        C("ja-b25", "二", "Two (2)", "ni"),
        C("ja-b26", "三", "Three (3)", "san"),
        C("ja-b27", "四", "Four (4)", "yon", "Also read shi — yon is the everyday count."),
        C("ja-b28", "五", "Five (5)", "go"),
        C("ja-b29", "六", "Six (6)", "roku"),
        C("ja-b30", "七", "Seven (7)", "nana", "Also read shichi."),
        C("ja-b31", "八", "Eight (8)", "hachi"),
        C("ja-b32", "九", "Nine (9)", "kyū", "Also read ku."),
        C("ja-b33", "十", "Ten (10)", "jū"),
      ],
      quiz: [
        Q("ja-b07", "to-en", ["ja-b08", "ja-b09", "ja-b10"]),
        Q("ja-b21", "to-en", ["ja-b19", "ja-b20", "ja-b22"]),
        Q("ja-b26", "to-target", ["ja-b24", "ja-b25", "ja-b28"]),
        Q("ja-b13", "to-en", ["ja-b14", "ja-b15", "ja-b18"]),
        Q("ja-b02", "to-target", ["ja-b01", "ja-b03", "ja-b04"]),
        Q("ja-b23", "to-en", ["ja-b16", "ja-b17", "ja-b18"]),
        Q("ja-b32", "to-en", ["ja-b30", "ja-b31", "ja-b33"]),
        Q("ja-b11", "to-target", ["ja-b12", "ja-b09", "ja-b10"]),
      ],
    },
    intermediate: {
      cards: [
        C("ja-i01", "十一", "Eleven (11)", "jūichi"),
        C("ja-i02", "十二", "Twelve (12)", "jūni"),
        C("ja-i03", "十五", "Fifteen (15)", "jūgo"),
        C("ja-i04", "二十", "Twenty (20)", "nijū"),
        C("ja-i05", "三十", "Thirty (30)", "sanjū"),
        C("ja-i06", "五十", "Fifty (50)", "gojū"),
        C("ja-i07", "百", "One hundred (100)", "hyaku"),
        C("ja-i08", "左", "Left", "hidari"),
        C("ja-i09", "右", "Right", "migi"),
        C("ja-i10", "まっすぐ", "Straight ahead", "massugu"),
        C("ja-i11", "北", "North", "kita"),
        C("ja-i12", "止まってください", "Please stop", "tomatte kudasai"),
        C("ja-i13", "行ってください", "Please go", "itte kudasai"),
        C("ja-i14", "今何時ですか", "What time is it now?", "ima nanji desu ka"),
        C("ja-i15", "今日", "Today", "kyō"),
        C("ja-i16", "明日", "Tomorrow", "ashita"),
        C("ja-i17", "今", "Now", "ima"),
        C("ja-i18", "行く", "To go", "iku"),
        C("ja-i19", "来る", "To come", "kuru"),
        C("ja-i20", "待つ", "To wait", "matsu"),
        C("ja-i21", "見る", "To see", "miru"),
        C("ja-i22", "話す", "To speak", "hanasu"),
        C("ja-i23", "基地", "Base", "kichi"),
        C("ja-i24", "門", "Gate", "mon"),
        C("ja-i25", "車", "Vehicle / car", "kuruma"),
        C("ja-i26", "制服", "Uniform", "seifuku"),
        C("ja-i27", "どこ", "Where", "doko"),
        C("ja-i28", "いつ", "When", "itsu"),
        C("ja-i29", "いくらですか", "How much is it?", "ikura desu ka"),
        C("ja-i30", "なぜ", "Why", "naze"),
      ],
      quiz: [
        Q("ja-i08", "to-en", ["ja-i09", "ja-i10", "ja-i11"]),
        Q("ja-i04", "to-target", ["ja-i05", "ja-i06", "ja-i07"]),
        Q("ja-i12", "to-en", ["ja-i13", "ja-i10", "ja-i08"]),
        Q("ja-i23", "to-target", ["ja-i24", "ja-i25", "ja-i26"]),
        Q("ja-i29", "to-en", ["ja-i27", "ja-i28", "ja-i30"]),
        Q("ja-i16", "to-en", ["ja-i15", "ja-i17", "ja-i14"]),
        Q("ja-i20", "to-target", ["ja-i18", "ja-i19", "ja-i22"]),
        Q("ja-i07", "to-en", ["ja-i04", "ja-i05", "ja-i06"]),
      ],
    },
    advanced: {
      cards: [
        C("ja-a01", "私たちは助けるためにここにいます", "We are here to help", "watashitachi wa tasukeru tame ni koko ni imasu"),
        C("ja-a02", "水が必要ですか", "Do you need water?", "mizu ga hitsuyō desu ka"),
        C("ja-a03", "ここにいてください", "Please stay here", "koko ni ite kudasai"),
        C("ja-a04", "明日戻ってきます", "We will return tomorrow", "ashita modotte kimasu"),
        C("ja-a05", "けがをした人はいますか", "Is anyone hurt?", "kega o shita hito wa imasu ka"),
        C("ja-a06", "医者が来ます", "The doctor is coming", "isha ga kimasu"),
        C("ja-a07", "心配しないでください", "Please don't worry", "shinpai shinaide kudasai"),
        C("ja-a08", "大丈夫です", "It will be all right", "daijōbu desu", "Also how you say “I'm fine.”"),
        C("ja-a09", "どこが痛いですか", "Where does it hurt?", "doko ga itai desu ka"),
        C("ja-a10", "手伝ってください", "Please help us", "tetsudatte kudasai"),
        C("ja-a11", "見せてください", "Please show me", "misete kudasai"),
        C("ja-a12", "ゆっくり話してください", "Please speak slowly", "yukkuri hanashite kudasai"),
        C("ja-a13", "分かりますか", "Do you understand?", "wakarimasu ka"),
        C("ja-a14", "食べ物を持ってきます", "We will bring food", "tabemono o motte kimasu"),
        C("ja-a15", "この水は飲めます", "This water is safe to drink", "kono mizu wa nomemasu"),
        C("ja-a16", "一列に並んでください", "Please form a line", "ichiretsu ni narande kudasai"),
        C("ja-a17", "家族と一緒にいてください", "Please stay with your family", "kazoku to issho ni ite kudasai"),
        C("ja-a18", "動かないでください", "Please do not move", "ugokanaide kudasai"),
        C("ja-a19", "何人いますか", "How many people are there?", "nannin imasu ka"),
        C("ja-a20", "子供はいますか", "Are there children here?", "kodomo wa imasu ka"),
        C("ja-a21", "お手伝いできます", "We can help you", "o-tetsudai dekimasu"),
        C("ja-a22", "ここで待ってください", "Please wait here", "koko de matte kudasai"),
        C("ja-a23", "助けが来ています", "Help is on the way", "tasuke ga kite imasu"),
        C("ja-a24", "薬が必要ですか", "Do you need medicine?", "kusuri ga hitsuyō desu ka"),
        C("ja-a25", "私たちがここにいると伝えてください", "Please tell them we are here", "watashitachi ga koko ni iru to tsutaete kudasai"),
        C("ja-a26", "身分証を持ってきてください", "Please bring your ID", "mibunshō o motte kite kudasai"),
        C("ja-a27", "明日までここにいます", "We will stay until tomorrow", "ashita made koko ni imasu"),
        C("ja-a28", "あなたの家はどこですか", "Where is your house?", "anata no ie wa doko desu ka"),
        C("ja-a29", "落ち着いてください", "Please stay calm", "ochitsuite kudasai"),
        C("ja-a30", "ご協力ありがとうございます", "Thank you for your cooperation", "go-kyōryoku arigatō gozaimasu"),
      ],
      quiz: [
        Q("ja-a01", "to-en", ["ja-a10", "ja-a21", "ja-a23"]),
        Q("ja-a05", "to-en", ["ja-a20", "ja-a19", "ja-a09"]),
        Q("ja-a04", "to-target", ["ja-a27", "ja-a14", "ja-a23"]),
        Q("ja-a06", "to-en", ["ja-a23", "ja-a24", "ja-a02"]),
        Q("ja-a15", "to-target", ["ja-a08", "ja-a14", "ja-a02"]),
        Q("ja-a18", "to-en", ["ja-a03", "ja-a22", "ja-a29"]),
        Q("ja-a12", "to-target", ["ja-a11", "ja-a13", "ja-a25"]),
        Q("ja-a02", "to-en", ["ja-a24", "ja-a14", "ja-a10"]),
      ],
    },
  },
};

// ── Korean ───────────────────────────────────────────────────────

const KOREAN: LanguageContent = {
  itemId: "lang-korean",
  name: "Korean",
  speechLang: "ko-KR",
  rtl: false,
  hasRoman: true,
  levels: {
    beginner: {
      cards: [
        C("ko-b01", "안녕하세요", "Hello", "annyeonghaseyo"),
        C("ko-b02", "좋은 아침입니다", "Good morning", "joeun achimimnida"),
        C("ko-b03", "안녕히 가세요", "Goodbye (to someone leaving)", "annyeonghi gaseyo"),
        C("ko-b04", "안녕히 계세요", "Goodbye (when you are leaving)", "annyeonghi gyeseyo"),
        C("ko-b05", "주세요", "Please give me", "juseyo", "The working “please” of requests: 물 주세요 — “Water, please.”"),
        C("ko-b06", "감사합니다", "Thank you", "gamsahamnida", "Also common: 고맙습니다 (gomapseumnida)."),
        C("ko-b07", "천만에요", "You're welcome", "cheonmaneyo"),
        C("ko-b08", "실례합니다", "Excuse me", "sillyehamnida"),
        C("ko-b09", "죄송합니다", "I'm sorry", "joesonghamnida"),
        C("ko-b10", "네", "Yes", "ne"),
        C("ko-b11", "아니요", "No", "aniyo"),
        C("ko-b12", "제 이름은 …입니다", "My name is…", "je ireumeun …imnida"),
        C("ko-b13", "저는 미국 사람입니다", "I am American", "jeoneun Miguk saramimnida"),
        C("ko-b14", "만나서 반갑습니다", "Nice to meet you", "mannaseo bangapseumnida"),
        C("ko-b15", "잘 지내세요?", "How are you?", "jal jinaeseyo?"),
        C("ko-b16", "영어 할 수 있어요?", "Do you speak English?", "Yeongeo hal su isseoyo?"),
        C("ko-b17", "모르겠어요", "I don't understand", "moreugesseoyo"),
        C("ko-b18", "물", "Water", "mul"),
        C("ko-b19", "음식", "Food", "eumsik"),
        C("ko-b20", "도와주세요", "Help, please", "dowajuseyo"),
        C("ko-b21", "의사", "Doctor", "uisa"),
        C("ko-b22", "화장실이 어디예요?", "Where is the bathroom?", "hwajangsiri eodiyeyo?"),
        C("ko-b23", "하나", "One (1)", "hana", "Native Korean numbers, used for counting things. Sino-Korean numbers (일, 이, 삼…) are used for money, minutes, and dates."),
        C("ko-b24", "둘", "Two (2)", "dul"),
        C("ko-b25", "셋", "Three (3)", "set"),
        C("ko-b26", "넷", "Four (4)", "net"),
        C("ko-b27", "다섯", "Five (5)", "daseot"),
        C("ko-b28", "여섯", "Six (6)", "yeoseot"),
        C("ko-b29", "일곱", "Seven (7)", "ilgop"),
        C("ko-b30", "여덟", "Eight (8)", "yeodeol"),
        C("ko-b31", "아홉", "Nine (9)", "ahop"),
        C("ko-b32", "열", "Ten (10)", "yeol"),
        C("ko-b33", "안녕히 주무세요", "Good night", "annyeonghi jumuseyo"),
      ],
      quiz: [
        Q("ko-b06", "to-en", ["ko-b05", "ko-b07", "ko-b09"]),
        Q("ko-b20", "to-en", ["ko-b18", "ko-b19", "ko-b21"]),
        Q("ko-b25", "to-target", ["ko-b23", "ko-b24", "ko-b27"]),
        Q("ko-b12", "to-en", ["ko-b13", "ko-b14", "ko-b17"]),
        Q("ko-b02", "to-target", ["ko-b01", "ko-b03", "ko-b33"]),
        Q("ko-b22", "to-en", ["ko-b15", "ko-b16", "ko-b17"]),
        Q("ko-b31", "to-en", ["ko-b29", "ko-b30", "ko-b32"]),
        Q("ko-b10", "to-target", ["ko-b11", "ko-b05", "ko-b08"]),
      ],
    },
    intermediate: {
      cards: [
        C("ko-i01", "십일", "Eleven (11)", "sibil", "Sino-Korean numbers — the set used for money, minutes, and dates."),
        C("ko-i02", "십이", "Twelve (12)", "sibi"),
        C("ko-i03", "십오", "Fifteen (15)", "sibo"),
        C("ko-i04", "이십", "Twenty (20)", "isip"),
        C("ko-i05", "삼십", "Thirty (30)", "samsip"),
        C("ko-i06", "오십", "Fifty (50)", "osip"),
        C("ko-i07", "백", "One hundred (100)", "baek"),
        C("ko-i08", "왼쪽", "Left", "oenjjok"),
        C("ko-i09", "오른쪽", "Right", "oreunjjok"),
        C("ko-i10", "똑바로", "Straight ahead", "ttokbaro"),
        C("ko-i11", "북쪽", "North", "bukjjok"),
        C("ko-i12", "멈추세요", "Please stop", "meomchuseyo"),
        C("ko-i13", "가세요", "Please go", "gaseyo"),
        C("ko-i14", "지금 몇 시예요?", "What time is it now?", "jigeum myeot siyeyo?"),
        C("ko-i15", "오늘", "Today", "oneul"),
        C("ko-i16", "내일", "Tomorrow", "naeil"),
        C("ko-i17", "지금", "Now", "jigeum"),
        C("ko-i18", "가다", "To go", "gada"),
        C("ko-i19", "오다", "To come", "oda"),
        C("ko-i20", "기다리다", "To wait", "gidarida"),
        C("ko-i21", "보다", "To see", "boda"),
        C("ko-i22", "말하다", "To speak", "malhada"),
        C("ko-i23", "기지", "Base", "giji"),
        C("ko-i24", "정문", "Main gate", "jeongmun"),
        C("ko-i25", "차량", "Vehicle", "charyang"),
        C("ko-i26", "군복", "Uniform", "gunbok", "The military uniform."),
        C("ko-i27", "어디", "Where", "eodi"),
        C("ko-i28", "언제", "When", "eonje"),
        C("ko-i29", "얼마예요?", "How much is it?", "eolmayeyo?"),
        C("ko-i30", "왜", "Why", "wae"),
      ],
      quiz: [
        Q("ko-i08", "to-en", ["ko-i09", "ko-i10", "ko-i11"]),
        Q("ko-i04", "to-target", ["ko-i05", "ko-i06", "ko-i07"]),
        Q("ko-i12", "to-en", ["ko-i13", "ko-i10", "ko-i08"]),
        Q("ko-i23", "to-target", ["ko-i24", "ko-i25", "ko-i26"]),
        Q("ko-i29", "to-en", ["ko-i27", "ko-i28", "ko-i30"]),
        Q("ko-i16", "to-en", ["ko-i15", "ko-i17", "ko-i14"]),
        Q("ko-i20", "to-target", ["ko-i18", "ko-i19", "ko-i22"]),
        Q("ko-i07", "to-en", ["ko-i04", "ko-i05", "ko-i06"]),
      ],
    },
    advanced: {
      cards: [
        C("ko-a01", "저희는 도우러 왔어요", "We are here to help", "jeohuineun doureo wasseoyo"),
        C("ko-a02", "물이 필요하세요?", "Do you need water?", "muri piryohaseyo?"),
        C("ko-a03", "여기에 계세요", "Please stay here", "yeogie gyeseyo"),
        C("ko-a04", "내일 다시 올게요", "We will return tomorrow", "naeil dasi olgeyo"),
        C("ko-a05", "다친 사람이 있어요?", "Is anyone hurt?", "dachin sarami isseoyo?"),
        C("ko-a06", "의사가 오고 있어요", "The doctor is coming", "uisaga ogo isseoyo"),
        C("ko-a07", "걱정하지 마세요", "Please don't worry", "geokjeonghaji maseyo"),
        C("ko-a08", "괜찮을 거예요", "It will be all right", "gwaenchaneul geoyeyo"),
        C("ko-a09", "어디가 아파요?", "Where does it hurt?", "eodiga apayo?"),
        C("ko-a10", "저희를 도와주세요", "Please help us", "jeohuireul dowajuseyo"),
        C("ko-a11", "보여 주세요", "Please show me", "boyeo juseyo"),
        C("ko-a12", "천천히 말씀해 주세요", "Please speak slowly", "cheoncheoni malsseumhae juseyo"),
        C("ko-a13", "다시 말해 주세요", "Please say that again", "dasi malhae juseyo"),
        C("ko-a14", "음식을 가져올게요", "We will bring food", "eumsigeul gajeoolgeyo"),
        C("ko-a15", "이 물은 마셔도 돼요", "This water is safe to drink", "i mureun masyeodo dwaeyo"),
        C("ko-a16", "한 줄로 서 주세요", "Please form a line", "han jullo seo juseyo"),
        C("ko-a17", "가족과 함께 계세요", "Please stay with your family", "gajokgwa hamkke gyeseyo"),
        C("ko-a18", "움직이지 마세요", "Please do not move", "umjigiji maseyo"),
        C("ko-a19", "몇 명이에요?", "How many people are there?", "myeot myeongieyo?"),
        C("ko-a20", "아이들이 있어요?", "Are there children here?", "aideuri isseoyo?"),
        C("ko-a21", "도와드릴 수 있어요", "We can help you", "dowadeuril su isseoyo"),
        C("ko-a22", "여기서 기다려 주세요", "Please wait here", "yeogiseo gidaryeo juseyo"),
        C("ko-a23", "도움이 오고 있어요", "Help is on the way", "doumi ogo isseoyo"),
        C("ko-a24", "약이 필요하세요?", "Do you need medicine?", "yagi piryohaseyo?"),
        C("ko-a25", "저희가 여기 있다고 전해 주세요", "Please tell them we are here", "jeohuiga yeogi itdago jeonhae juseyo"),
        C("ko-a26", "신분증을 가져와 주세요", "Please bring your ID", "sinbunjeungeul gajeowa juseyo"),
        C("ko-a27", "내일까지 여기 있을게요", "We will stay until tomorrow", "naeilkkaji yeogi isseulgeyo"),
        C("ko-a28", "집이 어디예요?", "Where is your house?", "jibi eodiyeyo?"),
        C("ko-a29", "진정하세요", "Please stay calm", "jinjeonghaseyo"),
        C("ko-a30", "기다려 주셔서 감사합니다", "Thank you for your patience", "gidaryeo jusyeoseo gamsahamnida"),
      ],
      quiz: [
        Q("ko-a01", "to-en", ["ko-a10", "ko-a21", "ko-a23"]),
        Q("ko-a05", "to-en", ["ko-a20", "ko-a19", "ko-a09"]),
        Q("ko-a04", "to-target", ["ko-a27", "ko-a14", "ko-a23"]),
        Q("ko-a06", "to-en", ["ko-a23", "ko-a24", "ko-a02"]),
        Q("ko-a15", "to-target", ["ko-a08", "ko-a14", "ko-a02"]),
        Q("ko-a18", "to-en", ["ko-a03", "ko-a22", "ko-a29"]),
        Q("ko-a12", "to-target", ["ko-a11", "ko-a13", "ko-a25"]),
        Q("ko-a02", "to-en", ["ko-a24", "ko-a14", "ko-a10"]),
      ],
    },
  },
};

// ── Arabic ───────────────────────────────────────────────────────

const ARABIC: LanguageContent = {
  itemId: "lang-arabic",
  name: "Arabic",
  speechLang: "ar-SA",
  rtl: true,
  hasRoman: true,
  levels: {
    beginner: {
      cards: [
        C("ar-b01", "السلام عليكم", "Hello (peace be upon you)", "as-salamu alaykum", "The standard greeting; the reply is وعليكم السلام — wa alaykum as-salam."),
        C("ar-b02", "صباح الخير", "Good morning", "sabah al-khayr"),
        C("ar-b03", "مساء الخير", "Good evening", "masa al-khayr"),
        C("ar-b04", "مع السلامة", "Goodbye", "ma'a as-salama"),
        C("ar-b05", "إلى اللقاء", "See you later", "ila al-liqa"),
        C("ar-b06", "من فضلك", "Please", "min fadlik", "To a man. To a woman: من فضلكِ — min fadliki."),
        C("ar-b07", "شكرا", "Thank you", "shukran"),
        C("ar-b08", "شكرا جزيلا", "Thank you very much", "shukran jazilan"),
        C("ar-b09", "عفوا", "You're welcome", "afwan", "Also used for “excuse me.”"),
        C("ar-b10", "آسف", "I'm sorry", "asif", "A woman says آسفة — asifa."),
        C("ar-b11", "نعم", "Yes", "na'am"),
        C("ar-b12", "لا", "No", "la"),
        C("ar-b13", "اسمي …", "My name is…", "ismi …"),
        C("ar-b14", "أنا أمريكي", "I am American", "ana amriki", "A woman says أنا أمريكية — ana amrikiyya."),
        C("ar-b15", "تشرفنا", "Nice to meet you", "tasharrafna"),
        C("ar-b16", "كيف حالك؟", "How are you?", "kayfa haluk?", "To a woman: كيف حالكِ؟ — kayfa haluki?"),
        C("ar-b17", "هل تتكلم الإنجليزية؟", "Do you speak English?", "hal tatakallam al-ingliziyya?"),
        C("ar-b18", "لا أفهم", "I don't understand", "la afham"),
        C("ar-b19", "ماء", "Water", "ma'"),
        C("ar-b20", "طعام", "Food", "ta'am"),
        C("ar-b21", "ساعدني", "Help me", "sa'idni"),
        C("ar-b22", "طبيب", "Doctor", "tabib"),
        C("ar-b23", "أين الحمام؟", "Where is the bathroom?", "ayna al-hammam?"),
        C("ar-b24", "واحد", "One (1)", "wahid"),
        C("ar-b25", "اثنان", "Two (2)", "ithnan"),
        C("ar-b26", "ثلاثة", "Three (3)", "thalatha"),
        C("ar-b27", "أربعة", "Four (4)", "arba'a"),
        C("ar-b28", "خمسة", "Five (5)", "khamsa"),
        C("ar-b29", "ستة", "Six (6)", "sitta"),
        C("ar-b30", "سبعة", "Seven (7)", "sab'a"),
        C("ar-b31", "ثمانية", "Eight (8)", "thamaniya"),
        C("ar-b32", "تسعة", "Nine (9)", "tis'a"),
        C("ar-b33", "عشرة", "Ten (10)", "ashara"),
        C("ar-b34", "تصبح على خير", "Good night", "tusbih ala khayr", "To a man. To a woman: تصبحين على خير — tusbihin ala khayr."),
      ],
      quiz: [
        Q("ar-b07", "to-en", ["ar-b06", "ar-b09", "ar-b10"]),
        Q("ar-b21", "to-en", ["ar-b19", "ar-b20", "ar-b22"]),
        Q("ar-b26", "to-target", ["ar-b24", "ar-b25", "ar-b28"]),
        Q("ar-b13", "to-en", ["ar-b14", "ar-b15", "ar-b18"]),
        Q("ar-b02", "to-target", ["ar-b01", "ar-b03", "ar-b34"]),
        Q("ar-b23", "to-en", ["ar-b16", "ar-b17", "ar-b18"]),
        Q("ar-b32", "to-en", ["ar-b30", "ar-b31", "ar-b33"]),
        Q("ar-b11", "to-target", ["ar-b12", "ar-b06", "ar-b09"]),
      ],
    },
    intermediate: {
      cards: [
        C("ar-i01", "أحد عشر", "Eleven (11)", "ahada ashar"),
        C("ar-i02", "اثنا عشر", "Twelve (12)", "ithna ashar"),
        C("ar-i03", "خمسة عشر", "Fifteen (15)", "khamsata ashar"),
        C("ar-i04", "عشرون", "Twenty (20)", "ishrun"),
        C("ar-i05", "ثلاثون", "Thirty (30)", "thalathun"),
        C("ar-i06", "خمسون", "Fifty (50)", "khamsun"),
        C("ar-i07", "مئة", "One hundred (100)", "mi'a"),
        C("ar-i08", "يسار", "Left", "yasar"),
        C("ar-i09", "يمين", "Right", "yamin"),
        C("ar-i10", "إلى الأمام", "Straight ahead", "ila al-amam"),
        C("ar-i11", "شمال", "North", "shamal"),
        C("ar-i12", "قف", "Stop", "qif", "To a man. To a woman: قفي — qifi."),
        C("ar-i13", "اذهب", "Go", "idhhab"),
        C("ar-i14", "كم الساعة؟", "What time is it?", "kam as-sa'a?"),
        C("ar-i15", "اليوم", "Today", "al-yawm"),
        C("ar-i16", "غدا", "Tomorrow", "ghadan"),
        C("ar-i17", "الآن", "Now", "al-an"),
        C("ar-i18", "يذهب", "To go (he goes)", "yadhhab", "Arabic verbs are usually learned in the “he” form."),
        C("ar-i19", "يأتي", "To come (he comes)", "ya'ti"),
        C("ar-i20", "ينتظر", "To wait (he waits)", "yantazir"),
        C("ar-i21", "ينظر", "To look (he looks)", "yanzur"),
        C("ar-i22", "يتكلم", "To speak (he speaks)", "yatakallam"),
        C("ar-i23", "القاعدة العسكرية", "The military base", "al-qa'ida al-askariyya", "Always the full phrase, with “military.”"),
        C("ar-i24", "البوابة", "The gate", "al-bawwaba"),
        C("ar-i25", "السيارة", "The vehicle / car", "as-sayyara"),
        C("ar-i26", "الزي العسكري", "The military uniform", "az-ziyy al-askari"),
        C("ar-i27", "أين؟", "Where?", "ayna?"),
        C("ar-i28", "متى؟", "When?", "mata?"),
        C("ar-i29", "كم الثمن؟", "How much does it cost?", "kam ath-thaman?"),
        C("ar-i30", "لماذا؟", "Why?", "limadha?"),
      ],
      quiz: [
        Q("ar-i08", "to-en", ["ar-i09", "ar-i10", "ar-i11"]),
        Q("ar-i04", "to-target", ["ar-i05", "ar-i06", "ar-i07"]),
        Q("ar-i12", "to-en", ["ar-i13", "ar-i10", "ar-i08"]),
        Q("ar-i23", "to-target", ["ar-i24", "ar-i25", "ar-i26"]),
        Q("ar-i29", "to-en", ["ar-i27", "ar-i28", "ar-i30"]),
        Q("ar-i16", "to-en", ["ar-i15", "ar-i17", "ar-i14"]),
        Q("ar-i20", "to-target", ["ar-i18", "ar-i19", "ar-i22"]),
        Q("ar-i07", "to-en", ["ar-i04", "ar-i05", "ar-i06"]),
      ],
    },
    advanced: {
      cards: [
        C("ar-a01", "نحن هنا للمساعدة", "We are here to help", "nahnu huna lil-musa'ada"),
        C("ar-a02", "هل تحتاج إلى ماء؟", "Do you need water?", "hal tahtaj ila ma'?"),
        C("ar-a03", "من فضلك ابق هنا", "Please stay here", "min fadlik ibqa huna", "To a man."),
        C("ar-a04", "سنعود غدا", "We will return tomorrow", "sana'ud ghadan"),
        C("ar-a05", "هل يوجد أحد مصاب؟", "Is anyone hurt?", "hal yujad ahad musab?"),
        C("ar-a06", "الطبيب قادم", "The doctor is coming", "at-tabib qadim"),
        C("ar-a07", "لا تخف", "Do not be afraid", "la takhaf", "To a man. To a woman: لا تخافي — la takhafi."),
        C("ar-a08", "كل شيء سيكون على ما يرام", "Everything will be all right", "kullu shay' sayakun ala ma yuram"),
        C("ar-a09", "أين يؤلمك؟", "Where does it hurt?", "ayna yu'limuk?"),
        C("ar-a10", "نحتاج إلى مساعدتك", "We need your help", "nahtaj ila musa'adatik"),
        C("ar-a11", "من فضلك أرني", "Please show me", "min fadlik arini"),
        C("ar-a12", "تكلم ببطء من فضلك", "Speak slowly, please", "takallam bi-but' min fadlik"),
        C("ar-a13", "هل تفهم؟", "Do you understand?", "hal tafham?"),
        C("ar-a14", "سنحضر الطعام", "We will bring food", "sanuhdir at-ta'am"),
        C("ar-a15", "هذا الماء صالح للشرب", "This water is safe to drink", "hadha al-ma' salih lish-shurb"),
        C("ar-a16", "من فضلكم قفوا في صف", "Please form a line", "min fadlikum qifu fi saff", "Addressed to a group."),
        C("ar-a17", "ابق مع عائلتك", "Stay with your family", "ibqa ma'a a'ilatik", "To a man."),
        C("ar-a18", "لا تتحرك", "Do not move", "la tataharrak"),
        C("ar-a19", "كم عدد الأشخاص هنا؟", "How many people are here?", "kam adad al-ashkhas huna?"),
        C("ar-a20", "هل يوجد أطفال هنا؟", "Are there children here?", "hal yujad atfal huna?"),
        C("ar-a21", "يمكننا مساعدتك", "We can help you", "yumkinuna musa'adatik"),
        C("ar-a22", "انتظر هنا من فضلك", "Wait here, please", "intazir huna min fadlik"),
        C("ar-a23", "المساعدة في الطريق", "Help is on the way", "al-musa'ada fi at-tariq"),
        C("ar-a24", "هل تحتاج إلى دواء؟", "Do you need medicine?", "hal tahtaj ila dawa'?"),
        C("ar-a25", "أخبرهم أننا هنا", "Tell them that we are here", "akhbirhum annana huna"),
        C("ar-a26", "من فضلك أحضر بطاقة هويتك", "Please bring your ID", "min fadlik ahdir bitaqat hawiyyatik"),
        C("ar-a27", "سنبقى حتى الغد", "We will stay until tomorrow", "sanabqa hatta al-ghad"),
        C("ar-a28", "أين منزلك؟", "Where is your house?", "ayna manziluk?"),
        C("ar-a29", "حافظ على الهدوء", "Stay calm", "hafiz ala al-hudu'"),
        C("ar-a30", "شكرا لصبرك", "Thank you for your patience", "shukran li-sabrik"),
      ],
      quiz: [
        Q("ar-a01", "to-en", ["ar-a10", "ar-a21", "ar-a23"]),
        Q("ar-a05", "to-en", ["ar-a20", "ar-a19", "ar-a09"]),
        Q("ar-a04", "to-target", ["ar-a27", "ar-a14", "ar-a23"]),
        Q("ar-a06", "to-en", ["ar-a23", "ar-a24", "ar-a02"]),
        Q("ar-a15", "to-target", ["ar-a08", "ar-a14", "ar-a02"]),
        Q("ar-a18", "to-en", ["ar-a03", "ar-a22", "ar-a29"]),
        Q("ar-a12", "to-target", ["ar-a11", "ar-a13", "ar-a25"]),
        Q("ar-a02", "to-en", ["ar-a24", "ar-a14", "ar-a10"]),
      ],
    },
  },
};

// ── German ───────────────────────────────────────────────────────

const GERMAN: LanguageContent = {
  itemId: "lang-german",
  name: "German",
  speechLang: "de-DE",
  rtl: false,
  hasRoman: false,
  levels: {
    beginner: {
      cards: [
        C("de-b01", "Hallo", "Hello"),
        C("de-b02", "Guten Morgen", "Good morning"),
        C("de-b03", "Guten Tag", "Good day (daytime greeting)"),
        C("de-b04", "Guten Abend", "Good evening"),
        C("de-b05", "Auf Wiedersehen", "Goodbye"),
        C("de-b06", "Bitte", "Please", undefined, "Also “you're welcome” in reply to thanks."),
        C("de-b07", "Danke", "Thank you"),
        C("de-b08", "Vielen Dank", "Thank you very much"),
        C("de-b09", "Ja", "Yes"),
        C("de-b10", "Nein", "No"),
        C("de-b11", "Entschuldigung", "Excuse me / sorry"),
        C("de-b12", "Sprechen Sie Englisch?", "Do you speak English?"),
        C("de-b13", "Ich verstehe nicht.", "I don't understand."),
        C("de-b14", "Wasser", "Water"),
        C("de-b15", "Essen", "Food"),
        C("de-b16", "Hilfe", "Help"),
        C("de-b17", "Arzt", "Doctor"),
        C("de-b18", "Krankenhaus", "Hospital"),
        C("de-b19", "Eins", "One (1)"),
        C("de-b20", "Zwei", "Two (2)"),
        C("de-b21", "Drei", "Three (3)"),
        C("de-b22", "Vier", "Four (4)"),
        C("de-b23", "Fünf", "Five (5)"),
        C("de-b24", "Sechs", "Six (6)"),
        C("de-b25", "Sieben", "Seven (7)"),
        C("de-b26", "Acht", "Eight (8)"),
        C("de-b27", "Neun", "Nine (9)"),
        C("de-b28", "Zehn", "Ten (10)"),
        C("de-b29", "Wie geht es Ihnen?", "How are you? (formal)"),
        C("de-b30", "Mir geht es gut.", "I am well."),
      ],
      quiz: [
        Q("de-b02", "to-en", ["de-b03", "de-b04", "de-b05"]),
        Q("de-b07", "to-en", ["de-b06", "de-b08", "de-b11"]),
        Q("de-b13", "to-target", ["de-b12", "de-b29", "de-b30"]),
        Q("de-b19", "to-en", ["de-b20", "de-b21", "de-b28"]),
        Q("de-b25", "to-target", ["de-b24", "de-b26", "de-b27"]),
        Q("de-b14", "to-en", ["de-b15", "de-b16", "de-b17"]),
        Q("de-b18", "to-target", ["de-b17", "de-b19", "de-b15"]),
        Q("de-b09", "to-en", ["de-b10", "de-b11", "de-b06"]),
      ],
    },
    intermediate: {
      cards: [
        C("de-i01", "Elf", "Eleven (11)"),
        C("de-i02", "Zwölf", "Twelve (12)"),
        C("de-i03", "Fünfzehn", "Fifteen (15)"),
        C("de-i04", "Zwanzig", "Twenty (20)"),
        C("de-i05", "Dreißig", "Thirty (30)"),
        C("de-i06", "Fünfzig", "Fifty (50)"),
        C("de-i07", "Hundert", "One hundred (100)"),
        C("de-i08", "Links", "Left"),
        C("de-i09", "Rechts", "Right"),
        C("de-i10", "Geradeaus", "Straight ahead"),
        C("de-i11", "Norden", "North"),
        C("de-i12", "Süden", "South"),
        C("de-i13", "Osten", "East"),
        C("de-i14", "Westen", "West"),
        C("de-i15", "Karte", "Map"),
        C("de-i16", "Straße", "Street / road"),
        C("de-i17", "Brücke", "Bridge"),
        C("de-i18", "Dorf", "Village"),
        C("de-i19", "Stadt", "City / town"),
        C("de-i20", "Fahrzeug", "Vehicle"),
        C("de-i21", "Soldat", "Soldier"),
        C("de-i22", "Einheit", "Unit"),
        C("de-i23", "Funkgerät", "Radio"),
        C("de-i24", "Gehen", "To go / to walk"),
        C("de-i25", "Fahren", "To drive / to ride"),
        C("de-i26", "Warten", "To wait"),
        C("de-i27", "Zeigen", "To show / to point"),
        C("de-i28", "Bringen", "To bring"),
        C("de-i29", "Heute", "Today"),
        C("de-i30", "Morgen", "Tomorrow", undefined, "Also “morning”; context decides."),
      ],
      quiz: [
        Q("de-i03", "to-en", ["de-i01", "de-i02", "de-i04"]),
        Q("de-i08", "to-en", ["de-i09", "de-i10", "de-i11"]),
        Q("de-i11", "to-target", ["de-i12", "de-i13", "de-i14"]),
        Q("de-i17", "to-en", ["de-i16", "de-i18", "de-i19"]),
        Q("de-i21", "to-target", ["de-i22", "de-i20", "de-i23"]),
        Q("de-i25", "to-en", ["de-i24", "de-i26", "de-i27"]),
        Q("de-i28", "to-target", ["de-i24", "de-i26", "de-i27"]),
        Q("de-i07", "to-en", ["de-i04", "de-i05", "de-i06"]),
      ],
    },
    advanced: {
      cards: [
        C("de-a01", "Wir sind hier, um zu helfen.", "We are here to help."),
        C("de-a02", "Brauchen Sie Wasser?", "Do you need water?"),
        C("de-a03", "Bitte bleiben Sie hier.", "Please stay here."),
        C("de-a04", "Wir kommen morgen zurück.", "We will return tomorrow."),
        C("de-a05", "Ist jemand verletzt?", "Is anyone hurt?"),
        C("de-a06", "Der Arzt kommt.", "The doctor is coming."),
        C("de-a07", "Haben Sie keine Angst.", "Do not be afraid."),
        C("de-a08", "Alles wird gut.", "Everything will be all right."),
        C("de-a09", "Wo tut es weh?", "Where does it hurt?"),
        C("de-a10", "Wir brauchen Ihre Hilfe.", "We need your help."),
        C("de-a11", "Zeigen Sie es mir bitte.", "Please show me."),
        C("de-a12", "Sprechen Sie bitte langsam.", "Speak slowly, please."),
        C("de-a13", "Verstehen Sie?", "Do you understand?"),
        C("de-a14", "Wir werden Essen bringen.", "We are going to bring food."),
        C("de-a15", "Das Wasser ist trinkbar.", "The water is safe to drink."),
        C("de-a16", "Bitte stellen Sie sich in einer Reihe auf.", "Please form a line."),
        C("de-a17", "Bleiben Sie bei Ihrer Familie.", "Stay with your family."),
        C("de-a18", "Bewegen Sie sich nicht.", "Do not move."),
        C("de-a19", "Wie viele Menschen sind hier?", "How many people are there?"),
        C("de-a20", "Sind Kinder hier?", "Are there children here?"),
        C("de-a21", "Wir können Ihnen helfen.", "We can help you."),
        C("de-a22", "Warten Sie bitte hier.", "Wait here, please."),
        C("de-a23", "Hilfe ist unterwegs.", "Help is on the way."),
        C("de-a24", "Brauchen Sie Medizin?", "Do you need medicine?"),
        C("de-a25", "Sagen Sie ihm, dass wir hier sind.", "Tell him that we are here.", undefined, "ihm = him; for “her” say ihr instead."),
        C("de-a26", "Bringen Sie bitte Ihren Ausweis mit.", "Please bring your identification."),
        C("de-a27", "Wir bleiben bis morgen.", "We are going to stay until tomorrow."),
        C("de-a28", "Wo ist Ihr Haus?", "Where is your house?"),
        C("de-a29", "Bleiben Sie ruhig.", "Stay calm."),
        C("de-a30", "Danke für Ihre Geduld.", "Thank you for your patience."),
      ],
      quiz: [
        Q("de-a01", "to-en", ["de-a10", "de-a21", "de-a23"]),
        Q("de-a05", "to-en", ["de-a20", "de-a19", "de-a09"]),
        Q("de-a04", "to-target", ["de-a27", "de-a14", "de-a23"]),
        Q("de-a06", "to-en", ["de-a23", "de-a24", "de-a02"]),
        Q("de-a15", "to-target", ["de-a14", "de-a23", "de-a01"]),
        Q("de-a09", "to-en", ["de-a05", "de-a19", "de-a24"]),
        Q("de-a29", "to-target", ["de-a07", "de-a03", "de-a17"]),
        Q("de-a13", "to-en", ["de-a12", "de-a11", "de-a25"]),
      ],
    },
  },
};

// ── French ───────────────────────────────────────────────────────

const FRENCH: LanguageContent = {
  itemId: "lang-french",
  name: "French",
  speechLang: "fr-FR",
  rtl: false,
  hasRoman: false,
  levels: {
    beginner: {
      cards: [
        C("fr-b01", "Bonjour", "Hello / good day"),
        C("fr-b02", "Bonsoir", "Good evening"),
        C("fr-b03", "Salut", "Hi", undefined, "Informal — for friends and peers."),
        C("fr-b04", "Au revoir", "Goodbye"),
        C("fr-b05", "Merci", "Thank you"),
        C("fr-b06", "Merci beaucoup", "Thank you very much"),
        C("fr-b07", "S'il vous plaît", "Please"),
        C("fr-b08", "Oui", "Yes"),
        C("fr-b09", "Non", "No"),
        C("fr-b10", "Excusez-moi", "Excuse me"),
        C("fr-b11", "Pardon", "Sorry / pardon"),
        C("fr-b12", "Parlez-vous anglais ?", "Do you speak English?"),
        C("fr-b13", "Je ne comprends pas.", "I don't understand."),
        C("fr-b14", "Eau", "Water"),
        C("fr-b15", "Nourriture", "Food"),
        C("fr-b16", "Aide", "Help"),
        C("fr-b17", "Médecin", "Doctor"),
        C("fr-b18", "Hôpital", "Hospital"),
        C("fr-b19", "Un", "One (1)"),
        C("fr-b20", "Deux", "Two (2)"),
        C("fr-b21", "Trois", "Three (3)"),
        C("fr-b22", "Quatre", "Four (4)"),
        C("fr-b23", "Cinq", "Five (5)"),
        C("fr-b24", "Six", "Six (6)"),
        C("fr-b25", "Sept", "Seven (7)"),
        C("fr-b26", "Huit", "Eight (8)"),
        C("fr-b27", "Neuf", "Nine (9)"),
        C("fr-b28", "Dix", "Ten (10)"),
        C("fr-b29", "Comment allez-vous ?", "How are you? (formal)"),
        C("fr-b30", "Je vais bien.", "I am well."),
      ],
      quiz: [
        Q("fr-b01", "to-en", ["fr-b02", "fr-b03", "fr-b04"]),
        Q("fr-b05", "to-en", ["fr-b06", "fr-b07", "fr-b10"]),
        Q("fr-b13", "to-target", ["fr-b12", "fr-b29", "fr-b30"]),
        Q("fr-b20", "to-en", ["fr-b19", "fr-b21", "fr-b28"]),
        Q("fr-b25", "to-target", ["fr-b24", "fr-b26", "fr-b27"]),
        Q("fr-b14", "to-en", ["fr-b15", "fr-b16", "fr-b17"]),
        Q("fr-b18", "to-target", ["fr-b17", "fr-b19", "fr-b15"]),
        Q("fr-b08", "to-en", ["fr-b09", "fr-b11", "fr-b07"]),
      ],
    },
    intermediate: {
      cards: [
        C("fr-i01", "Onze", "Eleven (11)"),
        C("fr-i02", "Douze", "Twelve (12)"),
        C("fr-i03", "Quinze", "Fifteen (15)"),
        C("fr-i04", "Vingt", "Twenty (20)"),
        C("fr-i05", "Trente", "Thirty (30)"),
        C("fr-i06", "Cinquante", "Fifty (50)"),
        C("fr-i07", "Cent", "One hundred (100)"),
        C("fr-i08", "À gauche", "To the left"),
        C("fr-i09", "À droite", "To the right"),
        C("fr-i10", "Tout droit", "Straight ahead"),
        C("fr-i11", "Nord", "North"),
        C("fr-i12", "Sud", "South"),
        C("fr-i13", "Est", "East"),
        C("fr-i14", "Ouest", "West"),
        C("fr-i15", "Carte", "Map"),
        C("fr-i16", "Rue", "Street"),
        C("fr-i17", "Pont", "Bridge"),
        C("fr-i18", "Village", "Village"),
        C("fr-i19", "Ville", "City / town"),
        C("fr-i20", "Véhicule", "Vehicle"),
        C("fr-i21", "Soldat", "Soldier"),
        C("fr-i22", "Unité", "Unit"),
        C("fr-i23", "Radio", "Radio"),
        C("fr-i24", "Aller", "To go"),
        C("fr-i25", "Conduire", "To drive"),
        C("fr-i26", "Attendre", "To wait"),
        C("fr-i27", "Montrer", "To show"),
        C("fr-i28", "Apporter", "To bring"),
        C("fr-i29", "Aujourd'hui", "Today"),
        C("fr-i30", "Demain", "Tomorrow"),
      ],
      quiz: [
        Q("fr-i03", "to-en", ["fr-i01", "fr-i02", "fr-i04"]),
        Q("fr-i08", "to-en", ["fr-i09", "fr-i10", "fr-i11"]),
        Q("fr-i11", "to-target", ["fr-i12", "fr-i13", "fr-i14"]),
        Q("fr-i17", "to-en", ["fr-i16", "fr-i18", "fr-i19"]),
        Q("fr-i21", "to-target", ["fr-i22", "fr-i20", "fr-i23"]),
        Q("fr-i25", "to-en", ["fr-i24", "fr-i26", "fr-i27"]),
        Q("fr-i28", "to-target", ["fr-i24", "fr-i26", "fr-i27"]),
        Q("fr-i07", "to-en", ["fr-i04", "fr-i05", "fr-i06"]),
      ],
    },
    advanced: {
      cards: [
        C("fr-a01", "Nous sommes ici pour aider.", "We are here to help."),
        C("fr-a02", "Avez-vous besoin d'eau ?", "Do you need water?"),
        C("fr-a03", "Restez ici, s'il vous plaît.", "Please stay here."),
        C("fr-a04", "Nous reviendrons demain.", "We will return tomorrow."),
        C("fr-a05", "Y a-t-il des blessés ?", "Is anyone hurt?"),
        C("fr-a06", "Le médecin arrive.", "The doctor is coming."),
        C("fr-a07", "N'ayez pas peur.", "Do not be afraid."),
        C("fr-a08", "Tout ira bien.", "Everything will be all right."),
        C("fr-a09", "Où avez-vous mal ?", "Where does it hurt?"),
        C("fr-a10", "Nous avons besoin de votre aide.", "We need your help."),
        C("fr-a11", "Montrez-moi, s'il vous plaît.", "Please show me."),
        C("fr-a12", "Parlez lentement, s'il vous plaît.", "Speak slowly, please."),
        C("fr-a13", "Comprenez-vous ?", "Do you understand?"),
        C("fr-a14", "Nous allons apporter de la nourriture.", "We are going to bring food."),
        C("fr-a15", "L'eau est potable.", "The water is safe to drink."),
        C("fr-a16", "Faites la queue, s'il vous plaît.", "Please form a line."),
        C("fr-a17", "Restez avec votre famille.", "Stay with your family."),
        C("fr-a18", "Ne bougez pas.", "Do not move."),
        C("fr-a19", "Combien de personnes y a-t-il ?", "How many people are there?"),
        C("fr-a20", "Y a-t-il des enfants ici ?", "Are there children here?"),
        C("fr-a21", "Nous pouvons vous aider.", "We can help you."),
        C("fr-a22", "Attendez ici, s'il vous plaît.", "Wait here, please."),
        C("fr-a23", "Les secours sont en route.", "Help is on the way."),
        C("fr-a24", "Avez-vous besoin de médicaments ?", "Do you need medicine?"),
        C("fr-a25", "Dites-lui que nous sommes là.", "Tell him (or her) that we are here."),
        C("fr-a26", "Apportez votre pièce d'identité, s'il vous plaît.", "Please bring your identification."),
        C("fr-a27", "Nous resterons jusqu'à demain.", "We are going to stay until tomorrow."),
        C("fr-a28", "Où est votre maison ?", "Where is your house?"),
        C("fr-a29", "Restez calme.", "Stay calm."),
        C("fr-a30", "Merci de votre patience.", "Thank you for your patience."),
      ],
      quiz: [
        Q("fr-a01", "to-en", ["fr-a10", "fr-a21", "fr-a23"]),
        Q("fr-a05", "to-en", ["fr-a20", "fr-a19", "fr-a09"]),
        Q("fr-a04", "to-target", ["fr-a27", "fr-a14", "fr-a23"]),
        Q("fr-a06", "to-en", ["fr-a23", "fr-a24", "fr-a02"]),
        Q("fr-a15", "to-target", ["fr-a14", "fr-a23", "fr-a01"]),
        Q("fr-a09", "to-en", ["fr-a05", "fr-a19", "fr-a24"]),
        Q("fr-a29", "to-target", ["fr-a07", "fr-a03", "fr-a17"]),
        Q("fr-a13", "to-en", ["fr-a12", "fr-a11", "fr-a25"]),
      ],
    },
  },
};

// ── Registry, storage, and quiz resolution ───────────────────────

export const LANGUAGE_CONTENT: Record<string, LanguageContent> = {
  [SPANISH.itemId]: SPANISH,
  [JAPANESE.itemId]: JAPANESE,
  [KOREAN.itemId]: KOREAN,
  [ARABIC.itemId]: ARABIC,
  [GERMAN.itemId]: GERMAN,
  [FRENCH.itemId]: FRENCH,
};

export const LANG_LEVEL_IDS: LangLevelId[] = ["beginner", "intermediate", "advanced"];

/** localStorage key for one profile's marks in one language at
 * one level — the study-pack per-profile pattern. */
export function langProgressKey(profileId: number | null, itemId: string, level: LangLevelId): string {
  return `bb-lang-progress:${profileId ?? "anon"}:${itemId}:${level}`;
}

/** localStorage key for one profile's last quiz result in one
 * language at one level. */
export function langQuizKey(profileId: number | null, itemId: string, level: LangLevelId): string {
  return `bb-lang-quiz:${profileId ?? "anon"}:${itemId}:${level}`;
}

export interface LangProgress {
  known: Set<string>;
  still: Set<string>;
}

/** Parse a stored progress value, keeping only ids that still
 * exist in the deck and never letting a card sit in both sets
 * (known wins); anything missing or garbled reads as no marks. */
export function parseLangProgress(raw: string | null, valid: ReadonlySet<string>): LangProgress {
  const empty: LangProgress = { known: new Set(), still: new Set() };
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return empty;
    const rec = parsed as { known?: unknown; still?: unknown };
    const keep = (v: unknown): Set<string> =>
      new Set(
        Array.isArray(v)
          ? v.filter((x): x is string => typeof x === "string" && valid.has(x))
          : [],
      );
    const known = keep(rec.known);
    const still = keep(rec.still);
    for (const id of known) still.delete(id);
    return { known, still };
  } catch {
    return empty;
  }
}

export function readLangProgress(itemId: string, level: LangLevelId, pack: LangLevelPack): LangProgress {
  const valid = new Set(pack.cards.map((c) => c.id));
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(langProgressKey(currentProfileId(), itemId, level));
  } catch {
    raw = null;
  }
  return parseLangProgress(raw, valid);
}

export function storeLangProgress(itemId: string, level: LangLevelId, progress: LangProgress): void {
  try {
    window.localStorage.setItem(
      langProgressKey(currentProfileId(), itemId, level),
      JSON.stringify({ known: [...progress.known], still: [...progress.still] }),
    );
  } catch {
    // Storage full or blocked — the marks still hold for this visit.
  }
}

/** Return a new progress with the card's mark applied: "Know it"
 * files it under known and clears the still-learning mark;
 * "Still learning" does the reverse (that is what feeds Review). */
export function markLangCard(progress: LangProgress, cardId: string, known: boolean): LangProgress {
  const next: LangProgress = { known: new Set(progress.known), still: new Set(progress.still) };
  if (known) {
    next.known.add(cardId);
    next.still.delete(cardId);
  } else {
    next.still.add(cardId);
    next.known.delete(cardId);
  }
  return next;
}

export interface LangQuizResult {
  score: number;
  total: number;
  /** Epoch ms of the finished run. */
  at: number;
}

export function readLangQuizResult(itemId: string, level: LangLevelId): LangQuizResult | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(langQuizKey(currentProfileId(), itemId, level));
  } catch {
    raw = null;
  }
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const rec = parsed as { score?: unknown; total?: unknown; at?: unknown };
    if (typeof rec.score !== "number" || typeof rec.total !== "number" || typeof rec.at !== "number") return null;
    return { score: rec.score, total: rec.total, at: rec.at };
  } catch {
    return null;
  }
}

export function storeLangQuizResult(itemId: string, level: LangLevelId, result: LangQuizResult): void {
  try {
    window.localStorage.setItem(langQuizKey(currentProfileId(), itemId, level), JSON.stringify(result));
  } catch {
    // Storage full or blocked — the score still shows for this visit.
  }
}

export interface LangQuizOption {
  cardId: string;
  text: string;
  roman?: string;
}

export interface LangQuizQuestion {
  cardId: string;
  dir: LangQuizDir;
  /** The prompt text (target phrase for to-en, English for to-target). */
  prompt: string;
  /** Romanization of the prompt when the prompt is target-language. */
  promptRoman?: string;
  options: LangQuizOption[];
  answerIndex: number;
}

/** Fisher–Yates shuffle on a copy; the random source is injected
 * so probes can run it deterministically (the Flashcards pattern). */
export function shuffled<T>(items: readonly T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rand() * (i + 1)));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** Turn a level pack's quiz specs into shuffled, ready-to-render
 * questions: question order shuffled, option order shuffled, the
 * correct option tracked by index. Every option is drawn from the
 * deck, so the correct answer is the asked card's own other side. */
export function resolveQuiz(pack: LangLevelPack, rand: () => number): LangQuizQuestion[] {
  const byId = new Map(pack.cards.map((c) => [c.id, c]));
  const questions: LangQuizQuestion[] = [];
  for (const spec of pack.quiz) {
    const card = byId.get(spec.card);
    if (!card) continue;
    const wrongCards = spec.wrong
      .map((id) => byId.get(id))
      .filter((c): c is LangCard => !!c && c.id !== card.id);
    const toEn = spec.dir === "to-en";
    const optionFor = (c: LangCard): LangQuizOption => ({
      cardId: c.id,
      text: toEn ? c.back : c.front,
      ...(toEn ? {} : c.roman ? { roman: c.roman } : {}),
    });
    const options = shuffled([optionFor(card), ...wrongCards.map(optionFor)], rand);
    questions.push({
      cardId: card.id,
      dir: spec.dir,
      prompt: toEn ? card.front : card.back,
      ...(toEn && card.roman ? { promptRoman: card.roman } : {}),
      options,
      answerIndex: options.findIndex((o) => o.cardId === card.id),
    });
  }
  return shuffled(questions, rand);
}
