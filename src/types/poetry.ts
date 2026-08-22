export type PoetryKey =
  | "YajnavalkyaSatakam"
  | "Geeta"
  | "DasarathiKaruNapaYonidhi"
  | "RamachandraPrabhu";

/* 📘 Poetry Meta */

export interface PoetryMeta {
  key: PoetryKey;
  label: string;
  authors: string | string[];
  totalPoems?: number;
}

/* 📚 All Poetry Collections */

export const POETRY_COLLECTIONS: PoetryMeta[] = [
  {
    key: "RamachandraPrabhu",
    label: "రామచంద్ర ప్రభు",
    authors: "శ్రీ కూచి నరసింహము గారు",
    totalPoems: 99,
  },

  {
    key: "YajnavalkyaSatakam",
    label: "శ్రీ యాజ్ఞవల్క్య శతకము",
    authors: "శ్రీ చింతా రామకృష్ణారావు గారు",
    totalPoems: 108,
  },

  {
    key: "Geeta",
    label: "శ్రీ యాజ్ఞవల్క్య గీతా",
    authors: "యోగీశ్వర శ్రీ యాజ్ఞవల్క్య మహర్షి",
    totalPoems: 21
  },

  {
    key: "DasarathiKaruNapaYonidhi",
    label: "శ్రీ దాశరథీ కరుణాపయోనిధీ",
    authors: "శ్రీ భద్రాచల రామదాసు గారు",
    totalPoems: 108,
  },
];

export const DEFAULT_POETRY_KEY: PoetryKey =
  "YajnavalkyaSatakam";