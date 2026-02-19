import os
import time
import requests
import win32com.client

SERVER_URL = "http://localhost:3000"

def create_outlook_draft(to_email, subject, body, attachment_path):
    try:
        outlook = win32com.client.Dispatch("Outlook.Application")
        mail = outlook.CreateItem(0)
        mail.To = to_email
        mail.Subject = subject
        mail.Body = body
        if attachment_path and os.path.exists(attachment_path):
            mail.Attachments.Add(os.path.abspath(attachment_path))
        mail.Save()
        print(f"נוצרה טיוטה עבור {to_email}")
    except Exception as e:
        print(f"שגיאה ביצירת טיוטה עבור {to_email}: {e}")

def fetch_jobs():
    try:
        response = requests.get(f"{SERVER_URL}/jobs/pending")
        response.raise_for_status()
        return response.json()
    except Exception as e:
        print("שגיאה בשליפת משימות מהשרת:", e)
        return []

def mark_job_complete(job_id):
    try:
        requests.post(f"{SERVER_URL}/jobs/{job_id}/complete", json={"status": "done"})
    except Exception as e:
        print(f"שגיאה בעדכון סטטוס עבור job {job_id}:", e)

def main():
    print("ה-Agent פועל ומאזין למשימות...")
    while True:
        jobs = fetch_jobs()
        for job in jobs:
            for recipient in job['recipients']:
                create_outlook_draft(
                    recipient,
                    job['subject'],
                    job['body'],
                    job['filePath']
                )
            mark_job_complete(job['id'])
        time.sleep(3)

if __name__ == "__main__":
    main()
