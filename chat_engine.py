import json
import os
import re
import random

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
SHLOKAS_FILE = os.path.join(DATA_DIR, "shlokas.json")

def _load_all_shlokas():
    try:
        with open(SHLOKAS_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print("Error loading shlokas:", e)
        return []

SHLOKAS_DB = _load_all_shlokas()

INTENT_PATTERNS = {
    "greeting": {
        "keywords": ["hello", "hi", "namaste", "pranam", "hey", "good morning", "good evening", "hare krishna", "om namah shivaya", "pranaam"],
        "category": "devotion"
    },
    "exam_career": {
        "keywords": ["exam", "study", "marks", "grade", "college", "school", "career", "job", "interview", "fail", "failure", "result", "competit", "rank", "future", "placement", "test", "deadline", "workplace"],
        "category": "action",
        "guidance": "In Hindu philosophy, your sacred duty (Swadharma) is to dedicate yourself wholeheartedly to action without allowing your mind to be paralyzed by anxiety over future outcomes (Phala). Surrender the obsessive pressure of results and conquer this single present moment with deep focus."
    },
    "anger_insult": {
        "keywords": ["anger", "angry", "furious", "rage", "irritat", "temper", "insult", "humiliat", "provok", "hate", "screamed", "yelled", "abuse", "mad"],
        "category": "anger",
        "guidance": "Anger destroys clarity and discernment (Krodhad bhavati sammohah). When someone insults or provokes you, remember that their reaction is a reflection of their internal turmoil, not your worth. Pause, take a conscious deep breath, and retain your inner dignity by refusing to absorb their poison."
    },
    "fear_anxiety": {
        "keywords": ["fear", "afraid", "anxiety", "anxious", "panic", "scared", "phobia", "nervous", "terror", "overthink", "worry", "stress", "stressed", "dread", "tension"],
        "category": "courage",
        "guidance": "Fear and chronic overthinking take root when consciousness forgets its eternal, indwelling essence (Atman) and over-identifies with temporary conditions. Circumstances change, but your inner consciousness is unshakeable. Place your burden in the hands of the Divine and proceed with calm conviction."
    },
    "loneliness_grief": {
        "keywords": ["lonely", "alone", "isolated", "empty", "cry", "crying", "grief", "loss", "died", "passed away", "sad", "sadness", "depression", "depressed", "heartbroken", "nobody cares", "unloved", "hopeless"],
        "category": "peace",
        "guidance": "Grief and solitude are heavy, yet they are also sacred calls to turn inward. In the Bhagavad Gita, the Divine is called Suhridam Sarva-bhutanam—the unconditional friend dwelling within the heart of every living being. You are never abandoned."
    },
    "comparison_ego": {
        "keywords": ["compare", "jealous", "envy", "inferior", "worthless", "insecure", "everyone is ahead", "linkedin", "instagram", "show off", "status", "ego", "behind in life"],
        "category": "self-confidence",
        "guidance": "Every living soul is living out their own unique karmic journey and timeline. Measuring your private, unfolding journey against someone else's outward highlight reel is a trick of Maya. Look inward, honor your individual growth, and recognize the divine potential within yourself."
    },
    "laziness_distraction": {
        "keywords": ["lazy", "procrastinat", "distraction", "distracted", "phone", "scroll", "addict", "waste time", "focus", "discipline", "routine", "bad habit", "unmotivated", "couch"],
        "category": "discipline",
        "guidance": "The mind is inherently restless like the wind, but the Gita assures us it can be channeled through persistent practice (Abhyasa) and healthy dispassion (Vairagya). Do not wait for effortless motivation; act first, and discipline will create the energy you seek."
    },
    "betrayal_relationships": {
        "keywords": ["betray", "cheat", "trust", "friend", "friendship", "breakup", "relationship", "family issue", "toxic", "fight", "revenge", "hurt me", "lied", "cheated"],
        "category": "friendship",
        "guidance": "People enter our lives according to karmic interactions. When someone breaks your trust, seeking revenge only chains you to the negative event. Set firm, healthy boundaries, forgive in your own heart to free your mind, and walk forward in Dharmic integrity."
    },
    "gratitude_devotion": {
        "keywords": ["thank you", "gratitude", "blessed", "devotion", "bhakti", "love god", "krishna", "shiva", "ram", "peace", "temple", "prayer", "shloka for today", "shloka"],
        "category": "devotion",
        "guidance": "An attitude of genuine gratitude (Kritajnata) transforms ordinary life into constant worship. When you dedicate everyday efforts as an offering, peace naturally floods the soul."
    },
    "why_bad_things": {
        "keywords": ["why bad things", "unfair", "why me", "innocent suffer", "punish", "justice", "karma", "why does god allow", "suffer", "suffering"],
        "category": "wisdom",
        "guidance": "The cosmic law of Karma is not arbitrary punishment; it is the natural law of cause, effect, and evolutionary spiritual growth. Tough trials are often the soul's most potent teachers, forging resilience, compassion, and true maturity."
    },
    "purpose_dharma": {
        "keywords": ["purpose", "meaning of life", "dharma", "duty", "confused about life", "direction", "goal", "aim", "path", "what should i do"],
        "category": "action",
        "guidance": "Your Dharma is your unique path of integrity, service, and growth. You do not need to see the entire staircase—focus on performing your present duty with honesty, skill, and care for others, and clarity of purpose will unfold naturally."
    },
    "meditation_mind": {
        "keywords": ["meditate", "meditation", "mindful", "calm", "overthinking", "thoughts", "concentrate", "concentration", "restless", "sleep", "peace of mind"],
        "category": "peace",
        "guidance": "The mind is restless like the wind, yet it can be steadied through gentle, consistent practice (Abhyasa). Do not fight your thoughts; observe them like passing clouds, return your attention to your breath, and rest in the quiet awareness behind them."
    },
    "family_parents": {
        "keywords": ["parents", "mother", "father", "mom", "dad", "sibling", "brother", "sister", "family", "home", "elders"],
        "category": "peace",
        "guidance": "Family relationships are a sacred field for practicing patience, humility, and unconditional respect. Even when generations disagree, listening with empathy and speaking with kindness preserves harmony without compromising your inner truth."
    }
}

STOP_WORDS = {"what", "when", "where", "which", "that", "this", "with", "from", "have", "about", "there", "their", "would", "could", "should", "they", "them", "just", "like", "your", "into", "more", "some", "very", "also", "been", "being", "will", "does", "doing"}

def analyze_user_query(msg):
    msg_clean = msg.lower().strip()

    scores = {}
    for intent, data in INTENT_PATTERNS.items():
        if intent == "greeting":
            continue
        score = 0
        for kw in data["keywords"]:
            if re.search(r"\b" + re.escape(kw), msg_clean):
                score += 2 if len(kw) > 4 else 1
        if score > 0:
            scores[intent] = score

    if scores:
        best_intent = max(scores, key=scores.get)
        return best_intent, INTENT_PATTERNS[best_intent]

    words = msg_clean.split()
    if len(words) <= 4:
        for kw in INTENT_PATTERNS["greeting"]["keywords"]:
            if re.search(r"\b" + re.escape(kw) + r"\b", msg_clean):
                return "greeting", None
    
    return "general_wisdom", None

def get_spiritual_response(user_message):
    msg = user_message.strip()
    if not msg:
        return "Please share what is on your mind or in your heart, and let us seek guidance from timeless Dharmic wisdom. 🙏"

    intent, intent_data = analyze_user_query(msg)

    if intent == "greeting":
        greetings = [
            "Namaste! 🙏 Welcome to Adhyatma Manthan's Spiritual Guide. How can the eternal wisdom of Sanatan Dharma support, calm, or guide your mind today? Tell me what you are experiencing or feeling.",
            "Hari Om! 🙏 Welcome, seeker. Whether you are facing a challenge in work, studies, relationships, or seeking inner peace, share what is in your thoughts and we will reflect upon it together.",
            "Pranam! 🙏 May you find clarity and inner strength here. What life situation, question, or emotional burden would you like to explore through sacred wisdom today?"
        ]
        return random.choice(greetings)

    chosen_shloka = None
    target_category = intent_data.get("category") if intent_data else None

    candidates = []
    if target_category:
        candidates = [s for s in SHLOKAS_DB if s.get("category") == target_category]

    words = [w for w in re.split(r"\W+", msg.lower()) if len(w) > 3 and w not in STOP_WORDS]

    scored_candidates = []
    pool = candidates if candidates else SHLOKAS_DB
    for s in pool:
        text_corpus = (
            s.get("theme", "") + " " +
            s.get("category", "") + " " +
            s.get("life_situation", "") + " " +
            s.get("english_translation", "") + " " +
            s.get("explanation", "") + " " +
            s.get("practical_application", "")
        ).lower()
        match_score = sum(1 for w in words if w in text_corpus)
        if candidates or match_score > 0:
            scored_candidates.append((match_score, s))

    if scored_candidates:
        max_score = max(score for score, _ in scored_candidates)
        top_matches = [s for score, s in scored_candidates if score == max_score]
        chosen_shloka = random.choice(top_matches)
    elif SHLOKAS_DB:
        peaceful = [s for s in SHLOKAS_DB if s.get("category") in ["peace", "wisdom", "action"]]
        chosen_shloka = random.choice(peaceful) if peaceful else SHLOKAS_DB[0]

    if intent_data and "guidance" in intent_data:
        counsel_text = intent_data["guidance"]
    else:
        summary_query = msg[:65] + ("..." if len(msg) > 65 else "")
        counsel_text = (
            f"Regarding what you shared ('{summary_query}'): Remember that while external circumstances constantly shift, "
            f"the inner observer—the Atman—remains untouched, steady, and resilient. When you step back from anxious thoughts "
            f"and anchor yourself in righteousness (Dharma), the right step forward reveals itself naturally."
        )

    sanskrit = chosen_shloka.get("sanskrit", "")
    source = chosen_shloka.get("source", "Bhagavad Gita")
    translation = chosen_shloka.get("english_translation") or chosen_shloka.get("meaning", "")
    explanation = chosen_shloka.get("explanation", "")
    practical = chosen_shloka.get("practical_application", "")
    reflection = chosen_shloka.get("reflection_question", "How can you bring this understanding into your choices today?")

    lines = [
        "**Reflective Wisdom for Your Situation:**",
        counsel_text,
        "",
        "**Sacred Shloka:**",
        f"_{sanskrit}_",
        "",
        f"**Source:** {source}",
        "",
        "**Meaning:**",
        translation,
        "",
        "**Deeper Understanding:**",
        explanation,
        "",
        "**Practical Action for Today:**",
        practical,
        "",
        "**Contemplation:**",
        reflection
    ]

    return "\n".join(lines)
