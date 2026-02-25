import os
import logging
from twilio.rest import Client

logger = logging.getLogger(__name__)

def send_sms(phone_number, message):
    """
    Sends an SMS notification using Twilio.
    Falls back to mock logging if credentials are missing.
    """
    account_sid = os.environ.get('TWILIO_ACCOUNT_SID')
    auth_token = os.environ.get('TWILIO_AUTH_TOKEN')
    from_number = os.environ.get('TWILIO_PHONE_NUMBER')

    print("\n🔍 --- SMS DEBUG START ---")
    print(f"Loaded SID: {'✅ Found' if account_sid else '❌ MISSING (Check .env)'}")
    print(f"Loaded Token: {'✅ Found' if auth_token else '❌ MISSING (Check .env)'}")
    print(f"Loaded From Number: {from_number if from_number else '❌ MISSING'}")
    print(f"Target Number: {phone_number}")
    print("--------------------------\n")

    if account_sid and auth_token and from_number:
        try:

            clean_phone = phone_number.strip()
            if len(clean_phone) == 10 and clean_phone.isdigit():
                clean_phone = f"+91{clean_phone}"
                print(f"📌 Auto-formatted 10-digit number to: {clean_phone}")
            elif not clean_phone.startswith('+'):
                print(f"⚠️ Warning: Number '{clean_phone}' has no '+' prefix. Twilio might fail.")

            client = Client(account_sid, auth_token)
            sent_msg = client.messages.create(
                body=message,
                from_=from_number,
                to=clean_phone
            )
            logger.info(f"REAL SMS sent via Twilio to {phone_number}: SID {message.sid}")
            print(f"✅ REAL SMS sent to {phone_number} (Twilio SID: {message.sid})")
            return True
        except Exception as e:
            logger.error(f"Failed to send real SMS via Twilio: {str(e)}")
            print(f"❌ Twilio Error: {str(e)}")

    print("\n" + "="*50)
    print("📱 [MOCK SMS SENT - TWILIO NOT CONFIGURED]")
    print(f"To: {phone_number}")
    print(f"Message: {message}")
    print("="*50 + "\n")

    logger.info(f"Mock SMS logged for {phone_number}: {message}")
    return True
