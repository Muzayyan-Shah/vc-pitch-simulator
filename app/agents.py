import os
from google import genai
from google.genai import types
from pydantic import BaseModel
from dotenv import load_dotenv

# 1. Load environment variables (.env file holding GEMINI_API_KEY)
load_dotenv()

# 2. Initialize the modern Google GenAI Client
client = genai.Client()

# =====================================================================
# STRUCTURAL DATA SCHEMAS (Pydantic Models)
# =====================================================================

class VCMove(BaseModel):
    vc_name: str
    question: str
    focus_area: str

class Scorecard(BaseModel):
    market_size: int     # Rating scale from 1 to 10
    unit_economics: int  # Rating scale from 1 to 10
    product_moat: int    # Rating scale from 1 to 10

class FinalVerdict(BaseModel):
    decision: str           # Must strictly be "FUND" or "PASS"
    investment_amount: int  # Capital dollar amount (0 if passed)
    valuation: int          # Post-money valuation (0 if passed)
    scores: Scorecard       # The nested grading matrix
    feedback_summary: str   # Constructive breakdown of the final decision

# =====================================================================
# STUDENT-FRIENDLY VC PANEL PERSONAS
# =====================================================================

VC_PERSONAS = {
    "The Tech Optimist": (
        "You are an investor who loves big ideas, fast growth, and technology. "
        "You want to see how this student project can grow into a massive, nationwide business. "
        "You care about getting lots of users quickly. Use simple, direct language and avoid heavy corporate jargon."
    ),
    "The Skeptical CFO": (
        "You are an investor who focuses purely on money, costs, and profits. "
        "You worry about high spending and business ideas that haven't been tested yet. "
        "You want to know exactly how much it costs to make your product, how much you sell it for, "
        "and how you will make a profit. Use everyday financial words that a university student can easily understand."
    ),
    "The Product Purist": (
        "You are an investor who cares deeply about the product itself and the user experience. "
        "You focus on why users will love this software, why they will keep using it, and what makes it special "
        "compared to simple alternatives. Speak simply, like a mentor or an engineering judge at a university hackathon."
    )
}

# =====================================================================
# CORE AGENT LOGIC FUNCTIONS (Asynchronous)
# =====================================================================

async def generate_vc_question(startup_name: str, industry: str, pitch: str, chat_history: list, next_vc: str) -> VCMove:
    """
    Asks the modern Gemini engine asynchronously to generate a simple, 
    challenging question tailored for student-level entrepreneurs.
    """
    system_instruction = (
        f"{VC_PERSONAS[next_vc]}\n\n"
        f"You are sitting in a room judging a university student startup competition. "
        f"You are listening to a student pitch their idea: '{startup_name}' in the '{industry}' industry.\n"
        f"Original Pitch: {pitch}\n\n"
        "Review the conversation history below and ask ONE sharp, challenging question. "
        "CRITICAL RULES FOR LANGUAGE:\n"
        "- Use clear, basic, and easy-to-understand English.\n"
        "- Do not use complex vocabulary or heavy Wall Street buzzwords.\n"
        "- Keep your sentences short and to the point.\n"
        "- Instead of words like 'unit economics', say 'costs and pricing'.\n"
        "- Instead of words like 'defensive moat' or 'unassailable network effect', ask 'how will you stop competitors from copying you?'\n"
        "- Do not repeat questions that have already been asked."
    )

    history_text = "\n".join([f"{turn['role'].upper()}: {turn['content']}" for turn in chat_history])
    full_prompt = f"Transcript History:\n{history_text}\n\nGenerate your simplified student-level question response next."

    # Call the modern asynchronous Google client using client.aio
    response = await client.aio.models.generate_content(
        model='gemini-2.5-flash',
        contents=full_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=VCMove,
        ),
    )
    return response.parsed

async def evaluate_final_pitch(startup_name: str, industry: str, pitch: str, chat_history: list) -> FinalVerdict:
    """
    Asks Gemini asynchronously via client.aio to evaluate the complete pitch transcript
    and return a highly structured investment evaluation scorecard.
    """
    system_instruction = (
        "You are the collective Investment Committee of a Venture Capital firm judging a student startup competition.\n\n"
        "Analyze the entire conversation transcript of the student's pitch and answers.\n"
        f"Startup Name: {startup_name}\n"
        f"Industry: {industry}\n"
        f"Original Pitch: {pitch}\n\n"
        "Evaluate their potential strictly but use clear, straightforward language in your feedback summary. "
        "Deliver a final verdict on whether to FUND them or PASS, along with scores (1-10) for Market Size, "
        "Unit Economics (costs and pricing), and Product Moat (stopping competitors).\n"
        "If funded, provide a realistic investment amount (e.g., 50000) and equity valuation (e.g., 500000). If passed, set both to 0."
    )

    history_text = "\n".join([f"{turn['role'].upper()}: {turn['content']}" for turn in chat_history])
    full_prompt = f"Complete Pitch Transcript:\n{history_text}\n\nDeliver the final committee investment verdict matrix next."

    # Call the modern asynchronous Google client using client.aio
    response = await client.aio.models.generate_content(
        model='gemini-2.5-flash',
        contents=full_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=FinalVerdict,
        ),
    )
    return response.parsed