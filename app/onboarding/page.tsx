'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCrm } from '@/lib/crm/useCrm';
import { updateCrmState, uid } from '@/lib/crm/store';
import { ToastProvider, useToast } from '@/components/crm/providers/ToastProvider';
import type { ServiceItem } from '@/lib/crm/types';

const STEPS = ['Welcome', 'Business', 'Branding', 'Services', 'Done'];

function OnboardingWizard() {
  const router = useRouter();
  const { toast } = useToast();
  const { data } = useCrm();
  const [step, setStep] = useState(0);
  const [businessName, setBusinessName] = useState(data.business.name);
  const [phone, setPhone] = useState(data.business.phone);
  const [email, setEmail] = useState(data.business.email);
  const [timezone, setTimezone] = useState(data.business.timezone ?? 'America/New_York');
  const [currency, setCurrency] = useState(data.business.currency ?? 'USD');
  const [logoUrl, setLogoUrl] = useState(data.business.logoUrl ?? '');
  const [accentColor, setAccentColor] = useState(data.business.accentColor);
  const [services, setServices] = useState([
    { name: '', price: '' },
    { name: '', price: '' },
    { name: '', price: '' },
  ]);

  const saveBusiness = () => {
    updateCrmState((s) => ({
      ...s,
      business: {
        ...s.business,
        name: businessName,
        phone,
        email,
        timezone,
        currency,
        logoUrl: logoUrl || undefined,
        accentColor,
      },
    }));
  };

  const saveServices = () => {
    const newServices: ServiceItem[] = services
      .filter((sv) => sv.name.trim())
      .map((sv) => ({
        id: uid('s'),
        name: sv.name.trim(),
        description: '',
        price: Number(sv.price) || 0,
        durationMinutes: 60,
        active: true,
      }));
    if (newServices.length === 0) return;
    updateCrmState((s) => ({
      ...s,
      services: [...newServices, ...s.services],
    }));
  };

  const finish = () => {
    saveBusiness();
    saveServices();
    toast('Setup complete! Welcome aboard.', 'success');
    router.push('/dashboard');
  };

  const next = () => {
    if (step === 1) saveBusiness();
    if (step === 2) saveBusiness();
    if (step === 3) saveServices();
    if (step >= STEPS.length - 1) finish();
    else setStep((s) => s + 1);
  };

  const inputCls = 'mt-1 w-full border border-slate-200 rounded-lg px-3 py-2 text-sm';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="mb-8">
          <p className="text-xs font-medium text-primary-600 uppercase tracking-wide">Setup</p>
          <div className="flex gap-1 mt-3">
            {STEPS.map((label, i) => (
              <div
                key={label}
                className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-primary-600' : 'bg-slate-200'}`}
                title={label}
              />
            ))}
          </div>
          <p className="text-sm text-slate-500 mt-2">
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          {step === 0 && (
            <>
              <h1 className="text-2xl font-bold text-slate-900">Welcome to Service CRM</h1>
              <p className="text-slate-600 mt-2 text-sm">
                Manage jobs, quotes, invoices, and customers in one place. Let us set up your business in a few quick steps.
              </p>
            </>
          )}

          {step === 1 && (
            <>
              <h2 className="text-xl font-bold text-slate-900">Business profile</h2>
              <div className="mt-4 space-y-4">
                <label className="block text-sm font-medium text-slate-700">
                  Business name
                  <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={inputCls} required />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Phone
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Email
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Timezone
                  <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className={inputCls}>
                    <option value="America/New_York">Eastern (US)</option>
                    <option value="America/Chicago">Central (US)</option>
                    <option value="America/Denver">Mountain (US)</option>
                    <option value="America/Los_Angeles">Pacific (US)</option>
                  </select>
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Currency
                  <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputCls}>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                </label>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-xl font-bold text-slate-900">Branding</h2>
              <div className="mt-4 space-y-4">
                <label className="block text-sm font-medium text-slate-700">
                  Logo URL
                  <input value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} className={inputCls} placeholder="https://..." />
                </label>
                <label className="block text-sm font-medium text-slate-700">
                  Accent color
                  <div className="flex gap-2 mt-1">
                    <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-10 w-14 rounded border border-slate-200" />
                    <input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                  </div>
                </label>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-xl font-bold text-slate-900">Quick services</h2>
              <p className="text-sm text-slate-500 mt-1">Add up to 3 services (optional — skip empty rows)</p>
              <div className="mt-4 space-y-3">
                {services.map((sv, i) => (
                  <div key={i} className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Service name"
                      value={sv.name}
                      onChange={(e) => {
                        const next = [...services];
                        next[i] = { ...next[i], name: e.target.value };
                        setServices(next);
                      }}
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Price"
                      value={sv.price}
                      onChange={(e) => {
                        const next = [...services];
                        next[i] = { ...next[i], price: e.target.value };
                        setServices(next);
                      }}
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="text-xl font-bold text-slate-900">You are all set</h2>
              <p className="text-slate-600 mt-2 text-sm">
                Your business profile and services are saved. Head to the dashboard to create your first job or quote.
              </p>
            </>
          )}

          <div className="flex gap-2 mt-8 pt-4 border-t border-slate-100">
            {step > 0 && step < 4 && (
              <button type="button" onClick={() => setStep((s) => s - 1)} className="px-4 py-2 border border-slate-200 text-sm rounded-lg">
                Back
              </button>
            )}
            <button type="button" onClick={next} className="flex-1 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700">
              {step === 4 ? 'Go to Dashboard' : step === 0 ? 'Get started' : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <ToastProvider>
      <OnboardingWizard />
    </ToastProvider>
  );
}
