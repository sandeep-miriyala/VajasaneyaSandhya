import React, { useState } from "react";
import "./Styles/YagnavalkyaInfo.css";

const YagnavalkyaInfo: React.FC = () => {
  // Manage expanded state for sections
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
      <div className="yagnavalkya-container">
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
            జితంద్రియం జితక్రోధం సదా ధ్యానపరాయణమ్ । ఆనందనిలయం వందే
            యోగానంద మునీశ్వరమ్ ॥
          </p>
          <p className="yagnavalkya-shloka-text">
            ఏవం ద్వాదశ నామాని త్రికాలం యః పఠేన్నరః । యోగీశ్వర ప్రసాదేన
            విద్యావాన్ ధనవాన్ భవేత్ ॥
          </p>
        </div>

        <div className="yagnavalkya-meaning">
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
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") toggleSection("mainWorks");
              }}
              className="yagnavalkya-section-heading"
              aria-expanded={expanded.mainWorks}
              aria-controls="mainWorks-content"
              id="mainWorks-label"
            >
              ముఖ్యమైన రచనలు
              <span>{expanded.mainWorks ? "▲" : "▼"}</span>
            </h3>
            <ul
              id="mainWorks-content"
              role="region"
              aria-labelledby="mainWorks-label"
              className={`yagnavalkya-section-content ${
                expanded.mainWorks ? "expanded" : "collapsed"
              }`}
            >
              <li>
                <strong>యాజ్ఞవల్క్య స్మృతి:</strong> ఇది న్యాయశాస్త్రానికి సంబంధించిన ఒక
                ముఖ్యమైన గ్రంథం.
              </li>
              <li>
                <strong>శతపథ బ్రాహ్మణం:</strong> శుక్ల యజుర్వేదానికి సంబంధించిన
                బ్రాహ్మణ గ్రంథం.
              </li>
              <li>
                <strong>బృహదారణ్యకోపనిషత్తు:</strong> ప్రముఖ ఉపనిషత్తులలో ఒకటి.
              </li>
              <li>
                <strong>గాయత్రీ కవచం:</strong> గాయత్రీ మంత్రం గురించి ఈయన రచించారు.
              </li>
            </ul>
          </div>

          {/* Sandhyavandanam */}
          <div>
            <h3
              tabIndex={0}
              role="button"
              onClick={() => toggleSection("sandhyavandanam")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") toggleSection("sandhyavandanam");
              }}
              className="yagnavalkya-section-heading"
              aria-expanded={expanded.sandhyavandanam}
              aria-controls="sandhyavandanam-content"
              id="sandhyavandanam-label"
            >
             సంధ్యావందనంలో యాజ్ఞవల్క్య మహర్షి
              <span>{expanded.sandhyavandanam ? "▲" : "▼"}</span>
            </h3>
            <div
              id="sandhyavandanam-content"
              role="region"
              aria-labelledby="sandhyavandanam-label"
              className={`yagnavalkya-section-content ${
                expanded.sandhyavandanam ? "expanded" : "collapsed"
              }`}
            >
              <p>
                శుక్ల యజుర్వేదాన్ని అనుసరించే వారికి త్రికాల సంధ్యావందనంలో యాజ్ఞవల్క్య
                మహర్షి పేరు ప్రస్తావన ఉంది.
              </p>
              <p className="text-base">
                <strong>ఉదయం:</strong> ఉపనిషద్యాజ్ఞవల్క్య ఋషిః అని సూర్య మంత్రంలో
                పఠిస్తారు.
                <br />
                <span className="yagnavalkya-font-mono">
                  శ్లో॥ సూర్యశ్చేతి మంత్రస్య, ఉపనిషద్యాజ్ఞవల్క్య ఋషిః, సూర్యో దేవతా,
                  అనుష్టుప్ ఛందః, ఉదక ప్రాశనే వినియోగః
                </span>
              </p>
              <p className="text-base">
                <strong>సాయంకాలం:</strong> యాజ్ఞవల్క్య ఉపనిషదృషిః అని అగ్ని మంత్రంలో
                పఠిస్తారు.
                <br />
                <span className="yagnavalkya-font-mono">
                  శ్లో॥ అగ్నిశ్చేతి మంత్రస్య, యాజ్ఞవల్క్య ఉపనిషదృషిః, అగ్నిర్దేవతా,
                  అనుష్టుప్ ఛందః, ఉద  ప్రాశనే వినియోగః
                </span>
              </p>
            </div>
          </div>

          {/* Other Details */}
          <div>
            <h3
              tabIndex={0}
              role="button"
              onClick={() => toggleSection("otherDetails")}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") toggleSection("otherDetails");
              }}
              className="yagnavalkya-section-heading"
              aria-expanded={expanded.otherDetails}
              aria-controls="otherDetails-content"
              id="otherDetails-label"
            >
              ఆలయాలు మరియు ఇతర వివరాలు
              <span>{expanded.otherDetails ? "▲" : "▼"}</span>
            </h3>
            <p
              id="otherDetails-content"
              role="region"
              aria-labelledby="otherDetails-label"
              className={`yagnavalkya-section-content ${
                expanded.otherDetails ? "expanded" : "collapsed"
              }`}
            >
              ఆంధ్రప్రదేశ్‌లోని పిఠాపురం, విశాఖపట్నం, గుంటూరు, కాకినాడ వంటి అనేక
              ప్రాంతాలలో యాజ్ఞవల్క్య మహర్షి ఆలయాలు ఉన్నాయి. ఈయన శిష్యులలో కణ్వ
              మహర్షి మొదటివారు. కణ్వ మహర్షి రచించిన{" "}
              <strong>కణ్వ స్మృతి</strong> ధర్మశాస్త్ర గ్రంథంగా ఇప్పటికీ ఉపయోగంలో ఉంది.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default YagnavalkyaInfo;
