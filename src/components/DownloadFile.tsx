import React from 'react';

const DownloadFile = () => {
  // Array of downloadable file objects with display labels and href paths
  const files: { label: string; href: string }[] = [
    { label: 'Sandhya Vandanam English.pdf', href: '/Sandhya Vandanam English.pdf' },
    { label: 'కాణ్వీయ_శతపథ_బ్రాహ్మణము.pdf', href: '/కాణ్వీయ_శతపథ_బ్రాహ్మణము.pdf' },
    { label: 'శుక్ల యజుర్వేద సంహిత.pdf', href: '/శుక్ల యజుర్వేద సంహిత.pdf' },
    { label: 'శ్రీ యాజ్ఞవల్క్య శతకము.pdf', href: '/శ్రీ యాజ్ఞవల్క్య శతకము.pdf' }
  ];

  return (
    <section
      className="max-w-md mx-auto p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-300 dark:border-gray-700 text-[#4e342e] dark:text-[#d7ccc8]"
      aria-labelledby="downloadfiles-title"
    >
      {/* Section heading with semantic and accessible id */}
      <h2
        id="downloadfiles-title"
        className="text-3xl font-extrabold mb-6 text-center dark:text-yellow-300"
      >
        డౌన్లోడ్లు
      </h2>

      {/* Description text with margin for readability */}
      <p className="mb-8 text-center text-gray-700 dark:text-gray-300">
        ఇక్కడ మీరు వివిధ డౌన్లోడబుల్ ఫైళ్లను పొందవచ్చు:
      </p>

      {/* List of downloadable files */}
      <ul className="list-disc ml-5 space-y-3">
        {files.map((file, index) => (
          <li key={index}>
            <a
              href={file.href}
              download
              // Open downloads in a new tab for safety in some browsers
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-4 py-2 rounded-lg bg-yellow-100 text-yellow-900 font-semibold hover:bg-yellow-200 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:ring-offset-1 transition-colors"
              aria-label={`Download ${file.label}`}
            >
              {file.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default DownloadFile;
