import os
import requests

BASE = "http://seer.projects.lab:8083"
TOKEN = os.getenv("LLM_TOKEN", "FriendEnter")
MODEL = "Qwen3-Coder-30B-A3B-Instruct-UD-Q8_K_XL.gguf"
HEADERS = {
    "Content-Type": "application/json",
    "Authorization": f"Bearer {TOKEN}",
}

def query_llm(prompt, temp, max_tokens=400):
    payload = {
        "model": MODEL,
        "messages": [{"role":"user","content": prompt}],
        "max_tokens": max_tokens,
        "temperature": temp
    }

    try:
        response = requests.post(f"{BASE}/v1/chat/completions", json=payload, headers=HEADERS, timeout=(10, 120))
        response.raise_for_status()
        data = response.json()
        if "choices" in data:
            return data["choices"][0]["message"]["content"].strip()
        return str(data)
    except Exception as e:
        print(f"[LLM ERROR] {e}")
        return None  #fallback
