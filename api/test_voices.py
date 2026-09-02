"""
Standalone TTS backend tester — run this LOCALLY (not on Vercel).

    pip install gtts edge-tts gradio_client
    python test_voices.py
"""
from pathlib import Path

OUT_DIR = Path("voice_test_output")
OUT_DIR.mkdir(exist_ok=True)

TEST_TEXT = "ఓం నమో నారాయణాయ"


def test_svara(voice_label: str, gender: str):
    from gradio_client import Client
    client = Client("kenpath/svara-tts")
    result = client.predict(
        language="Telugu (తెలుగు)",
        gender=gender,
        text=TEST_TEXT,
        temperature=0.7,
        top_p=0.8,
        repetition_penalty=1.1,
        max_new_tokens=2048,
        api_name="/generate_speech",
    )
    # result is a filepath string returned by the Space for the [Audio] output
    result_path = result[0] if isinstance(result, (list, tuple)) else result
    print(f"✅ svara-{voice_label} OK -> {result_path}")

    # Copy it into our own output folder so it's easy to find and listen to
    import shutil
    dest = OUT_DIR / f"svara_{voice_label}.wav"
    shutil.copy(result_path, dest)
    print(f"   saved locally -> {dest.resolve()}")


if __name__ == "__main__":
    print("== Testing Svara TTS (male / female) ==")
    for label, gender in [("male", "Male"), ("female", "Female")]:
        try:
            test_svara(label, gender)
        except Exception as e:
            print(f"❌ svara-{label} FAILED:", repr(e))