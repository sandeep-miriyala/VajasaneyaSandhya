import React from "react";

// Acknowledgements
const acknowledgements = [
  {
    title: "ప్రోత్సాహం, ప్రేరణ",
    description:
      "నాకు ప్రోత్సాహం మరియు ప్రేరణను అందించిన గురువులు, ఆచార్యులు మరియు పెద్దలందరికీ హృదయపూర్వక కృతజ్ఞతలు.",
  },
  {
    title: "సహకరించిన మిత్రులు",
    description:
      "ఈ ప్రాజెక్టును విజయవంతం చేయడంలో సహకరించిన మిత్రులు, శ్రేయోభిలాషులు మరియు సాంకేతిక నిపుణులందరికీ నా నమస్కారాలు.",
  },
];

// AI Usage
const aiUsage = {
  title: "సాంకేతిక వినియోగ విధానం",
  description: `
ఈ ప్రాజెక్టులో వేద పాఠ్యాల డిజిటలైజేషన్ కోసం OCR (Optical Character Recognition) 
సాంకేతికతను ఉపయోగించబడింది, తద్వారా ముద్రిత గ్రంథాలను ఖచ్చితమైన డిజిటల్ రూపంలోకి మార్పు చేయగలిగాము.

కోడింగ్ నిర్మాణం, వ్యవస్థీకరణ మరియు మెరుగుదల కోసం ఆధునిక AI ఆధారిత 
సాంకేతిక సాధనాలను వినియోగించబడింది. స్వర చిహ్నాల సరైన ప్రదర్శన, 
యూనికోడ్ ప్రమాణాలకు అనుగుణత మరియు నిర్మాణాత్మక రూపకల్పనకు ప్రత్యేక శ్రద్ధ వహించబడింది.

ఈ వ్యవస్థ పూర్తిగా ఆఫ్‌లైన్‌లో పనిచేస్తుంది; ఇంటర్నెట్ అవసరం లేదు.
గోప్యత, స్వతంత్రత మరియు ప్రామాణికత ఈ ప్రాజెక్టు ప్రధాన లక్షణాలు.
`,
};


// Research Section
const researchSection = {
  title: "AI పరిశోధనా కార్యం – GenAI Coding",
  description: `
ఈ ప్రాజెక్టు ఆధునిక AI ప్రోగ్రామింగ్ మరియు Generative AI ఆధారిత సాంకేతిక విధానాలపై నా స్వీయ పరిశోధనా ప్రయోగం.

వేద స్వరాల ఖచ్చితమైన డిజిటలైజేషన్, యూనికోడ్ ప్రమాణాలకు అనుగుణమైన స్వర ప్రదర్శన,
మరియు పూర్తిగా ఆఫ్‌లైన్‌లో పనిచేసే నిర్మాణ రూపకల్పన ఈ పరిశోధనలో ప్రధాన అంశాలు.

AI ఆధారిత సాంకేతిక సాధనాలను కోడ్ నిర్మాణం, వ్యవస్థీకరణ మరియు మెరుగుదల కోసం వినియోగించబడింది,
అయితే వేద పాఠ్యాల ఆధ్యాత్మిక సారాంశం మరియు ప్రామాణికత యథాతథంగా పరిరక్షించబడింది.

సంప్రదాయం మరియు సాంకేతికత మధ్య సమన్వయం సాధించి,
వేద జ్ఞానాన్ని డిజిటల్ ప్రపంచంలో గౌరవప్రదంగా మరియు భద్రంగా నిలపడం ఈ ప్రయత్నం యొక్క ముఖ్య లక్ష్యం.
`,
};

// Font Acknowledgement
const fontAcknowledgement = {
  title: "తెలుగు ఫాంట్ మద్దతు",
  description: `
ఈ ప్రాజెక్టులో ఉపయోగించిన 50 తెలుగు ASCII ఫాంట్ల వినియోగానికి 
freetelugufonts.com వెబ్‌సైట్ యజమాని శ్రీ అప్పాజీ అంబరీష దర్భా గారికి 
నా హృదయపూర్వక కృతజ్ఞతలు.

వారి అనుమతి మరియు మద్దతుతో ఈ ఫాంట్లను ఉపయోగించే అవకాశం లభించింది.
తెలుగు భాషా డిజిటల్ ప్రచారంలో వారి సేవ ఎంతో గొప్పది.
ఈ ఫాంట్ల ద్వారా వేద మంత్రాల ప్రదర్శన మరింత సౌందర్యవంతంగా 
సాంప్రదాయ శైలిలో అందించగలిగాము.
`,
};

const DedicationSection: React.FC = () => {
  return (
    <section
      lang="te"
      aria-labelledby="dedication-title"
      className="bg-[#fff8e1] py-16 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto text-center bg-white/70 backdrop-blur-sm p-10 rounded-2xl shadow-md">

        {/* Main Heading */}
        <h2
          id="dedication-title"
          className="text-3xl sm:text-4xl font-extrabold text-[#4e342e]"
        >
          శ్రీ యాజ్ఞవల్క్య మహర్షి వారికి అంకితం
        </h2>

        {/* Introduction */}
        <p className="mt-6 text-base sm:text-lg text-[#4e342e] leading-relaxed">
          వాజసనేయీ సంధ్యావందనం డిజిటల్ రూపంలో అందించాలనే నా ప్రయత్నం,
          ముఖ్యంగా శుక్ల యజుర్వేద సంధ్యావందన కర్మను అందరికీ సులభంగా,
          గౌరవప్రదంగా మరియు గోప్యతతో అందించాలనే లక్ష్యంతో నిర్మించబడింది.
        </p>

        {/* Acknowledgements */}
        <div className="mt-12">
          <ul role="list" className="divide-y divide-gray-300">
            {acknowledgements.map((ack, idx) => (
              <li key={idx} className="py-6">
                <p className="text-lg font-semibold text-[#4e342e]">
                  🙏 {ack.title}
                </p>
                <p className="mt-2 text-base text-[#4e342e]">
                  {ack.description}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Special Gratitude */}
        <div className="mt-12">
          <h3 className="text-xl font-bold text-[#4e342e]">
            ప్రత్యేక కృతజ్ఞతలు
          </h3>
          <p className="mt-4 text-base sm:text-lg text-[#4e342e] leading-relaxed">
            వేద పండితులు శ్రీ సోమాసి ఈశ్వర పాపయ్య శర్మ గారి ఆడియో మార్గదర్శకత్వానికి
            నా హృదయపూర్వక నమస్కారాలు. వారి ఉపదేశం మరియు ఆధ్యాత్మిక మార్గనిర్దేశం
            ఈ ప్రాజెక్టుకు ప్రాణం పోశాయి.
          </p>
        </div>

        {/* Font Acknowledgement */}
        <div className="mt-14 border-t border-[#d7ccc8] pt-10">
          <h3 className="text-2xl font-bold text-[#4e342e]">
            🖋 {fontAcknowledgement.title}
          </h3>

          <p className="mt-4 text-base sm:text-lg text-[#4e342e] leading-relaxed whitespace-pre-line">
            {fontAcknowledgement.description}
          </p>

          <a
            href="http://freetelugufonts.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block text-blue-700 underline"
          >
            http://freetelugufonts.com/
          </a>
        </div>

        {/* AI Usage */}
        <div className="mt-14 border-t border-[#d7ccc8] pt-10">
          <h3 className="text-2xl font-bold text-[#4e342e]">
            🤖 {aiUsage.title}
          </h3>

          <p className="mt-4 text-base sm:text-lg text-[#4e342e] leading-relaxed whitespace-pre-line">
            {aiUsage.description}
          </p>
        </div>

        {/* Research Section */}
        <div className="mt-14 border-t border-[#d7ccc8] pt-10">
          <h3 className="text-2xl font-bold text-[#4e342e]">
            🧠 {researchSection.title}
          </h3>

          <p className="mt-4 text-base sm:text-lg text-[#4e342e] leading-relaxed whitespace-pre-line">
            {researchSection.description}
          </p>
        </div>

        {/* Closing */}
        <p className="mt-14 text-base sm:text-lg text-[#4e342e]">
          ఈ మహాకార్యంలో భాగమైన ప్రతి ఒక్కరికీ నా కృతజ్ఞతలు.
          మీ అందరి సహకారం లేకుండా ఇది సాధ్యమయ్యేది కాదు.
        </p>

        {/* Signature */}
        <p className="mt-10 text-xl font-semibold text-[#4e342e]">
          కృతజ్ఞతలతో,
        </p>
        <p className="mt-2 text-xl font-bold text-[#4e342e]">
          మీ సందీప్ మిరియాల
        </p>

      </div>
    </section>
  );
};

export default DedicationSection;
