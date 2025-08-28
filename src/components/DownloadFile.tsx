import React from 'react';

const DownloadFile = () => {
  // Array of file objects with label and href for download links
  const files: { label: string; href: string }[] = [
    { label: 'Sandhya Vandanam English.pdf', href: '/Sandhya Vandanam English.pdf' },
    { label: 'SandhyaVamdanam.pdf', href: '/SandhyaVamdanamTelugu.pdf' },
    { label: 'కాణ్వీయ_శతపథ_బ్రాహ్మణము.pdf', href: '/కాణ్వీయ_శతపథ_బ్రాహ్మణము.pdf' },
    { label: 'శుక్ల యజుర్వేద సంహిత.pdf', href: '/శుక్ల యజుర్వేద సంహిత.pdf' },
    { label: 'శ్రీ యాజ్ఞవల్క్య శతకము.pdf', href: '/శ్రీ యాజ్ఞవల్క్య శతకము.pdf' }
  ];

  return (
    <div className="text-[#4e342e]">
      <h2 className="text-3xl font-bold mb-4">డౌన్లోడ్లు</h2>
      <p className="mb-6">ఇక్కడ మీరు వివిధ డౌన్లోడబుల్ ఫైళ్లను పొందవచ్చు:</p>
      <ul className="list-disc ml-6 space-y-2">
        {files.map((file, index) => (
          <li key={index}>
            <a
              href={file.href}
              download
              className="text-[#b71c1c] hover:underline"
            >
              {file.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default DownloadFile;
