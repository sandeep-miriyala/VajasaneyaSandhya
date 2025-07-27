from gtts import gTTS
import os

# The full list of 24 mantras for Manasa Snanam
mantras = [
    "ఓం కేశవాయ స్వాహా",
    "ఓం నారాయణాయ స్వాహా",
    "ఓం మాధవాయ స్వాహా",
    "ఓం గోవిన్దాయ నమః ",
    "ఓం విష్ణవే నమః",
    "ఓం మధుసూదనాయ నమః ",
    "ఓం త్రివిక్రమాయ నమః",
    "ఓం వామనాయ నమః",
    "ఓం శ్రీధరాయనమః",
    "ఓం హృషీకేశాయ నమః",
    "ఓం పద్మనాభాయ నమః",
    "ఓం దామోదరాయ నమః",
    "ఓం సంకర్షణాయ నమః",
    "ఓం వాసుదేవాయ నమః",
    "ఓం ప్రద్యుమ్నాయ నమః",
    "ఓం అనిరుద్ధాయ నమః",
    "ఓం పురుషోత్తమాయ నమః",
    "ఓం అచ్యుతాయ నమః",
    "ఓం జనార్ధనాయ నమః",
    "ఓం ఉపేంద్రాయ నమః",
    "ఓం హరివే నమః",
    "ఓం శ్రీకృష్ణాయ నమః"
]

# Set the language to Telugu
language = 'te'

# Create a directory to store the audio files
output_dir = 'manasa-snana-audio'
if not os.path.exists(output_dir):
    os.makedirs(output_dir)

# Loop through each mantra and create an audio file
for i, mantra in enumerate(mantras):
    filename = os.path.join(output_dir, f"{i + 1}.mp3")
    
    # Generate the audio
    tts = gTTS(text=mantra, lang=language, slow=False)
    
    # Save the audio file
    tts.save(filename)
    print(f'Generated: {filename}')

print("\nAll audio files have been generated!")