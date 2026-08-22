import React, { useState } from "react";
import "./Styles/YagnavalkyaInfo.css";

const YagnavalkyaInfo: React.FC = () => {
  const [expanded, setExpanded] = useState({
    mainWorks: false,
    sandhyavandanam: false,
    otherDetails: false,
    philosophy: false,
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

          {/* Philosophy / Life Story — long-form article */}
          <div>
            <h3
              tabIndex={0}
              role="button"
              onClick={() => toggleSection("philosophy")}
              className="yagnavalkya-section-heading"
            >
              యాజ్ఞవల్క్యుడి జీవితం & తాత్విక బోధనలు
              <span>{expanded.philosophy ? "▲" : "▼"}</span>
            </h3>

            {/* ✅ content-surface added */}
            <div
              className={`yagnavalkya-section-content content-surface yagnavalkya-article ${
                expanded.philosophy ? "expanded" : "collapsed"
              }`}
            >
              <p>
                దాదాపు మూడు వేల సంవత్సరాల క్రితం, ప్రాచీన భారతదేశపు
                ధూళితో నిండిన నేలపై ఒక మహర్షి అడుగుపెట్టాడు. ఆయన రాజ్యాన్ని
                జయించడానికి రాలేదు. అధికారాన్ని కోరుకోలేదు. ఈ జగత్తు యొక్క
                అసలు స్వరూపం ఏమిటి? అనే ప్రశ్నకు సమాధానం వెతకడానికి వచ్చాడు.
              </p>

              <p>
                ఆయన పేరు <strong>యాజ్ఞవల్క్యుడు</strong>.
              </p>

              <p>
                మీ తత్వశాస్త్ర పుస్తకాలలో ఆయన పేరు కనిపించకపోతే, బహుశా ఆ
                పుస్తకాలను మళ్లీ రాయాల్సిన సమయం వచ్చిందేమో.
              </p>

              <p>
                ఉపనిషత్తులలో ఆయన ఒక సాధారణ గురువుగా కాదు; పదునైన మేధస్సుతో,
                నిర్భయంగా ప్రశ్నించే తత్వవేత్తగా కనిపిస్తాడు. ఆయన ప్రార్థనలు
                చేయలేదు. విరుద్ధ భావాల ద్వారా సత్యాన్ని వెలికితీయడానికి
                ప్రయత్నించాడు.
              </p>

              <p>
                దేవతలకు తలవంచలేదు. <strong>సత్యం</strong> ముందు మాత్రమే
                నమస్కరించాడు. అది కూడా తన నిరంతర విచారణను తట్టుకుని
                నిలబడినప్పుడు మాత్రమే.
              </p>

              <p>
                ఆయన ఆత్మను స్వర్గానికి వెళ్లే జీవిగా కాకుండా{" "}
                <strong>స్వచ్ఛమైన చైతన్యంగా</strong> వివరించాడు.
              </p>

              <p>
                ఆయన సమాధానాలను మాత్రమే కాదు, ప్రశ్నించే విధానాన్నే సవాలు
                చేశాడు.
              </p>

              <p>
                ఆచారాలు, మూఢనమ్మకాలు, ద్వైత భావనలను ఆయన తన తర్కంతో
                ఛేదించాడు.
              </p>

              <p>
                ఈరోజు మనం వేద భారతదేశంలోకి ప్రయాణించి, కేవలం ఆలోచించడమే
                కాదు, <strong>ఆలోచనకు కొత్త అర్థం చెప్పిన మహర్షి
                యాజ్ఞవల్క్యుడిని</strong> తెలుసుకుందాం.
              </p>

              <h4 className="yagnavalkya-article-heading">
                యాజ్ఞవల్క్యుడు ఎవరు?
              </h4>
              <p>
                యాజ్ఞవల్క్యుడు క్రీస్తుపూర్వం సుమారు <strong>800–600</strong>{" "}
                మధ్య వేదకాలంలో జీవించాడు. అది యజ్ఞాలు, మంత్రాలు,
                దేవతారాధనలు ప్రధానమైన యుగం.
              </p>
              <p>
                ఆ రోజుల్లో జ్ఞానం పుస్తకాలలో రాయబడేది కాదు. గురువుల నోటి
                ద్వారా శిష్యులకు సంక్రమించేది.
              </p>
              <p>
                అయితే యాజ్ఞవల్క్యుడు మంత్రాలను కేవలం కంఠస్థం చేయలేదు.
                వాటిని ప్రశ్నించాడు.
              </p>
              <p>
                ఆయన గురించి ప్రధానంగా <strong>బృహదారణ్యక ఉపనిషత్</strong>{" "}
                లో వివరించబడింది. అక్కడ ఆయన ఉపదేశాలు మాత్రమే చేయలేదు;
                రాజులతో, పండితులతో, ఋషులతో, తన సొంత భార్యతో కూడా తాత్విక
                చర్చలు చేశాడు.
              </p>

              <h4 className="yagnavalkya-article-heading">
                జనక మహారాజు సభలో జరిగిన వాదవివాదం
              </h4>
              <p>
                ఒకసారి రాజా జనకుని సభలో దేశంలోని గొప్ప పండితులు చేరి
                తాత్విక చర్చలు నిర్వహించారు.
              </p>
              <p>యాజ్ఞవల్క్యుడు ప్రశాంతంగా సభలో ప్రవేశించాడు.</p>
              <p>
                అతను గౌరవప్రదమైన ప్రసంగంతో ప్రారంభించలేదు. ఒక సవాలుతో
                ప్రారంభించాడు.
              </p>
              <p>ఒక్కొక్కరిగా వారి వాదనలను ఖండించాడు.</p>
              <p>అతని లక్ష్యం విజయం కాదు.</p>
              <p>
                <strong>స్పష్టత.</strong>
              </p>
              <p>అతను అడిగిన ప్రశ్నలు:</p>
              <ul>
                <li>ఆత్మ అంటే ఏమిటి?</li>
                <li>మరణం తర్వాత ఏమి మిగులుతుంది?</li>
                <li>నిజంగా శాశ్వతమైనది ఏది?</li>
              </ul>

              <h4 className="yagnavalkya-article-heading">
                ఆత్మ (ఆత్మన్) గురించి ఆయన బోధన
              </h4>
              <p>
                యాజ్ఞవల్క్యుడి బోధనలలో ప్రధానమైనది{" "}
                <strong>ఆత్మన్ (ఆత్మ)</strong>.
              </p>
              <p>ఆయన ప్రకారం— ఆత్మ అనేది:</p>
              <ul>
                <li>శరీరం కాదు.</li>
                <li>ప్రాణం కాదు.</li>
                <li>మనస్సు కాదు.</li>
              </ul>
              <p>
                ఇవన్నీ తొలగించిన తర్వాత కూడా మిగిలేది{" "}
                <strong>సాక్షి చైతన్యం</strong>.
              </p>
              <p>అది:</p>
              <ul>
                <li>మార్పులేనిది</li>
                <li>రూపంలేనిది</li>
                <li>నిత్యమైనది</li>
              </ul>

              <h4 className="yagnavalkya-article-heading">
                మైత్రేయితో జరిగిన ప్రసిద్ధ సంభాషణ
              </h4>
              <p>
                యాజ్ఞవల్క్యుడు తన భార్య <strong>మైత్రేయి</strong>తో ఇలా
                చెప్పాడు:
              </p>
              <blockquote className="yagnavalkya-article-quote">
                "భర్త కోసం భర్తను ప్రేమించరు; ఆత్మ కోసం ప్రేమిస్తారు."
              </blockquote>
              <p>అంటే— భార్య, భర్త, ధనం, విద్య, బంధాలు... ఇవన్నీ వాటికోసం కాదు.</p>
              <p>
                మనలోని ఆ లోతైన చైతన్యాన్ని తాకుతున్నందుకే వాటిని
                ప్రేమిస్తాము.
              </p>
              <p>ఇది ఆ కాలంలో అత్యంత విప్లవాత్మకమైన ఆలోచన.</p>

              <h4 className="yagnavalkya-article-heading">
                అద్వైత భావనకు పునాది
              </h4>
              <p>యాజ్ఞవల్క్యుడు ఇలా చెప్పాడు:</p>
              <blockquote className="yagnavalkya-article-quote">
                "అన్నీ ఆత్మగా కనిపించినప్పుడు ఇంకెవరిని ఎవరు చూస్తారు?"
              </blockquote>
              <p>అక్కడ:</p>
              <ul>
                <li>చూసేవాడు లేడు.</li>
                <li>కనిపించేది లేదు.</li>
                <li>రెండవది లేదు.</li>
              </ul>
              <p>
                ఇది తర్వాత కాలంలో <strong>అద్వైత వేదాంతం</strong>గా
                ప్రసిద్ధి చెందిన భావనకు మూలం.
              </p>

              <h4 className="yagnavalkya-article-heading">
                గార్గి వాచక్నవితో జరిగిన చర్చ
              </h4>
              <p>
                రాజా జనకుని సభలో యాజ్ఞవల్క్యుడికి సవాలు విసిరిన ప్రముఖ
                తత్వవేత్త <strong>గార్గి వాచక్నవి</strong>.
              </p>
              <p>ఆమె ప్రశ్నించింది:</p>
              <blockquote className="yagnavalkya-article-quote">
                "ఈ విశ్వం దేనిపై ఆధారపడి ఉంది?"
              </blockquote>
              <p>
                యాజ్ఞవల్క్యుడు సమాధానమిచ్చాడు: భూమి, జలం, వాయువు,
                ఆకాశం...
              </p>
              <p>కానీ గార్గి మళ్లీ అడిగింది:</p>
              <blockquote className="yagnavalkya-article-quote">
                "అయితే వాటికి ఆధారం ఏమిటి?"
              </blockquote>
              <p>చివరకు యాజ్ఞవల్క్యుడు అన్నాడు:</p>
              <blockquote className="yagnavalkya-article-quote">
                "ఇక ఎక్కువగా ప్రశ్నించకు. ఆలోచనకు కూడా ఒక హద్దు ఉంటుంది."
              </blockquote>
              <p>అది అహంకారం కాదు.</p>
              <p>మాటలు చేరలేని స్థితి ఉందని ఆయన సూచించాడు.</p>

              <h4 className="yagnavalkya-article-heading">
                పంచకోశాల సిద్ధాంతం
              </h4>
              <p>యాజ్ఞవల్క్యుడు మనిషిని ఐదు పొరలుగా వివరించాడు.</p>
              <ol>
                <li>అన్నమయ కోశం (శరీరం)</li>
                <li>ప్రాణమయ కోశం (ప్రాణం)</li>
                <li>మనోమయ కోశం (మనస్సు)</li>
                <li>విజ్ఞానమయ కోశం (బుద్ధి)</li>
                <li>ఆనందమయ కోశం (ఆనంద స్థితి)</li>
              </ol>
              <p>ఈ పొరలన్నింటినీ దాటినప్పుడు మిగిలేది ఒకటే—</p>
              <p>
                <strong>సాక్షి చైతన్యం.</strong>
              </p>
              <p>అది వ్యక్తిగతం కాదు. అది అందరిలో ఒకటే.</p>

              <h4 className="yagnavalkya-article-heading">
                మోక్షం అంటే ఏమిటి?
              </h4>
              <p>యాజ్ఞవల్క్యుడి దృష్టిలో మోక్షం అంటే:</p>
              <p>యజ్ఞాలు చేయడం కాదు. పూజలు చేయడం కాదు.</p>
              <p>జ్ఞానం ద్వారా మన అసలు స్వరూపాన్ని తెలుసుకోవడం.</p>
              <p>మనం ఎప్పుడూ బంధించబడలేదని గ్రహించడం.</p>
              <p>అదే నిజమైన విముక్తి.</p>

              <h4 className="yagnavalkya-article-heading">ఆయన ప్రభావం</h4>
              <p>యాజ్ఞవల్క్యుడి ఆలోచనలు తరువాత:</p>
              <ul>
                <li>అద్వైత వేదాంతం</li>
                <li>బౌద్ధం</li>
                <li>అనేక ఆధ్యాత్మిక సంప్రదాయాలు</li>
              </ul>
              <p>వాటిపై గాఢమైన ప్రభావం చూపాయి.</p>
              <p>ఆయన ప్రశ్నించాడు:</p>
              <blockquote className="yagnavalkya-article-quote">
                "నువ్వు చనిపోయినప్పుడు నిజంగా ఏమి చనిపోతుంది?"
              </blockquote>
              <p>ఆయన సమాధానం: శరీరం, మనస్సు వంటి బయటి పొరలు మాత్రమే.</p>
              <p>ఆత్మకు జననం లేదు. అందుకే మరణం కూడా లేదు.</p>

              <h4 className="yagnavalkya-article-heading">
                సోక్రటీస్‌తో పోలిక
              </h4>
              <p>
                ప్రపంచం <strong>సోక్రటీస్</strong>, <strong>ప్లేటో</strong>,{" "}
                <strong>బుద్ధుడు</strong> గురించి విస్తృతంగా
                మాట్లాడుతుంది.
              </p>
              <p>అయితే యాజ్ఞవల్క్యుడి గురించి ఎందుకు తక్కువగా తెలుసు?</p>
              <p>బహుశా...</p>
              <p>ఆయన తన పేరు మీద మతాన్ని స్థాపించలేదు.</p>
              <p>గ్రంథాలను స్వయంగా రాయలేదు.</p>
              <p>తనను తాను ప్రచారం చేసుకోలేదు.</p>
              <p>అతని మాటలు శిష్యుల ద్వారా తరతరాలకు చేరాయి.</p>

              <h4 className="yagnavalkya-article-heading">ముగింపు</h4>
              <p>యాజ్ఞవల్క్యుడు మనకు ఓదార్పు ఇవ్వడానికి ప్రయత్నించలేదు.</p>
              <p>అంధ విశ్వాసాన్ని పెంచలేదు.</p>
              <p>ఆయన మన ముందుకు ఒక అద్దం పెట్టి ఒకే ప్రశ్న అడిగాడు:</p>
              <blockquote className="yagnavalkya-article-quote">
                "చూస్తున్నది ఎవరు?"
              </blockquote>
              <p>ప్రతి నమ్మకాన్ని ప్రశ్నించమన్నాడు.</p>
              <p>ప్రతి భ్రమను తొలగించమన్నాడు.</p>
              <p>స్వర్గాన్ని కాదు...</p>
              <p>మనలో ఎప్పటికీ మారని చైతన్యాన్ని తెలుసుకోమన్నాడు.</p>
              <p>ఆయనకు అనుచరులు అవసరం లేదు.</p>
              <p>
                <strong>మేల్కొన్న మనుషులు కావాలి.</strong>
              </p>
              <p>కాబట్టి ఒక క్షణం నిశ్శబ్దంగా కూర్చోండి.</p>
              <p>లోతుగా శ్వాస తీసుకోండి.</p>
              <p>మనస్సుతో కాదు...</p>
              <p>అంతరంగంతో ఈ ప్రశ్న అడగండి:</p>
              <blockquote className="yagnavalkya-article-quote">
                "నేను ఎవరు?"
              </blockquote>
              <p className="yagnavalkya-article-closing">
                <strong>
                  ప్రపంచం యాజ్ఞవల్క్యుడిని మళ్లీ తెలుసుకోవాల్సిన సమయం
                  వచ్చిందా?
                </strong>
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