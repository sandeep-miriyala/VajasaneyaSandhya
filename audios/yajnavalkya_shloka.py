from gtts import gTTS
import os

# The shloka provided by the user
shloka = """ఓం వందేఽహం మంగళాత్మానం భాస్వంతం వేద విగ్రహమ్ |
యజ్ఞవల్క్యం మునిశ్రేష్ఠం జిష్ణుం హరిహర ప్రభుమ్ ||
జితేంద్రియం జితక్రోధం సదా ధ్యాన పరాయణమ్ |
ఆనందనిలయం వందే యోగానంద మునీశ్వరమ్ ||
ఏవం ద్వాదశ నామాని త్రిసంధ్యా యః పఠేన్నరః |
యోగీశ్వర ప్రసాదేన విద్యావాన్ ధనవాన్ భవేత్ ||
ఓం శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః |
కణ్వకాత్యాయనాది మహర్షిభ్యో నమః |"""

# Set the language to Telugu
language = 'te'

# Define the output directory and filename
output_dir = 'shloka-audio'
filename = os.path.join(output_dir, "yajnavalkya_shloka.mp3")

# Create the output directory if it doesn't exist
if not os.path.exists(output_dir):
    os.makedirs(output_dir)

try:
    # Generate the audio
    tts = gTTS(text=shloka, lang=language, slow=False)

    # Save the audio file
    tts.save(filename)
    print(f'Generated: {filename}')
    print("\nAudio file for the shloka has been generated successfully!")
except Exception as e:
    print(f"An error occurred: {e}")

