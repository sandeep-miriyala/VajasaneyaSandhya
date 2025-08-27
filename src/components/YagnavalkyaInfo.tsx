// src/components/YagnavalkyaInfo.tsx

import React from "react";

/**
 * Component to display information about Yagnavalkya Maharishi,
 * his works, and his role in the Shukla Yajurveda tradition.
 */
const YagnavalkyaInfo: React.FC = () => {
  return (
    <section 
      aria-labelledby="yagnavalkya-info-title"
      className="bg-[#fff8e1] py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto text-center text-[#4e342e]">
        {/* Section Heading */}
        <h2
          id="yagnavalkya-info-title"
          className="text-3xl font-extrabold sm:text-4xl"
        >
          యాజ్ఞవల్క్య మహర్షి 
        </h2>
        
        {/* Introduction Paragraph */}
        <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg">
          యాజ్ఞవల్క్య మహర్షి శుక్ల యజుర్వేదానికి ప్రవర్తకుడు మరియు పురాతన వేద భారతంలో ఒక ప్రసిద్ధ మహర్షి. ఆయన్ను కీర్తిస్తూ ఉన్న శ్లోకాలు:
        </p>
        
        {/* Shlokas and their Meaning */}
        <div className="mt-8 space-y-4">
          <p className="font-semibold text-lg sm:text-xl">
            శ్లో॥ వందేఽహం మంగలాత్మానం భాస్వంతం వేద విగ్రహమ్ । యాజ్ఞవల్క్యం మునిశ్రేష్ఠం జిష్ణుం హరిహరప్రభుమ్ ॥
          </p>
          <p className="font-semibold text-lg sm:text-xl">
        జితేంద్రియం జితక్రోధం సదా ధ్యానపరాయణమ్ । ఆనందనిలయం వందే యోగానంద మునీశ్వరమ్ ॥
          </p>
          <p className="font-semibold text-lg sm:text-xl">
         ఏవం ద్వాదశ నామాని త్రికాలం యః పఠేన్నరః । యోగీశ్వర ప్రసాదేన విద్యావాన్ ధనవాన్ భవేత్ ॥
          </p>
        </div>
        
        {/* Meaning of the Shlokas */}
        <div className="mt-8 text-left p-6 bg-white rounded-lg shadow-lg">
          <h3 className="text-2xl font-bold text-[#b71c1c] mb-4">భావం</h3>
          <p className="text-base sm:text-lg">
            మంగళకరుడు, ప్రకాశవంతమైనవాడు, వేదాల స్వరూపుడు, మునులలో శ్రేష్ఠుడు, విజయాన్ని పొందినవాడు, హరిహరులకు ప్రభువు, ఇంద్రియాలను, కోపాన్ని జయించినవాడు, ఎల్లప్పుడూ ధ్యానంలో ఉండేవాడు, ఆనందానికి నిలయమైనవాడు అయిన **యాజ్ఞవల్క్య మహర్షి**కి నేను నమస్కరిస్తున్నాను. ఈ విధంగా ఆయన పన్నెండు నామాలను రోజుకు మూడుసార్లు పఠించినవారు, ఆ యోగీశ్వరుని అనుగ్రహం వలన **విద్యావంతులు** మరియు **ధనవంతులు** అవుతారు.
          </p>
        </div>

        {/* Supporting Text */}
        <p className="mt-8 max-w-2xl mx-auto text-base sm:text-lg">
          ఈయనను అనేక పురాణాలలో, ఉపనిషత్తులలోనూ, భారతంలోనూ స్తుతించారు.
        </p>

        {/* Second Shloka Section */}
        <div className="mt-4">
          <p className="font-semibold text-lg sm:text-xl">
            శ్లో॥ హరివంశే భాగవతే పురాణో పనిషత్యు చ భారతే శాస్త్ర వృత్తాయ యాజ్ఞవల్క్యయ మంగళమ్
          </p>
        </div>

        {/* Main Content Sections */}
        <div className="mt-12 text-left space-y-8">
          {/* Main Works Section */}
          <div>
            <h3 className="text-2xl font-bold border-b-2 border-[#b71c1c] pb-2">ముఖ్యమైన రచనలు</h3>
            <ul className="list-disc list-inside mt-4 space-y-2 text-base sm:text-lg">
              <li><strong>యాజ్ఞవల్క్య స్మృతి:</strong> ఇది న్యాయశాస్త్రానికి సంబంధించిన ఒక ముఖ్యమైన గ్రంథం.</li>
              <li><strong>శతపథ బ్రాహ్మణం:</strong> శుక్ల యజుర్వేదానికి సంబంధించిన బ్రాహ్మణ గ్రంథం.</li>
              <li><strong>బృహదారణ్యకోపనిషత్తు:</strong> ప్రముఖ ఉపనిషత్తులలో ఒకటి.</li>
              <li><strong>గాయత్రీ కవచం:</strong> గాయత్రీ మంత్రం గురించి ఈయన రచించారు.</li>
            </ul>
          </div>

          {/* Sandhyavandanam Section */}
          <div>
            <h3 className="text-2xl font-bold border-b-2 border-[#b71c1c] pb-2">సంధ్యావందనంలో యాజ్ఞవల్క్య మహర్షి</h3>
            <p className="mt-4 text-base sm:text-lg">
              శుక్ల యజుర్వేదాన్ని అనుసరించే వారికి త్రికాల సంధ్యావందనంలో యాజ్ఞవల్క్య మహర్షి పేరు ప్రస్తావన ఉంది.
            </p>
            <div className="mt-4 space-y-4">
              <p className="text-base sm:text-lg">
                <strong>ఉదయం:</strong> ఉపనిషద్యాజ్ఞవల్క్య ఋషిః అని సూర్య మంత్రంలో పఠిస్తారు.<br/>
                <span className="text-sm sm:text-base font-mono">
                  శ్లో॥ సూర్యశ్చేతి మంత్రస్య, ఉపనిషద్యాజ్ఞవల్క్య ఋషిః, సూర్యో దేవతా, అనుష్టుప్ ఛందః, ఉదక ప్రాశనే వినియోగః
                </span>
              </p>
              <p className="text-base sm:text-lg">
                <strong>సాయంకాలం:</strong> యాజ్ఞవల్క్య ఉపనిషదృషిః అని అగ్ని మంత్రంలో పఠిస్తారు.<br/>
                <span className="text-sm sm:text-base font-mono">
                  శ్లో॥ అగ్నిశ్చేతి మంత్రస్య, యాజ్ఞవల్క్య ఉపనిషదృషిః, అగ్నిర్దేవతా, అనుష్టుప్ ఛందః, ఉదక ప్రాశనే వినియోగః
                </span>
              </p>
            </div>
          </div>

          {/* Other Details Section */}
          <div>
            <h3 className="text-2xl font-bold border-b-2 border-[#b71c1c] pb-2">ఆలయాలు మరియు ఇతర వివరాలు</h3>
            <p className="mt-4 text-base sm:text-lg">
              ఆంధ్రప్రదేశ్‌లోని పిఠాపురం, విశాఖపట్నం, గుంటూరు, కాకినాడ వంటి అనేక ప్రాంతాలలో యాజ్ఞవల్క్య మహర్షి ఆలయాలు ఉన్నాయి. ఈయన శిష్యులలో కణ్వ మహర్షి మొదటివారు. కణ్వ మహర్షి రచించిన <strong>కణ్వ స్మృతి</strong> ధర్మశాస్త్ర గ్రంథంగా ఇప్పటికీ ఉపయోగంలో ఉంది.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default YagnavalkyaInfo;