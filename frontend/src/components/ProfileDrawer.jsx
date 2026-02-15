import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiHelpCircle, FiCheckCircle, FiX } from 'react-icons/fi';
import { useAuth } from './AuthContext';
// import { useTheme } from '../pages/Home'; // <- REMOVED: No longer needed

// NOTE: These form components are identical to the ones in OnboardingPage.
// It's a good practice to move them to a shared file like 'src/components/FormControls.jsx'.

const FormInput = ({ id, label, type = 'text', placeholder, required = false, helperText, value, onChange, name }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
        <input id={id} name={name || id} type={type} required={required} value={value} onChange={onChange} placeholder={placeholder} className="block w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors" />
        {helperText && <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5"><FiHelpCircle size={12} /> {helperText}</p>}
    </div>
);

const FormTextArea = ({ id, label, placeholder, required = false, helperText, value, onChange }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
        <textarea id={id} name={id} rows="3" required={required} value={value} onChange={onChange} placeholder={placeholder} className="block w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none" />
        {helperText && <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5"><FiHelpCircle size={12} /> {helperText}</p>}
    </div>
);

const PricingInputGroup = ({ tierName, label, handlePricingChange, value }) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border border-slate-200 rounded-lg bg-slate-50">
        <label className="md:col-span-1 text-sm font-semibold text-slate-800 flex items-center">{label}</label>
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
                <label htmlFor={`${tierName}-price-drawer`} className="text-xs text-slate-500 mb-1 block">Price ($)</label>
                <input id={`${tierName}-price-drawer`} name="price" type="number" placeholder="e.g., 5000" value={value.price || ''} onChange={(e) => handlePricingChange(tierName, e)} className="block w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm" />
            </div>
            <div className="sm:col-span-2">
                <label htmlFor={`${tierName}-description-drawer`} className="text-xs text-slate-500 mb-1 block">Description</label>
                <input id={`${tierName}-description-drawer`} name="description" type="text" placeholder="e.g., 10-12 min video" value={value.description || ''} onChange={(e) => handlePricingChange(tierName, e)} className="block w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm" />
            </div>
        </div>
    </div>
);


export const ProfileDrawer = ({ isOpen, onClose }) => {
    const { user, setUser } = useAuth();
    // const { theme } = useTheme(); // <- REMOVED: No longer needed

    const initialFormData = {
        managerName: '', brandIdentity: '', audienceDescription: '', forbiddenCategories: '', absoluteMinimum: '',
        pricingTiers: {
            dedicatedVideo: { price: '', description: '' }, midroll: { price: '', description: '' }, instagramStory: { price: '', description: '' },
            instagramPost: { price: '', description: '' }, instagramReel: { price: '', description: '' }, xPost: { price: '', description: '' },
        },
    };

    const [formData, setFormData] = useState(initialFormData);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (isOpen) {
            const fetchProfile = async () => {
                setIsLoading(true);
                setError('');
                setSuccess('');
                try {
                    const response = await fetch('http://localhost:5000/api/profile', { credentials: 'include' });
                    if (response.ok) {
                        const profileData = await response.json();
                        const populatedForm = {
                            ...initialFormData, ...profileData,
                            forbiddenCategories: profileData.forbiddenCategories?.join(', ') || '',
                            pricingTiers: { ...initialFormData.pricingTiers, ...profileData.pricingTiers },
                        };
                        setFormData(populatedForm);
                    } else { setError("Failed to load profile data."); }
                } catch (err) { setError("An error occurred while fetching your profile."); }
                finally { setIsLoading(false); }
            };
            fetchProfile();
        }
    }, [isOpen]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handlePricingChange = (tierName, e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, pricingTiers: { ...prev.pricingTiers, [tierName]: { ...prev.pricingTiers[tierName], [name]: value } } }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        setError('');
        setSuccess('');

        const submissionData = {
            managerName: formData.managerName, brandIdentity: formData.brandIdentity, audienceDescription: formData.audienceDescription,
            forbiddenCategories: formData.forbiddenCategories.split(',').map(s => s.trim()).filter(Boolean),
            absoluteMinimum: Number(formData.absoluteMinimum) || 0,
            pricingTiers: Object.fromEntries(
                Object.entries(formData.pricingTiers).map(([key, value]) => [key, { price: Number(value.price) || 0, description: value.description }])
            )
        };

        try {
            const response = await fetch('http://localhost:5000/api/profile', {
                method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
                body: JSON.stringify({ creatorProfile: submissionData }),
            });
            if (response.ok) {
                const { creatorProfile } = await response.json();
                setUser({ ...user, creatorProfile });
                setSuccess("Profile saved successfully!");
                setTimeout(() => { onClose(); }, 1500);
            } else { const data = await response.json(); setError(data.message || "Failed to save profile."); }
        } catch (err) { setError("An error occurred. Please try again."); }
        finally { setIsSaving(false); }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30" />
                    <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 400, damping: 40 }} className="fixed top-0 right-0 h-full w-full max-w-2xl z-40 flex flex-col bg-white">
                        <header className="flex items-center justify-between p-4 flex-shrink-0 border-b border-slate-200">
                            <div className="flex items-center gap-3"><FiUser className="text-blue-500" size={20} /><h2 className="font-bold text-lg text-slate-800">Edit Brand AI Profile</h2></div>
                            <button onClick={onClose} className="p-2 rounded-full text-slate-500 transition-all hover:bg-slate-100"><FiX /></button>
                        </header>
                        <div className="flex-grow p-6 overflow-y-auto custom-scrollbar bg-slate-50">
                            {isLoading ? (<div className="flex items-center justify-center h-full text-slate-500">Loading Profile...</div>) : (
                                <form id="profile-form" onSubmit={handleSubmit} className="space-y-8">
                                    <div className="space-y-6"><h2 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2">General Information</h2><FormInput id="managerName" label="Manager's Name" value={formData.managerName} onChange={handleChange} required helperText="The name the AI will use to sign off on emails." /><FormTextArea id="brandIdentity" label="Brand Identity" value={formData.brandIdentity} onChange={handleChange} required /><FormTextArea id="audienceDescription" label="Audience Description" value={formData.audienceDescription} onChange={handleChange} required /></div>
                                    <div className="space-y-4"><h2 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2">Pricing Tiers</h2><p className="text-sm text-slate-500">Define your rate card. The AI will use this to negotiate.</p><PricingInputGroup label="Dedicated YouTube Video" tierName="dedicatedVideo" handlePricingChange={handlePricingChange} value={formData.pricingTiers.dedicatedVideo} /><PricingInputGroup label="YouTube Mid-Roll Ad" tierName="midroll" handlePricingChange={handlePricingChange} value={formData.pricingTiers.midroll} /><PricingInputGroup label="Instagram Story" tierName="instagramStory" handlePricingChange={handlePricingChange} value={formData.pricingTiers.instagramStory} /><PricingInputGroup label="Instagram Post" tierName="instagramPost" handlePricingChange={handlePricingChange} value={formData.pricingTiers.instagramPost} /><PricingInputGroup label="Instagram Reel" tierName="instagramReel" handlePricingChange={handlePricingChange} value={formData.pricingTiers.instagramReel} /><PricingInputGroup label="X (Twitter) Post" tierName="xPost" handlePricingChange={handlePricingChange} value={formData.pricingTiers.xPost} /></div>
                                    <div className="space-y-6"><h2 className="text-lg font-semibold text-slate-800 border-b border-slate-200 pb-2">Negotiation Rules</h2><FormInput id="absoluteMinimum" name="absoluteMinimum" label="Absolute Minimum Engagement Price ($)" type="number" value={formData.absoluteMinimum} onChange={handleChange} required helperText="The AI will politely reject any offer below this price." /><FormInput id="forbiddenCategories" label="Forbidden Sponsorship Categories" value={formData.forbiddenCategories} onChange={handleChange} helperText="Separate categories with a comma." /></div>
                                </form>
                            )}
                        </div>
                        <footer className="p-4 flex-shrink-0 border-t border-slate-200 bg-white">
                            {error && <p className="text-center text-sm font-medium text-red-600 mb-3">{error}</p>}
                            {success && <p className="text-center text-sm font-medium text-green-600 mb-3 flex items-center justify-center gap-2"><FiCheckCircle /> {success}</p>}
                            <button type="submit" form="profile-form" disabled={isSaving || isLoading} className="flex w-full justify-center rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-blue-600/20 transition-all hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed">
                                {isSaving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </footer>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};