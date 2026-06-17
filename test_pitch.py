import requests

# Point our client target to our brand new evaluation endpoint path URL
EVALUATE_URL = "http://localhost:8000/api/pitch/evaluate"

# Mock an advanced simulation scenario with an extensive chat history transcript pre-loaded
mock_full_session = {
    "startup_name": "EcoDrop",
    "industry": "CleanTech / Logistics",
    "pitch": "We are building an on-demand, smart water-delivery network using AI-driven route optimization to eliminate plastic bottle waste in major metropolitan cities.",
    "next_vc": "The Skeptical CFO", # Not relevant for evaluation endpoint but required by Pydantic schema structure
    "chat_history": [
        {
            "role": "vc",
            "vc_name": "Alexis Thorne",
            "content": "Water delivery is low margin. How does AI route optimization establish an unassailable moat?"
        },
        {
            "role": "founder",
            "content": "Our optimization reduces fuel delivery overhead by 42%, letting us price undercut retail incumbents while maintaining a higher gross margin. The moat is established because our dense routing patterns capture local geographic clusters, making it impossible for a new entrant to compete on delivery speed or price."
        },
        {
            "role": "vc",
            "vc_name": "Marcus Sterling (CFO)",
            "content": "What is your projected Customer Acquisition Cost (CAC) and how long is the capital payback period?"
        },
        {
            "role": "founder",
            "content": "We acquire clients through localized organic B2B community partnerships, putting our current CAC at $15. With an average subscription yield of $45 per month, our capital asset payback period is less than 60 days, yielding high early lifetime value."
        }
    ]
}

print("🚨 Submitting the full conversation transcript to the VC Board for final evaluation...")
print("-" * 65)

try:
    response = requests.post(EVALUATE_URL, json=mock_full_session)
    
    if response.status_code == 200:
        verdict = response.json()
        print("\n🏆 FINAL VC BOARD VERDICT RECEIVED:")
        print("=" * 45)
        print(f"DECISION           : {verdict['decision']}")
        print(f"INVESTMENT CHECK   : ${verdict['investment_amount']:,}")
        print(f"COMPANY VALUATION  : ${verdict['valuation']:,}")
        print("-" * 45)
        print("📊 SCORECARD CRITERIA GRADINGS (Out of 10):")
        print(f"  • Market Size     : {verdict['scores']['market_size']}/10")
        print(f"  • Unit Economics  : {verdict['scores']['unit_economics']}/10")
        print(f"  • Product Moat    : {verdict['scores']['product_moat']}/10")
        print("-" * 45)
        print(f"📝 FEEDBACK SUMMARY:\n{verdict['feedback_summary']}")
        print("=" * 45)
    else:
        print(f"❌ Server Error ({response.status_code}): {response.text}")

except Exception as e:
    print(f"❌ Network Connection Failure: {e}")