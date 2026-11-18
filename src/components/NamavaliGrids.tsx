"use client";

// శ్రీ యాజ్ఞవల్క్య నామావళి — YuktAI Grid తో (వెతుకు, క్రమం, ⚙ లో PDF / Excel / CSV / JSON డౌన్‌లోడ్)
import { YuktaiGrid } from "@yuktishaalaa/yuktai";
import {
  YOGISHWARA_DWADASHA_NAMANI,
  YAJNAVALKYA_ASHTOTTARA_NAMAVALI,
  type Nama,
} from "@/data/veda/shuklayajurveda";

type Row = { id: number; no: number; nama: string; artham: string };

const toRows = (list: Nama[]): Row[] =>
  list.map((n) => ({
    id: n.no,
    no: n.no,
    nama: n.pathantaram ? `${n.nama} (పాఠాంతరం: ${n.pathantaram})` : n.nama,
    artham: n.artham,
  }));

const DWADASHA_ROWS = toRows(YOGISHWARA_DWADASHA_NAMANI);
const ASHTOTTARA_ROWS = toRows(YAJNAVALKYA_ASHTOTTARA_NAMAVALI);

const columns = [
  { key: "no" as const, label: "సంఖ్య", type: "number" as const, sortable: true, width: 72, align: "center" as const },
  { key: "nama" as const, label: "నామం", sortable: true },
  { key: "artham" as const, label: "అర్థం" },
];

const heading: React.CSSProperties = {
  textAlign: "center",
  fontWeight: 800,
  fontSize: "1.05rem",
  color: "var(--nav-bg)",
  margin: "0 0 .8rem",
};

export default function NamavaliGrids() {
  return (
    <div>
      <h3 style={heading}>శ్రీ యోగీశ్వర ద్వాదశ నామాని</h3>
      <YuktaiGrid
        data={DWADASHA_ROWS}
        columns={columns}
        rowKey="id"
        label="శ్రీ యోగీశ్వర ద్వాదశ నామాని"
        downloadName="యోగీశ్వర-ద్వాదశ-నామాని"
        locale="te-IN"
        search
        pagination={false}
        downloads={["pdf", "xlsx", "csv", "json"]}
        storageKey="vs-namavali-12"
      />

      <h3 style={{ ...heading, marginTop: "2rem" }}>శ్రీ యాజ్ఞవల్క్య అష్టోత్తర శతనామావళి</h3>
      <YuktaiGrid
        data={ASHTOTTARA_ROWS}
        columns={columns}
        rowKey="id"
        label="శ్రీ యాజ్ఞవల్క్య అష్టోత్తర శతనామావళి"
        downloadName="యాజ్ఞవల్క్య-అష్టోత్తర-శతనామావళి"
        locale="te-IN"
        search
        pagination={false}
        downloads={["pdf", "xlsx", "csv", "json"]}
        storageKey="vs-namavali-108"
      />
    </div>
  );
}
