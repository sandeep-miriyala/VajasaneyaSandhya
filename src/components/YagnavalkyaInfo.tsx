import React, { useState } from "react";
import "./Styles/YagnavalkyaInfo.css";

const YagnavalkyaInfo: React.FC = () => {
  const [expanded, setExpanded] = useState({
    mainWorks: false,
    sandhyavandanam: false,
    otherDetails: false,
  });

  const toggleSection = (section: keyof typeof expanded) => {
    setExpanded((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <section
      aria-labelledby="yagnavalkya-info-title"
      className="yagnavalkya-section"
    >
      {/* ✅ content-surface added */}
      <div className="yagnavalkya-container content-surface">
        <h2 id="yagnavalkya-info-title" className="yagnavalkya-title">
          యాజ్ఞవల్క్య మహర్షి
        </h2>

        <p className="yagnavalkya-intro">
          యాజ్ఞవల్క్య మహర్షి శుక్ల యజుర్వేదానికి ప్రవర్తకుడు మరియు పురాతన
          వేద భారతంలో ఒక ప్రసిద్ధ మహర్షి. ఆయన్ను కీర్తిస్తూ ఉన్న శ్లోకాలు:
        </p>

        <div className="yagnavalkya-shlokas" aria-label="యాజ్ఞవల్క్య మహర్షి శ్లోకాలు">
          <p className="yagnavalkya-shloka-text">
            శ్లో॥ వందేʼహం మంగలాత్మానం భాస్వంతం వేద విగ్రహమ్ । యాజ్ఞవల్క్యం
            మునిశ్రేష్ఠం జిష్ణుం హరిహరప్రభుమ్ ॥
          </p>
          <p className="yagnavalkya-shloka-text">
            జితేంద్రియం జితక్రోధం సదా ధ్యానపరాయణమ్ । ఆనందనిలయం వందే
            యోగానంద మునీశ్వరమ్ ॥
          </p>
          <p className="yagnavalkya-shloka-text">
            ఏవం ద్వాదశ నామాని త్రికాలం యః పఠేన్నరః । యోగీశ్వర ప్రసాదేన
            విద్యావాన్ ధనవాన్ భవేత్ ॥
          </p>
        </div>

        {/* ✅ content-surface added */}
        <div className="yagnavalkya-meaning content-surface">
          <h3 className="yagnavalkya-meaning-heading">భావం</h3>
          <p className="yagnavalkya-meaning-text">
            మంగళకరుడు, ప్రకాశవంతమైనవాడు, వేదాల స్వరూపుడు, మునులలో
            శ్రేష్ఠుడు, విజయాన్ని పొందినవాడు, హరిహరులకు ప్రభువు, ఇంద్రియాలను,
            కోపాన్ని జయించినవాడు, ఎల్లప్పుడూ ధ్యానంలో ఉండేవాడు, ఆనందానికి
            నిలయమైనవాడు అయిన <strong>యాజ్ఞవల్క్య మహర్షి</strong>కి నేను
            నమస్కరిస్తున్నాను. ఈ విధంగా ఆయన పన్నెండు నామాలను రోజుకు మూడుసార్లు
            పఠించినవారు, ఆ యోగీశ్వరుని అనుగ్రహం వలన{" "}
            <strong>విద్యావంతులు</strong> మరియు <strong>ధనవంతులు</strong> అవుతారు.
          </p>
        </div>

        <p className="yagnavalkya-support-text">
          ఈయనను అనేక పురాణాలలో, ఉపనిషత్తులలోనూ, భారతంలోనూ స్తుతించారు.
        </p>

        <div className="yagnavalkya-second-shloka">
          శ్లో॥ హరివంశే భాగవతే పురాణో పనిషత్యు చ భారతే శాస్త్ర వృత్తాయ
          యాజ్ఞవల్క్యయ మంగళమ్
        </div>

        <div className="yagnavalkya-main-sections">
          {/* Main Works */}
          <div>
            <h3
              tabIndex={0}
              role="button"
              onClick={() => toggleSection("mainWorks")}
              className="yagnavalkya-section-heading"
            >
              ముఖ్యమైన రచనలు
              <span>{expanded.mainWorks ? "▲" : "▼"}</span>
            </h3>

            {/* ✅ content-surface added */}
            <ul
              className={`yagnavalkya-section-content content-surface ${
                expanded.mainWorks ? "expanded" : "collapsed"
              }`}
            >
              <li><strong>యాజ్ఞవల్క్య స్మృతి:</strong> న్యాయశాస్త్ర గ్రంథం.</li>
              <li><strong>శతపథ బ్రాహ్మణం:</strong> శుక్ల యజుర్వేద బ్రాహ్మణం.</li>
              <li><strong>బృహదారణ్యకోపనిషత్తు:</strong> ప్రధాన ఉపనిషత్తు.</li>
              <li><strong>గాయత్రీ కవచం:</strong> గాయత్రీ సంబంధ గ్రంథం.</li>
            </ul>
          </div>

          {/* Sandhyavandanam */}
          <div>
            <h3
              tabIndex={0}
              role="button"
              onClick={() => toggleSection("sandhyavandanam")}
              className="yagnavalkya-section-heading"
            >
              సంధ్యావందనంలో యాజ్ఞవల్క్య మహర్షి
              <span>{expanded.sandhyavandanam ? "▲" : "▼"}</span>
            </h3>

            {/* ✅ content-surface added */}
            <div
              className={`yagnavalkya-section-content content-surface ${
                expanded.sandhyavandanam ? "expanded" : "collapsed"
              }`}
            >
              <p>
                త్రికాల సంధ్యావందనంలో యాజ్ఞవల్క్య మహర్షి పేరు ప్రస్తావన ఉంది.
              </p>
            </div>
          </div>

          {/* Other Details */}
          <div>
            <h3
              tabIndex={0}
              role="button"
              onClick={() => toggleSection("otherDetails")}
              className="yagnavalkya-section-heading"
            >
              ఆలయాలు మరియు ఇతర వివరాలు
              <span>{expanded.otherDetails ? "▲" : "▼"}</span>
            </h3>

            {/* ✅ content-surface added */}
            <p
              className={`yagnavalkya-section-content content-surface ${
                expanded.otherDetails ? "expanded" : "collapsed"
              }`}
            >
              ఆంధ్రప్రదేశ్‌లో అనేక ప్రాంతాలలో యాజ్ఞవల్క్య మహర్షి ఆలయాలు ఉన్నాయి.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default YagnavalkyaInfo;
