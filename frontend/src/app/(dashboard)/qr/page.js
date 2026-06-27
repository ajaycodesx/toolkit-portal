"use client";

import React, { useState } from "react";
import { 
  QrCode, 
  Upload, 
  Sliders, 
  HelpCircle, 
  ArrowLeft,
  Settings,
  Download,
  Palette,
  Layout,
  Info,
  Check,
  ImageIcon,
  Plus
} from "lucide-react";
import FilePickerModal from "@/components/FilePickerModal";
import api from "@/lib/api";

const QR_TYPES = [
  { id: "url", name: "Website URL", desc: "Link directly to any webpage URL." },
  { id: "text", name: "Plain Text", desc: "Embed simple messages, serials, or notes." },
  { id: "wifi", name: "WiFi Network", desc: "Let guests scan to join local WiFi networks." },
  { id: "email", name: "Email Address", desc: "Compose emails with pre-set subject and body." },
  { id: "phone", name: "Phone Call", desc: "Prompt direct phone number dials." },
  { id: "sms", name: "SMS Message", desc: "Send pre-composed text messages to numbers." },
  { id: "whatsapp", name: "WhatsApp Chat", desc: "Open a direct chat window with pre-filled text." },
  { id: "google_maps", name: "Maps Location", desc: "Link coordinates directly to Google Maps." },
  { id: "vcard", name: "VCard Contact", desc: "Share digital business card details instantly." }
];

export default function QrTools() {
  const [activeType, setActiveType] = useState("url");
  const [formData, setFormData] = useState({
    // URL
    url: "",
    // Text
    text: "",
    // WiFi
    ssid: "",
    password: "",
    encryption: "WPA",
    // Email
    email: "",
    subject: "",
    body: "",
    // Phone / SMS
    phone: "",
    message: "",
    // Google Maps
    latitude: "",
    longitude: "",
    // VCard
    name: "",
    org: "",
    title: ""
  });

  // Styles
  const [styleParams, setStyleParams] = useState({
    output_format: "png",
    dark_color: "#000000",
    light_color: "#ffffff",
    style: "square"
  });

  // Logo selection
  const [selectedLogo, setSelectedLogo] = useState(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  // Status
  const [generatedAsset, setGeneratedAsset] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (field, val) => {
    setFormData({ ...formData, [field]: val });
  };

  const handleStyleChange = (field, val) => {
    setStyleParams({ ...styleParams, [field]: val });
  };

  const handleDownload = async (uuid, filename) => {
    try {
      const res = await api.get(`/assets/${uuid}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Failed to download file:", err);
      alert("Error downloading physical file.");
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    setGeneratedAsset(null);

    // Formulate the data object depending on activeType
    const qrData = {};
    if (activeType === "url") qrData.url = formData.url || formData.url;
    else if (activeType === "text") qrData.text = formData.text;
    else if (activeType === "wifi") {
      qrData.ssid = formData.ssid;
      qrData.password = formData.password;
      qrData.encryption = formData.encryption;
    } else if (activeType === "email") {
      qrData.email = formData.email;
      qrData.subject = formData.subject;
      qrData.body = formData.body;
    } else if (activeType === "phone") qrData.phone = formData.phone;
    else if (activeType === "sms") {
      qrData.phone = formData.phone;
      qrData.message = formData.message;
    } else if (activeType === "whatsapp") {
      qrData.phone = formData.phone;
      qrData.message = formData.message;
    } else if (activeType === "google_maps") {
      qrData.latitude = formData.latitude;
      qrData.longitude = formData.longitude;
    } else if (activeType === "vcard") {
      qrData.name = formData.name;
      qrData.org = formData.org;
      qrData.title = formData.title;
      qrData.phone = formData.phone;
      qrData.email = formData.email;
      qrData.url = formData.url;
    }

    try {
      const res = await api.post("/qr/generate", {
        qr_type: activeType,
        data: qrData,
        output_format: styleParams.output_format,
        dark_color: styleParams.dark_color,
        light_color: styleParams.light_color,
        style: styleParams.style,
        logo_asset_uuid: selectedLogo ? selectedLogo.uuid : null
      });

      setGeneratedAsset(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to generate QR Code. Verify your inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 w-full pb-12">
      
      <div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-[#222222]">QR Tools</h2>
        <p className="text-[13px] text-gray-400 font-semibold mt-0.5">
          Generate customized QR codes with branding, logo overlays, custom styles, and high-fidelity output formats
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left config column (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-[#eaecef] rounded-[24px] p-6 shadow-2xs space-y-6">
          
          {/* QR Type selection */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
              1. Select QR Code Type
            </label>
            <div className="flex flex-wrap gap-2">
              {QR_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setActiveType(t.id);
                    setGeneratedAsset(null);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                    activeType === t.id
                      ? "text-[#00A389] bg-[#e6f6f3] border border-[#00A389]/10"
                      : "text-gray-500 bg-gray-50 hover:bg-gray-100 hover:text-gray-900 border border-transparent"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic input form */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
              2. Enter Content Details
            </label>

            {activeType === "url" && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700">Website URL</span>
                <input
                  type="text"
                  placeholder="https://example.com"
                  value={formData.url}
                  onChange={(e) => handleInputChange("url", e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                />
              </div>
            )}

            {activeType === "text" && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700">Plain Text</span>
                <textarea
                  placeholder="Enter text message or notes here..."
                  value={formData.text}
                  onChange={(e) => handleInputChange("text", e.target.value)}
                  rows={4}
                  className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                />
              </div>
            )}

            {activeType === "wifi" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">Network Name (SSID)</span>
                  <input
                    type="text"
                    placeholder="Home_WiFi"
                    value={formData.ssid}
                    onChange={(e) => handleInputChange("ssid", e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">Network Password</span>
                  <input
                    type="password"
                    placeholder="WPA Password"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">Encryption Type</span>
                  <select
                    value={formData.encryption}
                    onChange={(e) => handleInputChange("encryption", e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-bold"
                  >
                    <option value="WPA">WPA / WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Unsecured (No password)</option>
                  </select>
                </div>
              </div>
            )}

            {activeType === "email" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-700">Recipient Email</span>
                    <input
                      type="email"
                      placeholder="hello@example.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-700">Email Subject</span>
                    <input
                      type="text"
                      placeholder="Support Request"
                      value={formData.subject}
                      onChange={(e) => handleInputChange("subject", e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">Email Body</span>
                  <textarea
                    placeholder="Enter details..."
                    value={formData.body}
                    onChange={(e) => handleInputChange("body", e.target.value)}
                    rows={3}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
              </div>
            )}

            {activeType === "phone" && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700">Phone Number</span>
                <input
                  type="text"
                  placeholder="+1 (555) 123-4567"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                />
              </div>
            )}

            {activeType === "sms" && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">Recipient Phone Number</span>
                  <input
                    type="text"
                    placeholder="+15551234567"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">SMS Text Message</span>
                  <input
                    type="text"
                    placeholder="Precomposed text message"
                    value={formData.message}
                    onChange={(e) => handleInputChange("message", e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
              </div>
            )}

            {activeType === "whatsapp" && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">WhatsApp Phone Number (with Country Code)</span>
                  <input
                    type="text"
                    placeholder="15551234567"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">WhatsApp message</span>
                  <input
                    type="text"
                    placeholder="Hello support!"
                    value={formData.message}
                    onChange={(e) => handleInputChange("message", e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
              </div>
            )}

            {activeType === "google_maps" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">Latitude</span>
                  <input
                    type="text"
                    placeholder="37.7749"
                    value={formData.latitude}
                    onChange={(e) => handleInputChange("latitude", e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-gray-700">Longitude</span>
                  <input
                    type="text"
                    placeholder="-122.4194"
                    value={formData.longitude}
                    onChange={(e) => handleInputChange("longitude", e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                  />
                </div>
              </div>
            )}

            {activeType === "vcard" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-700">Full Name</span>
                    <input
                      type="text"
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-700">Organization</span>
                    <input
                      type="text"
                      placeholder="MarketBytes"
                      value={formData.org}
                      onChange={(e) => handleInputChange("org", e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-700">Title / Designation</span>
                    <input
                      type="text"
                      placeholder="Lead Engineer"
                      value={formData.title}
                      onChange={(e) => handleInputChange("title", e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-700">Phone</span>
                    <input
                      type="text"
                      placeholder="+15551234567"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-700">Email</span>
                    <input
                      type="email"
                      placeholder="jane@example.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-gray-700">Website URL</span>
                    <input
                      type="text"
                      placeholder="https://example.com"
                      value={formData.url}
                      onChange={(e) => handleInputChange("url", e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-semibold"
                    />
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Style parameters */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-[#00A389]" /> 3. Customize QR Styles
            </label>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700">Module Style</span>
                <select
                  value={styleParams.style}
                  onChange={(e) => handleStyleChange("style", e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-bold"
                >
                  <option value="square">Square Blocks</option>
                  <option value="rounded">Rounded Dots (PNG)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700">Format</span>
                <select
                  value={styleParams.output_format}
                  onChange={(e) => handleStyleChange("output_format", e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f8f9fa] border border-[#eaecef] rounded-xl text-xs focus:outline-none focus:bg-white focus:border-[#00A389] transition font-bold"
                >
                  <option value="png">PNG (Raster)</option>
                  <option value="svg">SVG (Vector)</option>
                  <option value="pdf">PDF (Print)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700">Dark Color</span>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={styleParams.dark_color}
                    onChange={(e) => handleStyleChange("dark_color", e.target.value)}
                    className="w-8 h-8 rounded border border-gray-200 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={styleParams.dark_color}
                    onChange={(e) => handleStyleChange("dark_color", e.target.value)}
                    className="w-full px-2 py-1.5 bg-[#f8f9fa] border border-[#eaecef] rounded-lg text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-bold text-gray-700">Light Color</span>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={styleParams.light_color}
                    onChange={(e) => handleStyleChange("light_color", e.target.value)}
                    className="w-8 h-8 rounded border border-gray-200 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={styleParams.light_color}
                    onChange={(e) => handleStyleChange("light_color", e.target.value)}
                    className="w-full px-2 py-1.5 bg-[#f8f9fa] border border-[#eaecef] rounded-lg text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Embedded Logo option */}
            <div className="pt-2">
              <span className="text-xs font-bold text-gray-700 block mb-1.5">Embed Logo in Center (Optional)</span>
              {selectedLogo ? (
                <div className="flex items-center justify-between p-3 border border-[#eaecef] rounded-xl bg-gray-50">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded bg-pink-50 border border-pink-100 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-4.5 h-4.5 text-[#FF3E6C]" />
                    </div>
                    <span className="text-xs font-semibold text-gray-700 truncate max-w-xs">{selectedLogo.original_name}</span>
                  </div>
                  <button 
                    onClick={() => setSelectedLogo(null)}
                    className="px-2.5 py-1 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold transition"
                  >
                    Clear Logo
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setIsPickerOpen(true)}
                  className="px-4 py-2 border border-dashed border-[#eaecef] hover:border-[#00A389]/40 rounded-xl text-xs font-bold text-gray-400 hover:text-[#00A389] transition flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Pick Logo from Assets
                </button>
              )}
            </div>
          </div>

          {/* Submission bar */}
          <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <Info className="w-3.5 h-3.5" /> High-fidelity vector SVG formats supported
            </span>
            
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-6 py-3 bg-[#00A389] hover:bg-[#008f77] disabled:opacity-50 text-white rounded-xl text-[13px] font-bold shadow-xs transition duration-200"
            >
              {submitting ? "Generating code..." : "Generate QR Code"}
            </button>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold">
              {error}
            </div>
          )}
        </div>

        {/* Right Preview Column (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#eaecef] rounded-[24px] p-6 shadow-2xs text-center flex flex-col justify-between min-h-[380px]">
            <div>
              <h3 className="font-extrabold text-[16px] text-gray-800 uppercase tracking-wider flex items-center gap-2 border-b border-gray-100 pb-3 mb-5 text-left">
                <Layout className="w-4.5 h-4.5 text-[#FF3E6C]" /> QR Code Preview
              </h3>

              {generatedAsset ? (
                <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                  {/* Generated QR visual */}
                  <div className="w-48 h-48 mx-auto border border-[#eaecef] bg-white rounded-xl p-3 flex items-center justify-center shadow-xs">
                    {/* Render visual image depending on output format (PDF can't be rendered directly as img, but SVG and PNG can) */}
                    {styleParams.output_format === "pdf" ? (
                      <div className="text-center text-gray-400 space-y-2">
                        <QrCode className="w-12 h-12 mx-auto text-gray-300" />
                        <p className="text-xs font-bold text-gray-700">PDF Document Compiled</p>
                        <p className="text-[10px]">Ready to print or download</p>
                      </div>
                    ) : (
                      <img 
                        src={`${api.defaults.baseURL}/assets/${generatedAsset.uuid}/download`}
                        alt="Generated QR Code"
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-700 truncate">{generatedAsset.original_name}</p>
                    <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                      {styleParams.output_format.toUpperCase()} Format &bull; {(generatedAsset.file_size / 1024).toFixed(1)} KB
                    </span>
                  </div>
                </div>
              ) : (
                <div className="py-16 text-gray-400 flex flex-col items-center justify-center">
                  <QrCode className="w-16 h-16 text-gray-200 mb-4 animate-float" />
                  <p className="text-xs font-bold text-gray-700">Preview Area</p>
                  <p className="text-[11px] text-gray-400 mt-1 max-w-xs leading-relaxed">
                    Set contents, design colors/styles, and generate to load the real-time preview scan.
                  </p>
                </div>
              )}
            </div>

            {generatedAsset && (
              <button
                onClick={() => handleDownload(generatedAsset.uuid, generatedAsset.original_name)}
                className="w-full py-3 bg-[#00A389] hover:bg-[#008f77] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-emerald-700/10 cursor-pointer mt-6"
              >
                <Download className="w-4 h-4" /> Download QR Code File
              </button>
            )}
          </div>
        </div>

      </div>

      {/* Library file picker modal for Logo image */}
      <FilePickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelect={(asset) => {
          setSelectedLogo(asset);
          setGeneratedAsset(null);
        }}
        category="images"
        multi={false}
        selectedUuids={selectedLogo ? [selectedLogo.uuid] : []}
      />

    </div>
  );
}
