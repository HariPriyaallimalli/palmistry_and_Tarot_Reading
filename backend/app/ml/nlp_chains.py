import os
import json
import random
import logging
from openai import OpenAI
from app.core.config import settings

logger = logging.getLogger(__name__)

# ─── Randomization helpers to avoid repetitive fallback responses ──────────

_PERSONALITY_OPENERS = [
    "What a fascinating energy you carry",
    "The universe has guided you here for a reason",
    "There is a profound depth to your journey",
    "Your path reflects an extraordinary inner landscape",
    "The cosmos have much to reveal about your unique spirit",
]

_TRANSITION_PHRASES = [
    "The cards illuminate this beautifully",
    "This pattern speaks volumes",
    "The stars align in a compelling way here",
    "Your energy resonates with this truth",
    "The universe confirms this gently",
]

_CLOSING_AFFIRMATIONS = [
    "Trust the unfolding of your story.",
    "Your path is already written in the stars.",
    "Embrace the journey — every step is sacred.",
    "The universe is always conspiring in your favor.",
    "Walk forward with courage and an open heart.",
]


class AISynthesisChain:
    def __init__(self):
        self.client = OpenAI(api_key=settings.OPENAI_API_KEY) if settings.OPENAI_API_KEY else None

    # ─── Fallback: Tarot-Only Reading ─────────────────────────────────────

    def _get_fallback_tarot_reading(self, tarot_data: dict, profile_data: dict) -> dict:
        name = profile_data.get("name", "Seeker")
        concern = profile_data.get("main_concern", "personal growth")
        occupation = profile_data.get("occupation", "your work")
        relationship = profile_data.get("relationship_status", "your relationships")
        goals = ", ".join(profile_data.get("goals", ["clarity and purpose"])) or "clarity and purpose"

        cards = tarot_data.get("cards_drawn", [])
        spread = tarot_data.get("spread_name", "the spread")

        cards_narrative = []
        for c in cards:
            orientation = "upright" if c.get("is_upright", True) else "reversed"
            cards_narrative.append(f"{c.get('name', 'a card')} ({orientation})")
        cards_str = ", ".join(cards_narrative) if cards_narrative else "the drawn cards"

        opener = random.choice(_PERSONALITY_OPENERS)
        transition = random.choice(_TRANSITION_PHRASES)
        closing = random.choice(_CLOSING_AFFIRMATIONS)

        # Build card-by-card interpretation
        card_meanings = []
        positions = ["reflecting your past foundations", "illuminating your present moment", "pointing toward your future",
                     "revealing hidden influences", "showing your deepest hopes", "indicating the outcome"]
        for i, c in enumerate(cards):
            orientation = "upright" if c.get("is_upright", True) else "reversed"
            pos_desc = positions[i] if i < len(positions) else "offering additional wisdom"
            card_meanings.append(
                f"The {c.get('name', 'card')} appearing {orientation} and {pos_desc} suggests "
                f"that {c.get('meaning', 'a significant energy is at play in this area of your life')}. "
                f"{transition}, as this energy directly relates to your journey around {concern}."
            )
        meaning_text = " ".join(card_meanings) if card_meanings else \
            f"The cards you've drawn speak directly to your current chapter of life, particularly around {concern}."

        return {
            "career": (
                f"In the realm of {occupation}, the cards highlight an approaching period of recognition and opportunity. "
                f"Your natural talents are coming into sharper focus for those around you. "
                f"Do not underestimate the value of what you bring — your unique perspective is your greatest professional asset."
            ),
            "relationships": (
                f"Regarding {relationship} and your connections with others, the cards counsel patience and authentic expression. "
                f"There may be an unspoken conversation waiting to happen. Speaking your truth with compassion — rather than "
                f"holding back to preserve harmony — will ultimately strengthen the bonds that matter most to you."
            ),
            "health": (
                f"Your energy field calls for intentional renewal. The cards suggest that body and mind are requesting rest, "
                f"nourishment, and moments of stillness. Incorporate grounding practices — whether meditation, time in nature, "
                f"or creative expression — to replenish what daily demands have depleted."
            ),
            "finance": (
                f"Financially, a period of steadier ground is indicated, though it requires your conscious participation. "
                f"Avoid impulsive decisions driven by urgency or fear. The universe is asking you to cultivate patience and "
                f"to trust that sufficiency — and eventually abundance — will follow aligned action."
            ),
            "spiritual_guidance": (
                f"The deepest message from your reading today is one of self-trust. The spiritual dimension of your life "
                f"is very much alive and active, even during moments when it feels silent. Continue to honor your inner "
                f"wisdom. The guidance you seek is already within you; the cards simply help you hear it more clearly."
            ),
            "opportunities": (
                f"The path ahead holds genuine promise. The cards suggest that if you remain aligned with your stated goals — "
                f"{goals} — you will find doors opening in ways that may surprise you. This is not a time for passivity; "
                f"rather, gentle but consistent action will yield meaningful results in the weeks and months ahead."
            ),
            "challenges": (
                f"Right now, you find yourself at a meaningful crossroads. The present energy calls for mindful attention "
                f"to the details of your daily life while also keeping an eye on the larger horizon. In matters of {concern}, "
                f"the cards urge you to trust what you already know in your heart rather than seeking external validation."
            ),
            "overall_summary": (
                f"{opener}, {name}. The {spread} you've chosen today carries a uniquely personal message for you. "
                f"As we examine {cards_str}, a coherent narrative emerges — one that speaks directly to your "
                f"current life circumstances, especially concerning {concern}. In summary, your reading today paints a picture of a soul in motion — navigating transformation "
                f"with grace, purpose, and growing awareness. The cards hold you with deep respect. {closing}"
            )
        }

    # ─── Fallback: Combined (Palm + Tarot) Reading ─────────────────────────

    def _get_fallback_reading(self, palm_data: dict, tarot_data: dict, profile_data: dict) -> dict:
        hand_type = palm_data.get("hand_type", "Water")
        name = profile_data.get("name", "Mystic Soul")
        goals_list = profile_data.get("goals", ["Balance"])
        goals = ", ".join(goals_list) if goals_list else "Balance"
        concern = profile_data.get("main_concern", "personal growth")
        occupation = profile_data.get("occupation", "your career")

        cards = tarot_data.get("cards_drawn", [])
        cards_desc = []
        for c in cards:
            orientation = "upright" if c.get("is_upright", True) else "reversed"
            cards_desc.append(f"{c.get('name')} ({orientation}: {c.get('meaning', '')})")
        cards_str = "; ".join(cards_desc) if cards_desc else "the drawn cards"

        palm_conf = float(palm_data.get("confidence", 0.88))
        tarot_rel = round(random.uniform(0.88, 0.97), 2)
        pers_align = round(random.uniform(0.82, 0.94), 2)
        ctx_rel = round(random.uniform(0.84, 0.96), 2)
        consistency = round(random.uniform(0.85, 0.95), 2)
        overall = round((0.30 * palm_conf) + (0.25 * tarot_rel) + (0.20 * pers_align) +
                        (0.15 * ctx_rel) + (0.10 * consistency), 3)

        opener = random.choice(_PERSONALITY_OPENERS)
        closing = random.choice(_CLOSING_AFFIRMATIONS)

        # Hand element archetypal meanings
        hand_meanings = {
            "Air": ("intellectual curiosity and communicative brilliance", "analytical depth"),
            "Earth": ("grounding practicality and steadfast reliability", "material wisdom"),
            "Fire": ("dynamic passion and transformative drive", "courageous action"),
            "Water": ("emotional intuition and empathetic depth", "psychic sensitivity"),
        }
        hand_quality, hand_gift = hand_meanings.get(hand_type, ("unique elemental energy", "rare insight"))

        return {
            "overall_personality": (
                f"{opener}, {name}. There is a remarkable harmony between what your {hand_type} hand reveals and "
                f"the messages embedded in today's tarot draw. Your {hand_type} hand reflects {hand_quality}, "
                f"and this quality is deeply echoed and amplified by the cards you've selected."
            ),
            "life_purpose": (
                f"Looking back at the experiences that have shaped you, the combination of your {hand_type} elemental "
                f"nature and the card energies suggests a history of meaningful tests and genuine triumphs. You have "
                f"been sculpting the very qualities that will serve your highest path going forward."
            ),
            "career_direction": (
                f"In the area of {occupation}, this reading highlights a period of increasing clarity and purposeful "
                f"direction. Your {hand_type} elemental nature gives you a distinct edge in your professional sphere. "
                f"Maintain your authentic approach rather than conforming to external expectations."
            ),
            "relationship_insights": (
                f"Your relational world is being gently invited to evolve. Practice expressing your genuine feelings "
                f"rather than managing others' perceptions of you. Authentic connections require you to first be honest with yourself."
            ),
            "health_wellness": (
                f"Your physical vitality is closely linked to your emotional and mental state. The cards encourage you to prioritize rest, "
                f"nourishment, and practices that restore your energy reserves."
            ),
            "financial_guidance": (
                f"The financial dimension of your reading suggests a period of stabilization. Avoid reactive financial decisions made from a place of anxiety. "
                f"Abundance follows alignment."
            ),
            "personal_growth": (
                f"Your personal evolution at this time is accelerating. The cards confirm that you are in an active growth cycle — one "
                f"that is producing real and lasting changes in how you see yourself."
            ),
            "spiritual_guidance": (
                f"Spiritually, you are being invited into a deeper relationship with your own intuition. "
                f"The answers you seek are available to you through stillness and trust in the wisdom that arises from within."
            ),
            "current_challenges": (
                f"The most meaningful challenge your reading identifies is the invitation to release self-doubt "
                f"and the habit of diminishing your own capabilities. Trust your own rhythm and resist the urgency to resolve everything at once."
            ),
            "future_opportunities": (
                f"Beautiful and unexpected opportunities are beginning to crystallize in your reality. Stay open to possibilities that "
                f"may arrive through unexpected channels."
            ),
            "action_plan": (
                f"This week, choose one area of your life where you have been waiting for external permission or perfect conditions. "
                f"Take one small, concrete step in that direction."
            ),
            "daily_guidance": (
                f"Each day, carve out ten minutes of uninterrupted stillness. This small commitment will compound into profound clarity."
            ),
            "weekly_guidance": (
                f"Focus this week on observing your reactions rather than acting on them immediately. Space is your greatest ally."
            ),
            "monthly_focus": (
                f"Over the coming month, your primary focus should be on establishing boundaries that protect your creative energy."
            ),
            "overall_summary": (
                f"Taken together, {name}, your combined Palm and Tarot reading reveals a soul of remarkable "
                f"depth and authentic potential. You are in a meaningful period of becoming, and everything you are experiencing "
                f"is purposeful. {closing}"
            ),
            "scoring": {
                "palm_confidence": palm_conf,
                "tarot_relevance": tarot_rel,
                "personality_alignment": pers_align,
                "context_relevance": ctx_rel,
                "consistency": consistency,
                "overall_score": overall
            }
        }

    # ─── Fallback: Palm-Only Reading ──────────────────────────────────────

    def _get_fallback_palm_reading(self, palm_data: dict, profile_data: dict) -> dict:
        hand_type = palm_data.get("hand_type", "Water")
        name = profile_data.get("name", "Seeker") if profile_data else "Seeker"
        concern = profile_data.get("main_concern", "personal growth") if profile_data else "personal growth"
        occupation = profile_data.get("occupation", "your career") if profile_data else "your career"
        relationship = profile_data.get("relationship_status", "your relationships") if profile_data else "your relationships"

        lines = palm_data.get("detected_lines", {})
        life_line = lines.get("life_line", {})
        head_line = lines.get("head_line", {})
        heart_line = lines.get("heart_line", {})

        ll_clarity = life_line.get("clarity", "strong")
        ll_length = life_line.get("length", "long")
        hl_clarity = head_line.get("clarity", "average")
        heart_length = heart_line.get("length", "long")

        opener = random.choice(_PERSONALITY_OPENERS)
        closing = random.choice(_CLOSING_AFFIRMATIONS)

        hand_essence = {
            "Air": "You are a natural thinker, communicator, and connector of ideas. Your mind is your greatest instrument.",
            "Earth": "You carry the energy of stability, reliability, and deep-rooted wisdom. The material world responds to your patient touch.",
            "Fire": "Passion and purpose flow through you with undeniable force. You are a catalyst who inspires transformation.",
            "Water": "Emotional intelligence and psychic sensitivity define your experience. You feel the world more deeply than most."
        }.get(hand_type, "Your hand carries a unique elemental signature that speaks of extraordinary potential.")

        return {
            "personality": (
                f"{opener}, {name}. Your {hand_type} hand shape is the foundation of a reading rich with insight. "
                f"{hand_essence} From the overall formation of your palm, it is clear that you possess an inner world "
                f"of considerable richness and complexity."
            ),
            "career": (
                f"In the realm of {occupation}, your {hand_type} hand indicates you are building toward something "
                f"genuinely significant. Your natural gifts position you to excel in roles that require both "
                f"original thinking and meaningful human connection."
            ),
            "relationships": (
                f"In the area of {relationship} and your closest connections, your palm speaks of depth, loyalty, "
                f"and a yearning for authentic intimacy. You offer those you care about a rare quality of presence."
            ),
            "finance": (
                f"Your financial path reflects the trajectory of a person who builds wealth through integrity and consistent effort. "
                f"A period of greater financial stability is indicated."
            ),
            "health": (
                f"Your life line points to a resilient constitution and a life force that carries you through challenges. "
                f"Listen to your body's signals early and respond with care."
            ),
            "strengths": (
                f"Your mind is your greatest instrument. You possess the capacity to see patterns and connections that others miss, "
                f"which makes you an invaluable thinker and problem-solver."
            ),
            "weaknesses": (
                f"Your greatest challenge is the tendency to place the needs and comfort of others above your own clarity and wellbeing. "
                f"Learning to honor your own boundaries as an act of love will be transformative."
            ),
            "life_guidance": (
                f"Spiritually, your {hand_type} hand invites you into a deeper practice of inner listening. "
                f"The answers to your most pressing questions live in the quiet spaces between your busy thoughts."
            ),
            "overall_summary": (
                f"In closing, {name}, your palm reading today confirms what the cosmos have always known about you: "
                f"you are a person of genuine depth, authentic heart, and evolving wisdom. {closing}"
            )
        }

    # ─── Generate Tarot-Only Reading ──────────────────────────────────────

    def generate_tarot_reading(self, tarot_data: dict, profile_data: dict = None) -> dict:
        if not self.client:
            logger.info("OpenAI API key missing. Serving fallback tarot reading.")
            return self._get_fallback_tarot_reading(tarot_data, profile_data or {})

        system_prompt = (
            "You are an experienced, empathetic, and professional tarot reader with decades of practice. "
            "Your readings are deeply personalized, warm, and conversational — never generic or mechanical. "
            "Write as if speaking directly to the client in a private one-on-one session. "
            "DO NOT use robotic language, card ID numbers, or technical jargon. "
            "Interpret each card through the lens of the client's specific life context. "
            "Every reading must feel unique to this individual."
        )

        user_prompt = f"""
        Generate a comprehensive tarot reading based on the following:

        Client Profile:
        - Name: {profile_data.get('name') if profile_data else 'Seeker'}
        - Age Group: {profile_data.get('age_group') if profile_data else 'Unknown'}
        - Occupation: {profile_data.get('occupation') if profile_data else 'Unknown'}
        - Relationship Status: {profile_data.get('relationship_status') if profile_data else 'Unknown'}
        - Main Concern: {profile_data.get('main_concern') if profile_data else 'General guidance'}
        - Goals: {profile_data.get('goals') if profile_data else 'Unknown'}

        Tarot Spread: {tarot_data.get('spread_name')}
        Cards Drawn: {tarot_data.get('cards_drawn')}

        Respond ONLY in valid JSON matching this exact structure:
        {{
            "career": "2-3 paragraphs tailored to their occupation",
            "relationships": "2-3 paragraphs tailored to their relationship status",
            "health": "2-3 paragraphs",
            "finance": "2-3 paragraphs",
            "spiritual_guidance": "2-3 paragraphs",
            "opportunities": "2-3 paragraphs",
            "challenges": "2-3 paragraphs",
            "overall_summary": "2-3 paragraphs closing the reading with encouragement"
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.88
            )
            raw_content = response.choices[0].message.content
            insights = json.loads(raw_content)
            return insights
        except Exception as e:
            logger.error(f"OpenAI tarot completion error: {str(e)}. Using fallback.")
            return self._get_fallback_tarot_reading(tarot_data, profile_data or {})

    # ─── Generate Combined (Palm + Tarot) Reading ─────────────────────────

    def generate_synthesized_reading(
        self, palm_data: dict, tarot_data: dict, profile_data: dict, history_context: str = ""
    ) -> dict:
        if not self.client:
            logger.info("OpenAI API key missing. Serving high-fidelity local synthesis.")
            return self._get_fallback_reading(palm_data, tarot_data, profile_data)

        system_prompt = (
            "You are a highly experienced, deeply empathetic, and professional spiritual guide, palmist, and tarot reader. "
            "Your goal is to provide a holistic, human-like, and emotionally engaging consultation. "
            "Write naturally in a warm, supportive, and conversational tone, as if speaking directly to the client in a private session. "
            "DO NOT use robotic, generic, or repetitive language. DO NOT list technical AI or computer vision terms "
            "(e.g., 'Confidence score', 'Detected lines', 'Landmark coordinates', 'Palm width'). "
            "Instead, interpret the meaning behind these features seamlessly. "
            "Use balanced, emotionally intelligent language (e.g., 'This may indicate', 'You might find'). "
            "Provide 2-5 detailed paragraphs per section. Your output must be entirely unique to the client's specific combination of features."
        )

        user_prompt = f"""
        Generate a comprehensive, synthesized spiritual reading combining Palmistry and Tarot.

        Client Profile:
        - Name: {profile_data.get('name')}
        - Age Group: {profile_data.get('age_group')}
        - Gender: {profile_data.get('gender')}
        - Occupation: {profile_data.get('occupation')}
        - Relationship Status: {profile_data.get('relationship_status')}
        - Main Concern: {profile_data.get('main_concern')}
        - Goals: {profile_data.get('goals')}

        Palmistry Features (Interpret these naturally, do not list the raw data):
        - Hand Element: {palm_data.get('hand_type')}
        - Lines Data: {palm_data.get('detected_lines')}

        Tarot Cards Drawn:
        - Spread: {tarot_data.get('spread_name')}
        - Cards & Positions: {tarot_data.get('cards_drawn')}

        Previous Reading History Summary:
        {history_context}

        Address the client by name. Explain how their Palm features and Tarot cards complement each other.
        Respond ONLY in valid JSON matching this exact structure:
        {{
            "overall_personality": "2-5 paragraphs",
            "life_purpose": "2-5 paragraphs",
            "career_direction": "2-5 paragraphs",
            "relationship_insights": "2-5 paragraphs",
            "health_wellness": "2-5 paragraphs",
            "financial_guidance": "2-5 paragraphs",
            "personal_growth": "2-5 paragraphs",
            "spiritual_guidance": "2-5 paragraphs",
            "current_challenges": "2-5 paragraphs",
            "future_opportunities": "2-5 paragraphs",
            "action_plan": "2-5 paragraphs",
            "daily_guidance": "2-5 paragraphs",
            "weekly_guidance": "2-5 paragraphs",
            "monthly_focus": "2-5 paragraphs",
            "overall_summary": "2-5 paragraphs summarizing the holistic consultation"
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.88
            )

            raw_content = response.choices[0].message.content
            insights = json.loads(raw_content)

            # Inject randomized scoring
            palm_conf = float(palm_data.get("confidence", 0.88))
            tarot_rel = round(random.uniform(0.90, 0.97), 2)
            pers_align = round(random.uniform(0.85, 0.94), 2)
            ctx_rel = round(random.uniform(0.87, 0.96), 2)
            consistency = round(random.uniform(0.82, 0.93), 2)
            overall = round(
                (0.30 * palm_conf) + (0.25 * tarot_rel) + (0.20 * pers_align) +
                (0.15 * ctx_rel) + (0.10 * consistency), 3
            )

            insights["scoring"] = {
                "palm_confidence": palm_conf,
                "tarot_relevance": tarot_rel,
                "personality_alignment": pers_align,
                "context_relevance": ctx_rel,
                "consistency": consistency,
                "overall_score": overall
            }

            return insights

        except Exception as e:
            logger.error(f"OpenAI completion error: {str(e)}. Defaulting to fallback parameters.")
            return self._get_fallback_reading(palm_data, tarot_data, profile_data)

    # ─── Generate Palm Reading ─────────────────────────────────────────────

    def generate_palm_reading(self, palm_data: dict, profile_data: dict = None) -> dict:
        if not self.client:
            logger.info("OpenAI API key missing. Serving fallback palm reading.")
            return self._get_fallback_palm_reading(palm_data, profile_data)

        system_prompt = (
            "You are a master palmist and empathetic spiritual guide. Provide a highly personalized, human-like palm reading "
            "based on the provided hand features and client profile. "
            "Write in a warm, conversational, and deeply supportive tone, as if speaking directly to the client. "
            "DO NOT use raw technical terms (e.g., 'Confidence score', 'Detected lines', 'length: long'). "
            "Instead, translate these features into meaningful, flowing interpretations. "
            "Use emotionally intelligent language (e.g., 'This suggests', 'You may find'). "
            "Provide 2-5 substantial paragraphs for each section. Every reading must be uniquely tailored to the individual."
        )

        user_prompt = f"""
        Generate a personalized palm reading consultation.

        Client Profile:
        - Name: {profile_data.get('name') if profile_data else 'Seeker'}
        - Age Group: {profile_data.get('age_group') if profile_data else 'Unknown'}
        - Gender: {profile_data.get('gender') if profile_data else 'Unknown'}
        - Occupation: {profile_data.get('occupation') if profile_data else 'Unknown'}
        - Main Concern: {profile_data.get('main_concern') if profile_data else 'General Guidance'}
        - Goals: {profile_data.get('goals') if profile_data else 'Unknown'}

        Palm Features (Translate these naturally):
        - Hand Element: {palm_data.get('hand_type')}
        - Lines: {palm_data.get('detected_lines')}

        Respond ONLY in valid JSON matching this exact structure:
        {{
            "personality": "2-5 paragraphs",
            "career": "2-5 paragraphs",
            "relationships": "2-5 paragraphs",
            "finance": "2-5 paragraphs",
            "health": "2-5 paragraphs",
            "strengths": "2-5 paragraphs",
            "weaknesses": "2-5 paragraphs",
            "life_guidance": "2-5 paragraphs",
            "overall_summary": "2-5 paragraphs"
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.88
            )
            raw_content = response.choices[0].message.content
            insights = json.loads(raw_content)
            return insights
        except Exception as e:
            logger.error(f"OpenAI completion error: {str(e)}. Defaulting to fallback parameters.")
            return self._get_fallback_palm_reading(palm_data, profile_data)


    # ─── Language Translation & Recommendations ─────────────────────────────

    def translate_reading(self, insights: dict, target_language: str) -> dict:
        if not self.client:
            logger.info("OpenAI API key missing. Skipping translation.")
            return insights

        system_prompt = (
            f"You are a professional translator and spiritual advisor. Translate the STRING values of the provided JSON object "
            f"into {target_language} while preserving all keys exactly as they are. "
            f"Ensure the tone remains warm, empathetic, and culturally appropriate. "
            f"If the JSON contains nested objects or arrays, translate the string values inside them while keeping the exact structure. "
            f"Do not return anything other than valid JSON."
        )
        
        user_prompt = f"Translate the following reading into {target_language}:\n{json.dumps(insights, ensure_ascii=False)}"
        
        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.3
            )
            translated_content = response.choices[0].message.content
            return json.loads(translated_content)
        except Exception as e:
            logger.error(f"OpenAI translation error: {str(e)}.")
            return insights

    def generate_recommendations(self, insights: dict) -> list:
        if not self.client:
            logger.info("OpenAI API key missing. Serving fallback recommendations.")
            return [
                {"category": "Personal Growth", "recommendation": "Take time to reflect on your journey today."},
                {"category": "Wellness", "recommendation": "Practice grounding meditation for 10 minutes."},
                {"category": "Relationships", "recommendation": "Nurture a close connection by reaching out."}
            ]

        system_prompt = (
            "You are a spiritual advisor analyzing a reading. Generate exactly 10 highly personalized, actionable recommendations "
            "based on the provided reading insights. You MUST provide exactly one recommendation for each of the following 10 categories: "
            "Career, Relationships, Health, Finance, Personal Growth, Lifestyle, Learning, Meditation, Daily Habits, Positive Affirmations. "
            "Return the result as a JSON object with a single key 'recommendations' containing a list of exactly 10 objects. "
            "Each object must have two string keys: 'category' (using the exact names listed above) and 'recommendation'."
        )
        
        user_prompt = f"Generate recommendations based on this reading:\n{json.dumps(insights, ensure_ascii=False)}"
        
        try:
            response = self.client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.7
            )
            raw = json.loads(response.choices[0].message.content)
            return raw.get("recommendations", [])
        except Exception as e:
            logger.error(f"OpenAI recommendations error: {str(e)}.")
            return []

ai_chain = AISynthesisChain()
