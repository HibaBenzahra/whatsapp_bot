import { useState, useEffect } from 'react';

const FIELD_LABELS = {
  about: 'About HibAI',
  services_month1: 'Services - Month 1',
  services_month2: 'Services - Month 2',
  services_month3: 'Services - Month 3',
  community_benefits: 'Community Benefits',
  course_format: 'Course Format',
  pricing_monthly: 'Pricing (Monthly)',
  pricing_yearly: 'Pricing (Yearly)',
  availability: 'Availability & Support',
  payment_methods: 'Payment Methods',
  enrollment_link: 'Enrollment Link',
  instagram: 'Instagram',
  whatsapp_support: 'WhatsApp Support Number',
  target_audience: 'Target Audience',
  language: 'Language',
  certificate: 'Certificate Info'
};

function BusinessInfo({ token }) {
  const [info, setInfo] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchInfo();
  }, []);

  const fetchInfo = async () => {
    const res = await fetch('/api/business-info', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setInfo(await res.json());
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    const res = await fetch('/api/business-info', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(info)
    });
    if (res.ok) {
      const data = await res.json();
      setInfo(data.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
    setSaving(false);
  };

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-700">Business Information</h2>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
      {saved && (
        <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">
          Changes saved! The bot will use the updated info immediately.
        </div>
      )}
      <div className="space-y-4">
        {Object.entries(FIELD_LABELS).map(([key, label]) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
            <textarea
              value={info[key] || ''}
              onChange={(e) => setInfo({ ...info, [key]: e.target.value })}
              rows={key.startsWith('services') || key === 'community_benefits' ? 3 : 2}
              className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-y"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default BusinessInfo;
