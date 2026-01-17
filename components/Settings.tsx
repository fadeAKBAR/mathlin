import React, { useState } from 'react';
import { AppState, AppSettings } from '../types';
import { Save, HelpCircle, Database } from 'lucide-react';

interface SettingsProps {
  settings: AppSettings;
  onSave: (newSettings: AppSettings) => void;
  onSync: () => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onSave, onSync }) => {
  const [localSettings, setLocalSettings] = useState<AppSettings>(settings);

  const handleSave = () => {
    onSave(localSettings);
    alert('Pengaturan disimpan.');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            <Database size={24}/> Integrasi & Pengaturan
        </h2>

        <div className="space-y-6">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">URL Google Apps Script (Web App)</label>
                <input 
                    type="text" 
                    className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="https://script.google.com/macros/s/..."
                    value={localSettings.gasUrl}
                    onChange={(e) => setLocalSettings({...localSettings, gasUrl: e.target.value})}
                />
                <p className="text-xs text-slate-500 mt-1">Biarkan kosong jika hanya ingin menggunakan penyimpanan lokal (browser).</p>
            </div>

            <button 
                onClick={handleSave}
                className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 font-medium flex items-center gap-2"
            >
                <Save size={18} /> Simpan Pengaturan
            </button>

            <hr className="my-6 border-slate-100" />

            <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-4">
                    <HelpCircle size={20} className="text-indigo-600"/> Cara Setup Google Spreadsheet
                </h3>
                <ol className="list-decimal list-inside space-y-3 text-sm text-slate-600">
                    <li>Buat Spreadsheet baru di Google Drive Anda.</li>
                    <li>Klik <strong>Extensions</strong> &gt; <strong>Apps Script</strong>.</li>
                    <li>Copy & Paste kode di bawah ini ke editor script (Code.gs).</li>
                    <li>Klik <strong>Deploy</strong> &gt; <strong>New Deployment</strong>.</li>
                    <li>Pilih type <strong>Web App</strong>.</li>
                    <li>Set <em>Execute as</em>: <strong>Me</strong>.</li>
                    <li>Set <em>Who has access</em>: <strong>Anyone</strong>.</li>
                    <li>Klik Deploy, lalu salin <strong>Web App URL</strong> ke kolom input di atas.</li>
                </ol>
                
                <div className="mt-4 bg-slate-800 text-slate-200 p-4 rounded-lg overflow-x-auto text-xs font-mono">
<pre>{`function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = JSON.parse(e.postData.contents);
  
  // Example: Append simple log or save full JSON to a specific cell
  // For this app, we might want to save the entire state string to Cell A1 for simple backup
  // Or append rows. Here is a simple state backup approach:
  
  sheet.getRange("A1").setValue(JSON.stringify(data));
  
  return ContentService.createTextOutput(JSON.stringify({status: 'success'}))
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader("Access-Control-Allow-Origin", "*");
}

function doGet(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getRange("A1").getValue();
  
  return ContentService.createTextOutput(data)
    .setMimeType(ContentService.MimeType.JSON)
    .setHeader("Access-Control-Allow-Origin", "*");
}`}</pre>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Settings;