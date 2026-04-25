import React, { useState, useEffect, useRef, useCallback } from 'react';
import { QrCode, Link, MessageSquare, User, Download, Copy, Check } from 'lucide-react';

const QRCodeGenerator = () => {
  const [activeTab, setActiveTab] = useState('url');
  const [qrData, setQrData] = useState('');
  const [copied, setCopied] = useState(false);
  const qrContainerRef = useRef(null);

  const [urlInput, setUrlInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [contactInfo, setContactInfo] = useState({
    firstName: '', lastName: '', phone: '', email: '', organization: '', url: ''
  });

  const createQR = useCallback((text) => {
    if (!qrContainerRef.current) return;
    qrContainerRef.current.innerHTML = '';
    const canvas = document.createElement('canvas');
    qrContainerRef.current.appendChild(canvas);
    new window.QRious({ element: canvas, value: text, size: 300, background: 'white', foreground: 'black', level: 'M' });
    canvas.style.maxWidth = '300px';
    canvas.style.height = 'auto';
    canvas.style.borderRadius = '12px';
  }, []);

  const generateFallbackQR = useCallback((text) => {
    if (!qrContainerRef.current) return;
    qrContainerRef.current.innerHTML = '';
    const img = document.createElement('img');
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(text)}&format=png&margin=10`;
    img.alt = 'Generated QR Code';
    img.style.maxWidth = '300px';
    img.style.borderRadius = '12px';
    qrContainerRef.current.appendChild(img);
  }, []);

  const generateQRCode = useCallback((text) => {
    if (!text.trim()) {
      if (qrContainerRef.current) qrContainerRef.current.innerHTML = '';
      return;
    }
    if (!window.QRious) {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js';
      script.onload = () => createQR(text);
      script.onerror = () => generateFallbackQR(text);
      document.head.appendChild(script);
    } else {
      createQR(text);
    }
  }, [createQR, generateFallbackQR]);

  const formatUrl = (url) => {
    if (!url.trim()) return '';
    return url.startsWith('http://') || url.startsWith('https://') ? url : 'https://' + url;
  };

  const generateVCard = (c) =>
    `BEGIN:VCARD\nVERSION:3.0\nFN:${c.firstName} ${c.lastName}\nN:${c.lastName};${c.firstName};;;\nORG:${c.organization}\nTEL:${c.phone}\nEMAIL:${c.email}\nURL:${c.url}\nEND:VCARD`;

  useEffect(() => {
    let data = '';
    if (activeTab === 'url') data = formatUrl(urlInput);
    else if (activeTab === 'text') data = textInput;
    else if (activeTab === 'contact') {
      if (contactInfo.firstName || contactInfo.lastName || contactInfo.phone || contactInfo.email)
        data = generateVCard(contactInfo);
    }
    setQrData(data);
    generateQRCode(data);
  }, [activeTab, urlInput, textInput, contactInfo, generateQRCode]);

  const downloadQRCode = () => {
    if (!qrData) return;
    const canvas = qrContainerRef.current?.querySelector('canvas');
    const img = qrContainerRef.current?.querySelector('img');
    const link = document.createElement('a');
    link.download = `qr-code-${activeTab}.png`;
    link.href = canvas ? canvas.toDataURL() : img?.src;
    link.click();
  };

  const copyToClipboard = async () => {
    if (!qrData) return;
    await navigator.clipboard.writeText(qrData);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetForm = () => {
    setUrlInput('');
    setTextInput('');
    setContactInfo({ firstName: '', lastName: '', phone: '', email: '', organization: '', url: '' });
    setQrData('');
    if (qrContainerRef.current) qrContainerRef.current.innerHTML = '';
  };

  const tabs = [
    { id: 'url', label: 'URL', icon: Link },
    { id: 'text', label: 'Text', icon: MessageSquare },
    { id: 'contact', label: 'Contact', icon: User },
  ];

  const inputClass = "w-full px-4 py-3 border-2 border-orange-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all duration-200 bg-white";

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-100 via-amber-100 to-red-200 p-4 relative overflow-hidden">
      {/* Animated blobs */}
      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(30px,-50px) scale(1.1); }
          66% { transform: translate(-20px,20px) scale(0.9); }
        }
        .blob { animation: blob 7s infinite; }
        .blob-delay-2 { animation-delay: 2s; }
        .blob-delay-4 { animation-delay: 4s; }
      `}</style>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="blob absolute top-0 left-0 w-96 h-96 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
        <div className="blob blob-delay-2 absolute top-0 right-0 w-96 h-96 bg-red-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
        <div className="blob blob-delay-4 absolute bottom-0 left-1/2 w-96 h-96 bg-amber-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl mb-4 shadow-xl">
            <QrCode className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-orange-600 via-red-500 to-orange-700 bg-clip-text text-transparent mb-2">
            QR Code Generator
          </h1>
          <p className="text-gray-700 text-lg font-medium">Generate QR codes for URLs, text, and contact information</p>
        </div>

        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl overflow-hidden border border-orange-200">
          {/* Tabs */}
          <div className="border-b border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50">
            <nav className="flex">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 text-sm font-semibold transition-all duration-300 ${
                    activeTab === id
                      ? 'text-white bg-gradient-to-r from-orange-500 to-red-500 shadow-lg'
                      : 'text-orange-700 hover:bg-orange-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-8">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Left: Input */}
              <div className="space-y-5">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  {activeTab === 'url' && 'Enter URL'}
                  {activeTab === 'text' && 'Enter Text'}
                  {activeTab === 'contact' && 'Contact Information'}
                </h2>

                {activeTab === 'url' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Website URL</label>
                    <input type="text" value={urlInput} onChange={e => setUrlInput(e.target.value)}
                      placeholder="example.com or https://example.com" className={inputClass} />
                    <p className="text-xs text-gray-500 mt-1">We'll add https:// automatically if needed.</p>
                  </div>
                )}

                {activeTab === 'text' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Text Content</label>
                    <textarea value={textInput} onChange={e => setTextInput(e.target.value)}
                      placeholder="Enter any text..." rows={4} className={inputClass + ' resize-none'} />
                  </div>
                )}

                {activeTab === 'contact' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                        <input type="text" value={contactInfo.firstName} placeholder="John"
                          onChange={e => setContactInfo({ ...contactInfo, firstName: e.target.value })} className={inputClass} />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                        <input type="text" value={contactInfo.lastName} placeholder="Doe"
                          onChange={e => setContactInfo({ ...contactInfo, lastName: e.target.value })} className={inputClass} />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                      <input type="tel" value={contactInfo.phone} placeholder="+1 555-000-0000 or +44 20 1234-5678"
                        onChange={e => setContactInfo({ ...contactInfo, phone: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input type="email" value={contactInfo.email} placeholder="john@example.com"
                        onChange={e => setContactInfo({ ...contactInfo, email: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Organization</label>
                      <input type="text" value={contactInfo.organization} placeholder="Company Name"
                        onChange={e => setContactInfo({ ...contactInfo, organization: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                      <input type="text" value={contactInfo.url} placeholder="https://example.com"
                        onChange={e => setContactInfo({ ...contactInfo, url: e.target.value })} className={inputClass} />
                    </div>
                  </div>
                )}

                <button onClick={resetForm}
                  className="w-full px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all duration-200 font-medium shadow-sm">
                  Clear All Fields
                </button>
              </div>

              {/* Right: QR Output */}
              <div className="flex flex-col items-center space-y-6">
                <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                  Generated QR Code
                </h2>

                <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-8 w-full max-w-sm border-2 border-orange-200 shadow-inner">
                  {qrData ? (
                    <div className="text-center">
                      <div ref={qrContainerRef} className="flex justify-center" />
                      <p className="text-sm text-gray-600 mt-4 font-medium">Scan with your device</p>
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <QrCode className="w-16 h-16 text-orange-300 mx-auto mb-4" />
                      <p className="text-gray-500">Fill in the form to generate your QR code</p>
                    </div>
                  )}
                </div>

                {qrData && (
                  <div className="flex gap-4 w-full max-w-sm">
                    <button onClick={downloadQRCode}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl hover:from-orange-600 hover:to-red-700 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl hover:scale-105 transform">
                      <Download className="w-4 h-4" /> Download
                    </button>
                    <button onClick={copyToClipboard}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-all duration-200 font-medium shadow-md">
                      {copied ? <><Check className="w-4 h-4 text-green-600" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Data</>}
                    </button>
                  </div>
                )}

                {qrData && (
                  <div className="w-full max-w-sm">
                    <p className="text-sm font-medium text-gray-700 mb-2">QR Code Data:</p>
                    <div className="bg-white border border-orange-200 rounded-xl p-3 text-xs text-gray-600 max-h-32 overflow-y-auto">
                      <pre className="whitespace-pre-wrap break-words">{qrData}</pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center mt-8 text-gray-600 text-sm font-medium">
          Generate QR codes instantly • No data stored • Free to use
        </p>
      </div>
    </div>
  );
};

export default QRCodeGenerator;