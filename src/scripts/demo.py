import requests

requests.post(
    "https://your_cloudflare_deploy_here",
    json={
        "from": "send_address@example.com",
        "to": "target_address@example.com",
        "subject": "email subject",
        "body": "Hello World!",
    },
    headers={"X-Verify-Token": "your_token_here"},
)
