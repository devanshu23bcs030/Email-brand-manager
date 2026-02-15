import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiZap, FiHelpCircle, FiMinusCircle } from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
//import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../components/AuthContext"; // ✅ 1. IMPORT useAuth

// Reusable component for a single form input field
const FormInput = ({ id, label, type = "text", placeholder, required = false, helperText, value, onChange, name }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">
      {label}
    </label>
    <input
      id={id}
      name={name || id}
      type={type}
      required={required}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="block w-full rounded-lg border border-black bg-white px-4 py-2.5 text-black placeholder-gray-500 shadow-sm focus:border-black focus:ring-black transition-colors"
    />
    {helperText && (
      <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
        <FiHelpCircle size={12} /> {helperText}
      </p>
    )}
  </div>
);

// Reusable component for a textarea
const FormTextArea = ({ id, label, placeholder, required = false, helperText, value, onChange }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-slate-700 mb-1">
      {label}
    </label>
    <textarea
      id={id}
      name={id}
      rows="3"
      required={required}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="block w-full rounded-lg border border-black bg-white px-4 py-2.5 text-black placeholder-gray-500 shadow-sm focus:border-black focus:ring-black transition-colors resize-none"
    />
    {helperText && (
      <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
        <FiHelpCircle size={12} /> {helperText}
      </p>
    )}
  </div>
);

// Reusable component for pricing tier inputs (Price + Description)
const PricingInputGroup = ({ tierName, label, handlePricingChange, value, onRemove }) => (
  <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border border-gray-300 rounded-lg bg-gray-50">
    <label className="md:col-span-1 text-sm font-semibold text-slate-700 flex items-center">
      {label}
    </label>
    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="sm:col-span-1">
        <label htmlFor={`${tierName}-price`} className="text-xs text-slate-500 mb-1 block">
          Price ($)
        </label>
        <input
          id={`${tierName}-price`}
          name="price"
          type="number"
          placeholder="e.g., 5000"
          value={value.price || ""}
          onChange={(e) => handlePricingChange(tierName, e)}
          className="block w-full rounded-lg border border-black bg-white px-4 py-2 text-black placeholder-gray-500 focus:border-black focus:ring-black text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${tierName}-description`} className="text-xs text-slate-500 mb-1 block">
          Description
        </label>
        <input
          id={`${tierName}-description`}
          name="description"
          type="text"
          placeholder="e.g., 10-12 min dedicated video"
          value={value.description || ""}
          onChange={(e) => handlePricingChange(tierName, e)}
          className="block w-full rounded-lg border border-black bg-white px-4 py-2 text-black placeholder-gray-500 focus:border-black focus:ring-black text-sm"
        />
      </div>
    </div>
    {onRemove && (
      <button
        type="button"
        onClick={onRemove}
        title="Remove field"
        className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
      >
        <FiMinusCircle size={20} />
      </button>
    )}
  </div>
);

const OnboardingPage = () => {
  const { user, setUser } = useAuth(); // ✅ 2. INITIALIZE useAuth
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  const [formData, setFormData] = useState({
    managerName: "",
    brandIdentity: "",
    audienceDescription: "",
    forbiddenCategories: "",
    absoluteMinimum: "",
    pricingTiers: {
      dedicatedVideo: { price: "", description: "10-12 min dedicated video" },
      midroll: { price: "", description: "60-90 sec mid-roll ad" },
      instagramStory: { price: "", description: "3-5 story frames" },
      instagramPost: { price: "", description: "Single image or carousel post" },
      instagramReel: { price: "", description: "15-30 sec branded reel" },
      xPost: { price: "", description: "Single post with image/video" },
    },
    customTiers: [],
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePricingChange = (tierName, e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      pricingTiers: {
        ...prev.pricingTiers,
        [tierName]: {
          ...prev.pricingTiers[tierName],
          [name]: value,
        },
      },
    }));
  };

  const handleCustomPricingChange = (index, e) => {
    const { name, value } = e.target;
    const updatedCustomTiers = [...formData.customTiers];
    updatedCustomTiers[index] = {
      ...updatedCustomTiers[index],
      [name]: value,
    };
    setFormData((prev) => ({
      ...prev,
      customTiers: updatedCustomTiers,
    }));
  };

  const addCustomField = () => {
    setFormData((prev) => ({
      ...prev,
      customTiers: [
        ...prev.customTiers,
        { price: "", description: "", tierName: "New Custom Service" },
      ],
    }));
  };

  const removePricingTier = (tierName, label) => {
    setFormData((prev) => {
      const newPricingTiers = { ...prev.pricingTiers };
      delete newPricingTiers[tierName];
      return { ...prev, pricingTiers: newPricingTiers };
    });
    toast.info(`'${label}' field deleted!`);
  };

  const removeCustomField = (index, tierName) => {
    const updatedCustomTiers = formData.customTiers.filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      customTiers: updatedCustomTiers,
    }));
    toast.info(`'${tierName}' field deleted!`);
  };

  const handleNext = () => {
    if (currentStep === 0 && (!formData.managerName || !formData.brandIdentity || !formData.audienceDescription)) {
      setError("Please fill out all required fields.");
      return;
    }
    setError("");
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  // ✅ 3. REPLACED DUMMY LOGIC WITH REAL BACKEND SUBMISSION
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Helper to convert strings to camelCase for use as object keys
    const toCamelCase = (str) =>
      str.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
        index === 0 ? word.toLowerCase() : word.toUpperCase()
      ).replace(/\s+/g, "");
    
    // Combine standard and custom tiers into a single object
    const customTiersObject = formData.customTiers.reduce((acc, tier) => {
      if (tier.tierName && tier.tierName.trim()) {
        const key = toCamelCase(tier.tierName.trim());
        acc[key] = { price: tier.price, description: tier.description };
      }
      return acc;
    }, {});
    
    const allPricingTiers = { ...formData.pricingTiers, ...customTiersObject };

    const submissionData = {
      managerName: formData.managerName,
      brandIdentity: formData.brandIdentity,
      audienceDescription: formData.audienceDescription,
      forbiddenCategories: formData.forbiddenCategories.split(",").map((s) => s.trim()).filter(Boolean),
      absoluteMinimum: Number(formData.absoluteMinimum) || 0,
      pricingTiers: Object.fromEntries(
        Object.entries(allPricingTiers)
          .map(([key, value]) => [key, { price: Number(value.price) || 0, description: value.description }])
          // Filter out tiers that the user left blank
          .filter(([, value]) => value.price > 0 && value.description.trim() !== "")
      ),
    };

    try {
      const response = await fetch('http://localhost:5000/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ creatorProfile: submissionData }),
      });

      if (response.ok) {
        toast.success("Profile updated successfully!");
        setUser({ ...user, hasCompletedOnboarding: true, creatorProfile: submissionData });
        navigate('/home');
      } else {
        const data = await response.json();
        setError(data.message || "Failed to submit profile.");
      }
    } catch (err) {
      setError("An network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">General Information</h2>
            <p className="text-slate-600">Tell us about your brand and what your AI manager should know.</p>
            <FormInput id="managerName" label="Manager's Name" placeholder="e.g., Alex Smith" value={formData.managerName} onChange={handleChange} required helperText="The name the AI will use to sign off on emails." />
            <FormTextArea id="brandIdentity" label="Brand Identity" placeholder="e.g., I create in-depth video reviews of minimalist and sustainable tech products." value={formData.brandIdentity} onChange={handleChange} required />
            <FormTextArea id="audienceDescription" label="Audience Description" placeholder="e.g., 25-40 year olds, high-income, interested in design, technology, and sustainability." value={formData.audienceDescription} onChange={handleChange} required />
          </div>
        );
      case 1:
        const tierLabels = {
          dedicatedVideo: "Dedicated YouTube Video",
          midroll: "YouTube Mid-Roll Ad",
          instagramStory: "Instagram Story",
          instagramPost: "Instagram Post (Image/Carousel)",
          instagramReel: "Instagram Reel",
          xPost: "X (Twitter) Post",
        };
        return (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-800">Pricing Tiers</h2>
            <p className="text-sm text-slate-600">Define your rate card. The AI will use this to negotiate. You can leave fields blank for services you don't offer.</p>
            {Object.entries(formData.pricingTiers).map(([tierName, value]) => (
              <PricingInputGroup
                key={tierName}
                label={tierLabels[tierName] || tierName}
                tierName={tierName}
                handlePricingChange={handlePricingChange}
                value={value}
                onRemove={() => removePricingTier(tierName, tierLabels[tierName] || tierName)}
              />
            ))}
            {formData.customTiers.map((tier, index) => (
              <PricingInputGroup
                key={index}
                label={
                  <input type="text" name="tierName" value={tier.tierName} onChange={(e) => handleCustomPricingChange(index, e)} className="text-sm font-semibold text-slate-700 bg-transparent border-none p-0 focus:outline-none w-full" />
                }
                tierName={`customTier-${index}`}
                handlePricingChange={(name, e) => handleCustomPricingChange(index, e)}
                value={tier}
                onRemove={() => removeCustomField(index, tier.tierName)}
              />
            ))}
            <button type="button" onClick={addCustomField} className="mt-4 px-4 py-2 border border-dashed border-gray-400 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">
              + Add another field
            </button>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800">Negotiation Rules</h2>
            <p className="text-sm text-slate-600">Set the guardrails for your AI to ensure it aligns with your values.</p>
            <FormInput id="absoluteMinimum" name="absoluteMinimum" label="Absolute Minimum Engagement Price ($)" type="number" placeholder="300" value={formData.absoluteMinimum} onChange={handleChange} required helperText="The AI will politely reject any offer below this price, regardless of the deliverable." />
            <FormInput id="forbiddenCategories" label="Forbidden Sponsorship Categories" placeholder="e.g., Gambling, fast fashion, crypto" value={formData.forbiddenCategories} onChange={handleChange} helperText="Separate categories with a comma. The AI will automatically reject these." />
          </div>
        );
      default:
        return null;
    }
  };

  const totalSteps = 3;

  return (
    <div className="flex min-h-screen w-full items-start justify-center bg-gray-100 text-slate-800 p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-3xl my-12">
        <div className="relative rounded-2xl border border-gray-300 bg-white p-8 shadow-md">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#4A90E2] shadow-lg">
              <FiZap className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">Setup Your Brand AI</h1>
            <p className="mt-2 max-w-md text-base text-slate-600">This information powers your AI manager to negotiate on your behalf.</p>
          </div>
          <div className="mt-8 flex justify-center space-x-4">
            {[...Array(totalSteps)].map((_, index) => (
              <div key={index} className={`h-2 rounded-full transition-all duration-300 ${index <= currentStep ? "bg-[#4A90E2] w-12" : "bg-gray-300 w-8"}`} />
            ))}
          </div>
          <form onSubmit={handleSubmit} className="mt-10 space-y-8">
            {renderStep()}
            {error && <p className="text-center text-sm font-medium text-red-600">{error}</p>}
            <div className="flex justify-between pt-4">
              {currentStep > 0 && (
                <button type="button" onClick={handleBack} className="rounded-lg border border-gray-300 bg-gray-100 px-6 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-gray-200">
                  Back
                </button>
              )}
              {currentStep < totalSteps - 1 ? (
                <button type="button" onClick={handleNext} className="rounded-lg border border-transparent bg-[#4A90E2] px-6 py-2 text-sm font-semibold text-white shadow-md shadow-[#4A90E2]/20 transition-all hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed ml-auto">
                  Next
                </button>
              ) : (
                <button type="submit" disabled={isLoading} className="ml-auto flex justify-center rounded-lg border border-transparent bg-[#4A90E2] px-6 py-3 text-base font-semibold text-white shadow-lg shadow-[#4A90E2]/20 transition-all hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-white disabled:opacity-50 disabled:cursor-not-allowed">
                  {isLoading ? "Saving..." : "Complete Setup"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar newestOnTop closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
    </div>
  );
};

export default OnboardingPage;