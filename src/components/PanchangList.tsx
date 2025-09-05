import React, { useState } from 'react';
import { Calendar, Sun, Moon, Star, Sunrise, Sunset, Clock, Heart, FlaskConical, MapPin, Globe } from 'lucide-react';

/**
 * Telugu years in the 60-year cycle.
 * This array is used to map the year number to its traditional name.
 */
const teluguYears = [
    "ప్రభవి", "విభవ", "శుక్ల", "ప్రమోదూత", "ప్రజోత్పత్తి", "అంగీరస", "శ్రీముఖ", "భావ", "యువ", "ధాత",
    "ఈశ్వర", "బహుధాన్య", "ప్రమాది", "విక్రమ", "వృష", "చిత్రభాను", "స్వభాను", "తారణ", "పార్థివ", "వ్యయ",
    "సర్వజిత్తు", "సర్వధారి", "విరోధి", "వికృతి", "ఖర", "నందన", "విజయ", "జయ", "మన్మథ", "దుర్ముఖి",
    "హేవిళంబి", "విళంబి", "వికారి", "శార్వరి", "ప్లవ", "శుభకృతు", "శోభకృతు", "క్రోధి", "విశ్వావసు", "పరాభవ",
    "ప్లవంగ", "కీలక", "సౌమ్య", "సాధారణ", "విరోధికృతు", "పరీధావి", "ప్రమాదీశ", "ఆనంద", "రాక్షస", "నల",
    "పింగళ", "కాళయుక్తి", "సిద్ధార్థి", "రౌద్రి", "దుర్మతి", "దుందుభి", "రుధిరోద్గారి", "రక్తాక్షి", "క్రోధన", "అక్షయ"
];

/**
 * Calculates the Telugu year name based on the Gregorian calendar year.
 * The cycle starts with 'Prabhava' in the year 1867.
 * @param {Date} d The date object to get the year from.
 * @returns {string} The name of the Telugu year.
 */
function getTeluguYear(d: Date) {
    const year = d.getFullYear();
    const referenceYear = 1867;
    let index = (year - referenceYear) % 60;
    if (index < 0) index += 60;
    return teluguYears[index];
}

/**
 * Interface for the panchang data object.
 */
interface PanchangData {
    Day?: string;
    Tithi?: string;
    Tithi_Start?: string;
    Tithi_End?: string;
    Nakshatra?: string;
    Karna?: string;
    Yoga?: string;
    Raasi?: string;
    Ayanamsa?: string;
}

/**
 * Interface for the component props.
 */
interface PanchangListProps {
    panchangData: PanchangData;
}

/**
 * Main React component to display panchang details including the Telugu year name.
 * @param {PanchangListProps} props The component props.
 * @returns {JSX.Element} The rendered component.
 */
export default function PanchangList({ panchangData }: PanchangListProps) {
    const today = new Date();
    // Format the current date in Telugu.
    const formattedDate = today.toLocaleDateString('te-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
    });

    // Get the current Telugu year name using the helper function.
    const teluguYearName = getTeluguYear(today);

    // List of panchang items to be displayed with icons.
    const panchangItems = [
        { label: 'తెలుగు సంవత్సరం', value: teluguYearName, icon: <Calendar size={24} /> },
        { label: 'తిథి', value: panchangData.Tithi, icon: <Moon size={24} /> },
        { label: 'తిథి ప్రారంభం', value: panchangData.Tithi_Start, icon: <Sunrise size={24} /> },
        { label: 'తిథి ముగింపు సమయం', value: panchangData.Tithi_End, icon: <Sunset size={24} /> },
        { label: 'నక్షత్రం', value: panchangData.Nakshatra, icon: <Star size={24} /> },
        { label: 'రోజు', value: panchangData.Day, icon: <Sun size={24} /> },
        { label: 'యోగం', value: panchangData.Yoga, icon: <Heart size={24} /> },
        { label: 'కర్ణ', value: panchangData.Karna, icon: <FlaskConical size={24} /> },
        { label: 'రాశి (Raasi)', value: panchangData.Raasi, icon: <MapPin size={24} /> },
        { label: 'అయానంస (Ayanamsa)', value: panchangData.Ayanamsa, icon: <Globe size={24} /> },
    ];

    // Generate WhatsApp share text.
    const generateShareText = () => {
        return `నమస్కారం! ఈ రోజు పంచాంగ వివరాలు ఇక్కడ ఉన్నాయి.\n\n*తేది:* ${formattedDate}\n*తెలుగు సంవత్సరం:* ${teluguYearName}\n*తిథి:* ${panchangData.Tithi ?? '-'}\n*తిథి ప్రారంభం:* ${panchangData.Tithi_Start ?? '-'}\n*తిథి ముగింపు సమయం:* ${panchangData.Tithi_End ?? '-'}\n*నక్షత్రం:* ${panchangData.Nakshatra ?? '-'}\n*రోజు:* ${panchangData.Day ?? '-'}\n*యోగం:* ${panchangData.Yoga ?? '-'}\n*కర్ణ:* ${panchangData.Karna ?? '-'}\n*రాశి (Raasi):* ${panchangData.Raasi ?? '-'}\n*అయానంస (Ayanamsa):* ${panchangData.Ayanamsa ?? '-'}\n\nధన్యవాదాలు!`;
    };

    const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(generateShareText())}`;

    return (
        <div className="max-w-4xl mx-auto bg-gradient-to-br from-yellow-50 to-white p-6 md:p-10 rounded-3xl shadow-2xl select-none font-sans">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;700&display=swap');
                .font-sans {
                    font-family: 'Noto Sans Telugu', sans-serif;
                }
            `}</style>
            <h2
                className="text-3xl md:text-4xl font-extrabold mb-6 text-amber-900 text-center border-b-2 border-amber-300 pb-4"
                aria-label={`ఈ రోజు తేదీ: ${formattedDate}`}
            >
                ఈ రోజు తేదీ: {formattedDate}
            </h2>

            <div
                className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mx-auto text-left"
                aria-label="పంచాంగ వివరాలు"
            >
                {panchangItems.map((item) => (
                    <div
                        key={item.label}
                        className="flex flex-col items-start bg-yellow-100 p-5 rounded-2xl shadow-lg border border-yellow-200 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] cursor-default"
                        tabIndex={0}
                        aria-label={`${item.label}: ${item.value ?? 'లభ్యం లేదు'}`}
                    >
                        <div className="flex items-center gap-3 text-yellow-800 mb-2">
                            {item.icon}
                            <span className="font-semibold text-lg">{item.label}</span>
                        </div>
                        <span className="text-yellow-950 font-medium text-xl w-full text-left">{item.value ?? '-'}</span>
                    </div>
                ))}
            </div>

            <div className="mt-8 flex flex-col items-center gap-4">
                <a
                    href={whatsappShareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-full shadow-lg transition-all duration-300 transform hover:scale-105"
                    aria-label="WhatsApp ద్వారా పంచాంగం షేర్ చేయండి"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-message-circle-more">
                        <path d="M7.9 20A9.3 9.3 0 0 1 4 16.1L2 22l6-2Z" />
                        <path d="M10.7 21a9.3 9.3 0 0 0 7.2-11.4 9.3 9.3 0 0 0-7.2-11.4 9.3 9.3 0 0 0-11.4 7.2 9.3 9.3 0 0 0 11.4 7.2Z" />
                        <path d="M14 13h.01" />
                        <path d="M10 13h.01" />
                        <path d="M18 13h.01" />
                    </svg>
                    WhatsApp ద్వారా పంచాంగం షేర్ చేయండి
                </a>
            </div>
        </div>
    );
}
