from gtts import gTTS
import os

# The shloka provided by the user
shloka = "పృధ్వీత్యస్య : మేరు పృష్ఠ ఋషిః । కూర్మోదేవతా । సుతలం ఛందః । ఆసనే వినియోగః |ఓం పృధ్వి! త్వయా ధృతాలోకా । దేవి | త్వం విష్ణునాధృతా । త్వం చ ధారయ మాం దేవి | పవిత్రం కురు చాసనమ్ ॥"

# Set the language to Telugu
language = 'te'

# Define the output directory and filename
output_dir = 'shloka-audio'
filename = os.path.join(output_dir, "bhumiPrarthana.mp3")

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

