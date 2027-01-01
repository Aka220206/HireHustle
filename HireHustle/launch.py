"""Single-user, local quick start using the prebuilt client."""

from pathlib import Path
import secrets, threading, webbrowser
from dotenv import load_dotenv

if __name__ == "__main__":
    if not Path(".env").exists():
        with open(".env", "x") as f:
            f.write("SECRET_KEY=" + secrets.token_hex(32) + "\n")
    load_dotenv()
    from app import app
    from flask_migrate import upgrade

    with app.app_context():
        upgrade()
    threading.Timer(1.2, lambda: webbrowser.open("http://127.0.0.1:5000")).start()
    app.run(host="127.0.0.1", port=5000)
