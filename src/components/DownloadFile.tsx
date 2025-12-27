import React from 'react';

type FileItem = {
  label: string;
  href: string;
};

const DownloadFile: React.FC = () => {
  const zipFile = {
    label: 'అన్ని గ్రంథాలు (ZIP)',
    href: '/Grandhalu_All.zip',
  };

  const files: FileItem[] = [
    {
      label: 'Sandhya Vandanam (English)',
      href: encodeURI('/Sandhya Vandanam English.pdf'),
    },
    {
      label: 'శుక్ల యజుర్వేద సంహిత',
      href: encodeURI('/శుక్ల యజుర్వేద సంహిత.pdf'),
    },
    {
      label: 'శ్రీ యాజ్ఞవల్క్య శతకము',
      href: encodeURI('/శ్రీ యాజ్ఞవల్క్య శతకము.pdf'),
    },
  ];

  return (
    <section
      aria-labelledby="downloadfiles-title"
      className="
        max-w-xl mx-auto
        p-6
        bg-white
        rounded-xl
        shadow-md
        border border-gray-200
        text-gray-800
      "
    >
      {/* Heading */}
      <h2
        id="downloadfiles-title"
        className="text-2xl font-bold text-center text-indigo-700 mb-4"
      >
        📘 గ్రంథాల డౌన్లోడ్లు
      </h2>

      <p className="text-center text-gray-600 mb-6">
        ఒక్కొక్కటిగా లేదా మొత్తం గ్రంథాలన్నీ ఒకేసారి డౌన్లోడ్ చేసుకోవచ్చు
      </p>

      {/* ===== ZIP DOWNLOAD ===== */}
      <div className="flex justify-center mb-8">
        <a
          href={zipFile.href}
          download="Grandhalu_All.zip"
          aria-label="అన్ని గ్రంథాలు ఒకే ఫైల్‌గా డౌన్లోడ్ చేయండి"
          className="
            inline-flex items-center gap-2
            px-6 py-3
            rounded-xl
            bg-indigo-700
            text-white
            font-bold
            shadow
            hover:bg-indigo-800
            focus:outline-none
            focus-visible:ring-2
            focus-visible:ring-indigo-600
            transition
          "
        >
          📦 అన్ని గ్రంథాలు డౌన్లోడ్
        </a>
      </div>

      {/* ===== INDIVIDUAL FILES ===== */}
      <ul className="space-y-3">
        {files.map((file, index) => (
          <li key={index}>
            <a
              href={file.href}
              download
              aria-label={`${file.label} డౌన్లోడ్ చేయండి`}
              className="
                flex items-center justify-between
                px-4 py-3
                rounded-lg
                border border-gray-200
                bg-gray-50
                hover:bg-indigo-50
                hover:border-indigo-300
                focus:outline-none
                focus-visible:ring-2
                focus-visible:ring-indigo-600
                transition
              "
            >
              <span className="font-medium text-gray-800">
                {file.label}
              </span>

              <span className="text-sm text-indigo-700 font-semibold">
                ⬇️ డౌన్లోడ్
              </span>
            </a>
          </li>
        ))}
      </ul>

      {/* Helper note */}
      <div className="mt-6 text-center text-sm text-gray-500">
        💡 ZIP ఫైల్ డౌన్లోడ్ చేసిన తర్వాత ఆఫ్‌లైన్‌లో కూడా ఉపయోగించవచ్చు
      </div>
    </section>
  );
};

export default DownloadFile;
