
import base64
from datetime import datetime

import requests
from django.conf import settings
from django.utils import timezone


def get_mpesa_base_url():
    """Return the Daraja API URL for the configured environment."""
    if settings.MPESA_ENVIRONMENT == "sandbox":
        return "https://sandbox.safaricom.co.ke"

    return "https://api.safaricom.co.ke"


def generate_access_token():
    """Authenticate with Daraja and retrieve an OAuth access token."""

    consumer_key = settings.MPESA_CONSUMER_KEY
    consumer_secret = settings.MPESA_CONSUMER_SECRET

    if not consumer_key or not consumer_secret:
        raise ValueError("M-Pesa API credentials are missing.")

    url = f"{get_mpesa_base_url()}/oauth/v1/generate"

    response = requests.get(
        url,
        params={"grant_type": "client_credentials"},
        auth=(consumer_key, consumer_secret),
        timeout=30
    )

    response.raise_for_status()

    data = response.json()

    if "access_token" not in data:
        raise ValueError("Unable to retrieve M-Pesa access token.")

    return data["access_token"]


def generate_mpesa_password():
    """Generate the password and timestamp required for STK Push."""

    shortcode = settings.MPESA_SHORTCODE
    passkey = settings.MPESA_PASSKEY

    if not shortcode or not passkey:
        raise ValueError("M-Pesa shortcode or passkey is missing.")

    timestamp = timezone.localtime().strftime("%Y%m%d%H%M%S")

    password_string = f"{shortcode}{passkey}{timestamp}"

    password = base64.b64encode(
        password_string.encode("utf-8")
    ).decode("utf-8")

    return password, timestamp


def initiate_stk_push(phone_number, amount, account_reference, description):
    """Send an M-Pesa Express STK Push request."""

    access_token = generate_access_token()

    password, timestamp = generate_mpesa_password()

    shortcode = settings.MPESA_SHORTCODE

    url = (
        f"{get_mpesa_base_url()}"
        "/mpesa/stkpush/v1/processrequest"
    )

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }

    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": 1 if settings.MPESA_ENVIRONMENT == "sandbox" else int(amount),
        "PartyA": int(phone_number),
        "PartyB": shortcode,
        "PhoneNumber": int(phone_number),
        "CallBackURL": settings.MPESA_CALLBACK_URL,
        "AccountReference": str(account_reference)[:12],
        "TransactionDesc": str(description)[:13]
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30
    )

    response.raise_for_status()

    return response.json()
