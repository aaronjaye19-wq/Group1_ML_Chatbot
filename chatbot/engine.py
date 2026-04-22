"""
engine.py
---------
Core chatbot logic using Object-Oriented Programming (OOP).
Contains the FAQ knowledge base and ML-powered response matching system.

ML approach: TF-IDF vectorization + cosine similarity
- Converts FAQ questions/keywords and user input into weighted term vectors
- Ranks FAQ entries by semantic closeness to user query
- Outperforms simple keyword counting by handling synonyms, phrasing variation,
  and partial matches gracefully
"""

import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


# ─────────────────────────────────────────────
# CLASS: FAQEntry
# Represents a single FAQ item (OOP - Data Model)
# ─────────────────────────────────────────────
class FAQEntry:
    """Encapsulates a single FAQ question-answer pair with related keywords and steps."""

    def __init__(self, question: str, answer: str, keywords: list[str], steps: list[str] = None):
        self.question = question   # The canonical question text
        self.answer = answer       # The detailed answer
        self.keywords = keywords   # Keywords used to build the ML corpus
        self.steps = steps or []   # Step-by-step instructions


# ─────────────────────────────────────────────
# CLASS: KnowledgeBase
# Stores and retrieves all FAQ entries (OOP - Data Store)
# ─────────────────────────────────────────────
class KnowledgeBase:
    """Holds all FAQ entries and provides search functionality."""

    def __init__(self):
        self._entries: list[FAQEntry] = []
        self._load_faqs()

    def _load_faqs(self):
        """Load all registrar FAQ entries into the knowledge base."""

        faqs = [
            FAQEntry(
                question="What are the requirements for enrollment?",
                answer=(
                    "To enroll, you need to submit the following documents:\n"
                    "• <b>GMC</b> – Good Moral Character certificate\n"
                    "• <b>Form 138</b> – Report Card from your previous school\n"
                    "• <b>PSA</b> – Philippine Statistics Authority birth certificate\n\n"
                    "Please make sure all documents are original or certified true copies."
                ),
                keywords=["enroll enrollment requirements documents admission register Form 138 GMC PSA birth certificate new student"],
                steps=[
                    "Prepare all required documents (GMC, Form 138, PSA).",
                    "Go to the Admission Office for initial checking.",
                    "Submit documents to the Registrar.",
                    "Proceed to Cashier for payment if needed.",
                    "Return to Registrar for final enrollment confirmation."
                ]
            ),
            FAQEntry(
                question="How can I request a Transcript of Records (TOR)?",
                answer=(
                    "To request your <b>Transcript of Records (TOR)</b>:\n"
                    "• Visit the Registrar's Office in person\n"
                    "• Fill out the TOR request form\n"
                    "• Pay the fee of <b>₱65 per page</b>\n\n"
                    "Tip: Bring a valid ID and know the exact purpose of your request (e.g., employment, further studies)."
                ),
                keywords=["transcript records TOR request copy academic grades official document employment school records job application"],
                steps=[
                    "Go to the Registrar Office (avoid 12:00 PM – 1:00 PM lunch break).",
                    "Approach the staff directly (no queue number system).",
                    "Fill out the request form.",
                    "Submit the form for evaluation.",
                    "Proceed to Cashier and pay 65 pesos per page.",
                    "Present receipt to Registrar.",
                    "Wait for release schedule."
                ]
            ),
            FAQEntry(
                question="How many days does it take to release requested documents?",
                answer=(
                    "Document requests are typically released within <b>7 business days</b> after payment and submission of requirements.\n\n"
                    "⏰ Please note that holidays and weekends are <i>not</i> counted as business days. Plan ahead to avoid delays!"
                ),
                keywords=["release days processing time waiting ready pickup how long document request business days"],
                steps=[
                    "Submit your document request to Registrar.",
                    "Approach the staff directly and wait for your turn.",
                    "Pay required fees at Cashier.",
                    "Keep your receipt and claim stub.",
                    "Wait for 7 business days.",
                    "Return to Registrar to claim the document."
                ]
            ),
            FAQEntry(
                question="What are the requirements for graduation?",
                answer=(
                    "To apply for graduation, prepare the following:\n"
                    "• <b>Form 137</b> – Permanent Record from your previous school\n"
                    "• <b>PSA</b> – Birth certificate from the Philippine Statistics Authority\n"
                    "• <b>GMC</b> – Good Moral Character certificate\n\n"
                    "Submit these to the Registrar's Office within the deadline set each semester."
                ),
                keywords=["graduation graduate requirements finish complete degree Form 137 PSA GMC credentials diploma"],
                steps=[
                    "Complete all academic requirements.",
                    "Prepare Form 137, PSA, and GMC.",
                    "Go to Registrar (avoid 12:00 PM – 1:00 PM).",
                    "Submit documents for evaluation.",
                    "Wait for confirmation of graduation status."
                ]
            ),
            FAQEntry(
                question="How can I correct my name or personal information in school records?",
                answer=(
                    "To correct personal information in school records:\n"
                    "• Submit your <b>PSA birth certificate</b> as the primary supporting document\n"
                    "• Fill out the correction/amendment request form at the Registrar's Office\n"
                    "• Wait for verification and approval\n\n"
                    "Common corrections include: name spelling, birthdate, and gender. Ensure your PSA document matches the correction you're requesting."
                ),
                keywords=["correct correction name spelling misspelled spelled wrong name personal information change update edit record birthdate gender PSA amendment fix"],
                steps=[
                    "Secure a copy of your PSA.",
                    "Go to Registrar Office (avoid lunch break).",
                    "Approach the staff directly.",
                    "Request and fill out correction form.",
                    "Submit PSA and the form.",
                    "Wait for verification and update."
                ]
            ),
            FAQEntry(
                question="What are the requirements for transferring from another school?",
                answer=(
                    "If you're transferring to this school, you need:\n"
                    "• <b>Form 137</b> – Permanent Record from your previous school\n"
                    "• <b>Exit Clearance</b> – Clearance from your previous school indicating no pending obligations\n"
                    "• <b>School Clearance</b> – Signed clearance document\n\n"
                    "Bring all original documents. Transferees may also need to undergo an assessment or interview depending on the program."
                ),
                keywords=["transfer transferee another school shifting switch schools move cross enroll Form 137 exit clearance previous school requirements"],
                steps=[
                    "Prepare Form 137, Exit Clearance, and Clearance.",
                    "Go to Admission Office.",
                    "Submit documents for checking.",
                    "Proceed to Registrar for evaluation.",
                    "Wait for approval.",
                    "Continue enrollment process if accepted."
                ]
            ),
            FAQEntry(
                question="How can I add or drop subjects?",
                answer=(
                    "Adding or dropping subjects is done during the official <b>Adding/Dropping Period</b> each semester.\n\n"
                    "Steps:\n"
                    "1. Secure an Adding/Dropping Form from the Registrar's Office\n"
                    "2. Get your adviser's and instructor's signatures\n"
                    "3. Submit the completed form to the Registrar before the deadline\n\n"
                    "⚠️ Adding/dropping after the deadline is generally not allowed. Monitor the school calendar closely!"
                ),
                keywords=["add drop subject subjects enlist change schedule adding dropping period semester form adviser instructor"],
                steps=[
                    "Check the official adding/dropping schedule.",
                    "Go to Registrar within the allowed period.",
                    "Avoid 12:00 PM – 1:00 PM lunch break.",
                    "Approach staff directly and wait for your turn.",
                    "Fill out add/drop form.",
                    "Submit for approval and processing."
                ]
            ),
            FAQEntry(
                question="What are the office hours of the registrar?",
                answer=(
                    "The Registrar's Office is open:\n"
                    "🕗 <b>Monday – Friday: 8:00 AM – 5:00 PM</b>\n\n"
                    "The office is closed on weekends and public holidays. We recommend visiting during non-peak hours (mid-morning or early afternoon) to avoid long queues."
                ),
                keywords=["office hours open schedule time when close closing working hours Monday Friday 8AM 5PM registrar visit"],
                steps=[
                    "Visit the Registrar Office between 8:00 AM – 12:00 PM or 1:00 PM – 5:00 PM.",
                    "Take note of lunch break (12:00 PM – 1:00 PM).",
                    "Approach the staff directly (no queue number system).",
                    "Wait for your turn.",
                    "Proceed with your concern."
                ]
            ),
            FAQEntry(
                question="Who should I contact if I have an issue with my grades?",
                answer=(
                    "For grade-related concerns, please contact the <b>Registrar College In-Charge</b> assigned to your college or department.\n\n"
                    "You may also:\n"
                    "• Visit the Registrar's Office and ask for your college's in-charge\n"
                    "• Bring any supporting documents (e.g., graded papers, class records)\n"
                    "• File a formal appeal if necessary\n\n"
                    "Act promptly — grade dispute deadlines are typically set per semester."
                ),
                keywords=["grades grade issue problem concern wrong grade contact appeal complaint dispute class record instructor department"],
                steps=[
                    "Go to Registrar Office.",
                    "Avoid lunch break (12:00 PM – 1:00 PM).",
                    "Inform the staff about your concern.",
                    "You will be directed to the Registrar College in-charge.",
                    "Present necessary documents.",
                    "Wait for evaluation or resolution."
                ]
            ),
            FAQEntry(
                question="How can I request a Certificate of Enrollment?",
                answer=(
                    "To get a <b>Certificate of Enrollment (COE)</b>:\n"
                    "• Submit your <b>PSA birth certificate</b> as a supporting document\n"
                    "• Fill out the COE request form at the Registrar's Office\n"
                    "• Specify the purpose (e.g., scholarship, employment, bank requirement)\n\n"
                    "The COE is usually released within the standard 7-business-day processing window."
                ),
                keywords=["certificate enrollment COE proof enrolled student scholarship bank requirement request PSA form"],
                steps=[
                    "Go to Registrar Office (avoid 12:00 PM – 1:00 PM).",
                    "Approach the staff directly.",
                    "Request Certificate of Enrollment form.",
                    "Submit PSA and required details.",
                    "Proceed to Cashier if payment is required.",
                    "Present receipt to Registrar.",
                    "Wait for release."
                ]
            ),
        ]

        for entry in faqs:
            self._entries.append(entry)

    def get_all_entries(self) -> list[FAQEntry]:
        """Return all FAQ entries."""
        return self._entries


# ─────────────────────────────────────────────
# CLASS: MLResponseMatcher
# ML-powered matcher using TF-IDF + cosine similarity (OOP - Service)
# ─────────────────────────────────────────────
class MLResponseMatcher:
    """
    Replaces simple keyword counting with TF-IDF vectorization and cosine
    similarity for semantic FAQ matching.

    How it works:
    1. At startup, each FAQ's corpus (question + keywords) is vectorized
       into a TF-IDF matrix — rare, distinctive terms get higher weights.
    2. At query time, the user's input is vectorized with the same vocabulary.
    3. Cosine similarity computes the angle between the query vector and
       every FAQ vector. Score of 1.0 = identical direction; 0 = no overlap.
    4. The highest-scoring FAQ above the confidence threshold is returned.

    Why this beats keyword counting:
    - "I need my school records" matches "transcript" via shared vocab context
    - "When is the registrar open?" matches office hours without exact keyword
    - Short or rephrased questions still surface the right FAQ
    """

    # Minimum cosine similarity to return a match (0.0–1.0)
    CONFIDENCE_THRESHOLD = 0.08

    def __init__(self, knowledge_base: KnowledgeBase):
        self._kb = knowledge_base
        self._entries = knowledge_base.get_all_entries()

        # Build one corpus document per FAQ:
        # question text + all keywords joined — gives TF-IDF rich signal
        self._corpus = [
            f"{entry.question} {' '.join(entry.keywords)}"
            for entry in self._entries
        ]

        # Fit the TF-IDF vectorizer on the FAQ corpus.
        # sublinear_tf dampens very frequent terms; ngram_range=(1,2) captures
        # two-word phrases like "office hours" or "birth certificate".
        self._vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            sublinear_tf=True,
            stop_words="english",
            min_df=1,
        )
        self._faq_matrix = self._vectorizer.fit_transform(self._corpus)

    def _normalize(self, text: str) -> str:
        """Lowercase and strip punctuation for consistent vectorization."""
        return re.sub(r'[^\w\s]', '', text.lower()).strip()

    def find_best_match(self, user_input: str) -> FAQEntry | None:
        """
        Vectorize the user query and return the FAQ with the highest
        cosine similarity, or None if all scores fall below the threshold.
        """
        cleaned = self._normalize(user_input)

        # Transform user query into the same TF-IDF space as the FAQ corpus
        query_vector = self._vectorizer.transform([cleaned])

        # Compute cosine similarity between query and every FAQ vector
        similarities = cosine_similarity(query_vector, self._faq_matrix).flatten()

        best_idx = int(np.argmax(similarities))
        best_score = float(similarities[best_idx])

        if best_score >= self.CONFIDENCE_THRESHOLD:
            return self._entries[best_idx]

        return None


# ─────────────────────────────────────────────
# CLASS: ChatBot
# Main chatbot controller (OOP - Controller)
# ─────────────────────────────────────────────
class ChatBot:
    """
    Top-level chatbot class.
    Uses MLResponseMatcher instead of the old keyword-count ResponseMatcher.
    """

    GREETINGS = {"hi", "hello", "hey", "good morning", "good afternoon", "good evening", "howdy"}
    FAREWELLS = {"bye", "goodbye", "thank you", "thanks", "see you", "exit", "quit"}

    def __init__(self):
        self._kb = KnowledgeBase()
        self._matcher = MLResponseMatcher(self._kb)   # ML-powered matcher
        self.bot_name = "Reggie Registrar Assistant"

    def get_all_faqs(self) -> list[dict]:
        """Return all FAQ questions for display in the UI quick-replies."""
        return [
            {"question": entry.question}
            for entry in self._kb.get_all_entries()
        ]

    def respond(self, user_input: str) -> str:
        """
        Process a user message and return the appropriate bot response.
        Handles greetings, farewells, and ML FAQ matching.
        """
        cleaned = user_input.strip().lower()

        if not cleaned:
            return "Please type a question so I can help you! 😊"

        if any(greet in cleaned for greet in self.GREETINGS):
            return (
                "Hello! 👋 I'm Reggie, your Registrar Assistant.\n\n"
                "I can help you with enrollment requirements, document requests, "
                "office hours, and more. What would you like to know today?"
            )

        if any(bye in cleaned for bye in self.FAREWELLS):
            return (
                "You're welcome! 😊 If you have more questions, don't hesitate to ask. "
                "The Registrar's Office is always here to help. Have a great day! 🎓"
            )

        match = self._matcher.find_best_match(user_input)

        if match:
            response = f"<b>{match.question}</b>\n\n{match.answer}"
            if match.steps:
                response += "\n\n<b>Steps to follow:</b>\n"
                for i, step in enumerate(match.steps, 1):
                    response += f"{i}. {step}\n"
            return response

        return (
            "I'm sorry, I didn't quite understand that. 🤔\n\n"
            "You can try asking about:\n"
            "• Enrollment requirements\n"
            "• Transcript of Records (TOR)\n"
            "• Document release time\n"
            "• Graduation requirements\n"
            "• Name corrections\n"
            "• Transfer requirements\n"
            "• Adding/dropping subjects\n"
            "• Office hours\n"
            "• Grade concerns\n"
            "• Certificate of Enrollment\n\n"
            "Or click any of the quick-reply buttons below!"
        )
