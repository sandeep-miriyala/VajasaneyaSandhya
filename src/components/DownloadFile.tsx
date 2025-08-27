import React from 'react';

const DownloadFile = () => {
  const files = [
    {
      label: 'వాజసనేయీ సంధ్యావందనం గైడ్ (PDF)',
      href: '/SandhyaVamdanam.pdf',
    }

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
