// src/components/DedicationSection.tsx

import React from "react";

// Data-driven acknowledgements list
const acknowledgements = [
  {
    title: "ప్రోత్సాహం, ప్రేరణ",
    description:
      "నాకు ప్రోత్సాహం మరియు ప్రేరణను అందించిన గురువులు, ఆచార్యులు మరియు పెద్దలందరికీ.",
  },
  {
    title: "సహకరించిన మిత్రులు",
    description:
      "ఈ ప్రాజెక్టును విజయవంతం చేయడంలో సహకరించిన మిత్రులు, శ్రేయోభిలాషులు మరియు సాంకేతిక నిపుణులందరికీ.",
  },
];

const DedicationSection = () => {
  return (
    <section
      aria-labelledby="dedication-title"
      className="bg-[#fff8e1] py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto text-center">
        {/* Section Heading */}
        <h2
          id="dedication-title"
          className="text-3xl font-extrabold text-[#4e342e] sm:text-4xl"
        >
          శ్రీ యాజ్ఞవల్క్య మహర్షి వారికి అంకితం
        </h2>

        {/* Intro Paragraph */}
        <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-[#4e342e]">
          వాజసనేయీ సంధ్యావందనం వెబ్‌సైట్‌ను రూపొందించే నా ఈ ప్రయత్నంలో,
          ముఖ్యంగా శుక్ల యజుర్వేద సంధ్యావందన కర్మను అందరికీ అందుబాటులోకి
          తీసుకురావడానికి మార్గనిర్దేశం చేసి, అండగా నిలిచిన అనేకమంది ప్రముఖులకు
          నా హృదయపూర్వక కృతజ్ఞతలు.
        </p>

        {/* Acknowledgements List */}
        <div className="mt-10">
          <ul className="divide-y divide-gray-300">
            {acknowledgements.map((ack, idx) => (
              <li key={idx} className="py-4">
                <p className="text-lg font-medium text-[#4e342e]">{ack.title}</p>
                <p className="mt-1 text-base text-[#4e342e]">{ack.description}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Closing Note */}
        <p className="mt-10 text-base sm:text-lg text-[#4e342e]">
          ఈ మహాకార్యంలో భాగమైన ప్రతి ఒక్కరికీ నా కృతజ్ఞతలు. మీ అందరి సహకారం
          లేకుండా ఇది సాధ్యమయ్యేది కాదు.
        </p>

        {/* Author Signature */}
        <p className="mt-8 text-xl font-semibold text-[#4e342e]">
          కృతజ్ఞతలతో,
        </p>
        <p className="mt-2 text-xl font-bold text-[#4e342e]">మీ సందీప్ మిరియాల</p>
      </div>
    </section>
  );
};

export default DedicationSection;
