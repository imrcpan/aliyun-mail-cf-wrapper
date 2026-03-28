import requests
import json


def send_email_test():
    try:
        response = requests.post(
            "https://your_cloudflare_deploy_here",
            json={
                "from": "send_address@example.com",
                "to": "target_address@example.com",
                "subject": "email subject",
                "body": "Hello World!",
            },
            headers={"X-Verify-Token": "your_token_here"},
        )

        print("-" * 30)
        print(f"HTTP Response: {response.status_code}")

        try:
            response_json = response.json()
            print(
                f"Response: {json.dumps(response_json, indent=2, ensure_ascii=False)}"
            )
        except json.JSONDecodeError:
            print(f"Response: {response.text}")

        print("-" * 30)

        if response.status_code == 200:
            print("Email Send Success!")
        else:
            print(f"! Error: HTTP Code {response.status_code}")

    except requests.exceptions.ConnectionError:
        print(f"! Connection Error")
    except Exception as e:
        print(f"! Error: {e}")


if __name__ == "__main__":
    send_email_test()
