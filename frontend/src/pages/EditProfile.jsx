import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiUser,
  FiDollarSign,
  FiShield,
  FiMenu,
  FiHome,
  FiCheckCircle,
  FiLoader,
  FiMinusCircle,
  FiAlertTriangle,
  FiHelpCircle,
  FiRefreshCw,
} from "react-icons/fi";
import { useAuth } from "../components/AuthContext";
import Sidebar from "../components/Sidebar";

const FormInput = ({
  id,
  label,
  type = "text",
  placeholder,
  required = false,
  helperText,
  value,
  onChange,
  name,
}) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-slate-700 mb-1"
    >
      {label}
    </label>
    <input
      id={id}
      name={name || id}
      type={type}
      required={required}
      value={value || ""}
      onChange={onChange}
      placeholder={placeholder}
      className="block w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
    />
    {helperText && (
      <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
        <FiHelpCircle size={12} /> {helperText}
      </p>
    )}
  </div>
);

const FormTextArea = ({
  id,
  label,
  placeholder,
  required = false,
  helperText,
  value,
  onChange,
}) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-slate-700 mb-1"
    >
      {label}
    </label>
    <textarea
      id={id}
      name={id}
      rows="3"
      required={required}
      value={value || ""}
      onChange={onChange}
      placeholder={placeholder}
      className="block w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-400 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none"
    />
    {helperText && (
      <p className="mt-2 text-xs text-slate-500 flex items-center gap-1.5">
        <FiHelpCircle size={12} /> {helperText}
      </p>
    )}
  </div>
);

const PricingInputGroup = ({
  label,
  tier,
  index,
  handleTierChange,
  onRemove,
}) => (
  <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border border-slate-200 rounded-lg bg-slate-50 ">
    <div className="md:col-span-1 text-sm font-semibold text-slate-800 flex items-center">
      {tier.isDefault ? (
        label
      ) : (
        <input
          type="text"
          name="label"
          value={tier.label}
          onChange={(e) => handleTierChange(index, e)}
          className="bg-transparent border-none p-0 focus:outline-none w-full font-semibold text-slate-800"
          placeholder="Custom Service Name"
        />
      )}
    </div>
    <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="sm:col-span-1">
        <label
          htmlFor={`${tier.key}-price-page`}
          className="text-xs text-slate-500 mb-1 block"
        >
          Price ($)
        </label>
        <input
          id={`${tier.key}-price-page`}
          name="price"
          type="number"
          placeholder="e.g., 5000"
          value={tier.price || ""}
          onChange={(e) => handleTierChange(index, e)}
          className="block w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label
          htmlFor={`${tier.key}-description-page`}
          className="text-xs text-slate-500 mb-1 block"
        >
          Description
        </label>
        <input
          id={`${tier.key}-description-page`}
          name="description"
          type="text"
          placeholder="e.g., 10-12 min video"
          value={tier.description || ""}
          onChange={(e) => handleTierChange(index, e)}
          className="block w-full rounded-lg border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
        />
      </div>
    </div>
    <button
      type="button"
      onClick={onRemove}
      title="Remove field"
      className="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors"
    >
      <FiMinusCircle size={20} />
    </button>
  </div>
);

const LoadingSkeleton = ({ className }) => (
  <div className={`space-y-8 animate-pulse ${className}`}>
    <div className="h-8 w-1/2 bg-slate-200 rounded"></div>
    {[...Array(2)].map((_, i) => (
      <div key={i} className="space-y-4">
        <div className="h-4 w-1/4 bg-slate-200 rounded"></div>
        <div className="h-10 bg-slate-200 rounded-lg"></div>
      </div>
    ))}
  </div>
);

const FloatingSaveBar = ({ onSave, onReset, isSaving, hasError }) => (
  <motion.div
    initial={{ y: "120%" }}
    animate={{ y: 0 }}
    exit={{ y: "120%" }}
    transition={{ type: "spring", stiffness: 300, damping: 30 }}
    className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-2xl z-50 px-4"
  >
    <div className="bg-white/80 backdrop-blur-lg border border-slate-300 rounded-xl shadow-2xl p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div
          className={`p-2 rounded-full ${
            hasError ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"
          }`}
        >
          <FiAlertTriangle size={20} />
        </div>
        <div>
          <h4 className="font-bold text-slate-800">You have unsaved changes</h4>
          <p className="text-sm text-slate-500">
            Click save to apply them to your profile.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onReset}
          className="px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
        >
          Discard
        </button>
        <button
          type="submit"
          form="profile-form"
          disabled={isSaving}
          className="flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-all shadow-sm disabled:opacity-50"
        >
          {isSaving && <FiLoader className="animate-spin" />}
          {isSaving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  </motion.div>
);

const TopNavbar = ({ onMenuClick }) => {
  const navigate = useNavigate();
  return (
    <header className="flex-shrink-0 w-full flex items-center justify-between px-6 py-3 bg-white border-b border-slate-200">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-full text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Open Menu"
        >
          <FiMenu />
        </button>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
            <FiUser size={18} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">
            Edit Profile
          </h1>
        </div>
      </div>
      <button
        onClick={() => navigate("/home")}
        className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
        aria-label="Back to Home"
      >
        <FiHome size={16} />
        <span>Back to Deals</span>
      </button>
    </header>
  );
};

const SettingsNav = ({ activeSection, setActiveSection }) => {
  const sections = [
    { id: "general", label: "General Information", icon: <FiUser /> },
    { id: "pricing", label: "Pricing Tiers", icon: <FiDollarSign /> },
    { id: "rules", label: "Negotiation Rules", icon: <FiShield /> },
  ];
  return (
    <nav className="flex flex-col space-y-2 c" aria-label="Settings navigation">
      {sections.map((section) => (
        <button
          key={section.id}
          onClick={() => setActiveSection(section.id)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors w-full text-left cursor-pointer ${
            activeSection === section.id
              ? "bg-blue-600 text-white shadow"
              : "text-slate-600 hover:bg-slate-200"
          }`}
        >
          {section.icon}
          <span>{section.label}</span>
        </button>
      ))}
    </nav>
  );
};

const GeneralSection = ({ profile, onChange }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
  >
    <div className="pb-4 border-b border-slate-200 mb-6">
      <h2 className="text-xl font-bold text-slate-800">General Information</h2>
      <p className="text-slate-500 mt-1">
        This core information defines your brand identity for the AI.
      </p>
    </div>
    <div className="space-y-6">
      <FormInput
        id="managerName"
        name="managerName"
        label="Manager's Name"
        value={profile.managerName}
        onChange={onChange}
        required
        helperText="The name the AI will use to sign off on emails."
      />
      <FormTextArea
        id="brandIdentity"
        name="brandIdentity"
        label="Brand Identity"
        value={profile.brandIdentity}
        onChange={onChange}
        required
      />
      <FormTextArea
        id="audienceDescription"
        name="audienceDescription"
        label="Audience Description"
        value={profile.audienceDescription}
        onChange={onChange}
        required
      />
    </div>
  </motion.div>
);

const PricingSection = ({ tiers, labels, onTierChange, onRemove, onAdd }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
  >
    <div className="pb-4 border-b border-slate-200 mb-6 ">
      <h2 className="text-xl font-bold text-slate-800 ">Pricing Tiers</h2>
      <p className="text-slate-500 mt-1">
        Define your rate card. Click the minus icon to remove a service.
      </p>
    </div>
    <div className="space-y-4 ">
      {tiers.map((tier, index) => (
        <PricingInputGroup
          key={tier.key}
          label={tier.isDefault ? labels[tier.key] : tier.label}
          tier={tier}
          index={index}
          handleTierChange={onTierChange}
          onRemove={() => onRemove(index)}
        />
      ))}
      <button
        type="button"
        onClick={onAdd}
        className="mt-4 px-4 py-2 border border-dashed border-gray-400 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
      >
        + Add another field
      </button>
    </div>
  </motion.div>
);

const RulesSection = ({ profile, onChange }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
  >
    <div className="pb-4 border-b border-slate-200 mb-6">
      <h2 className="text-xl font-bold text-slate-800">Negotiation Rules</h2>
      <p className="text-slate-500 mt-1">
        Set the guardrails for your AI to ensure it aligns with your values.
      </p>
    </div>
    <div className="space-y-6">
      <FormInput
        id="absoluteMinimum"
        name="absoluteMinimum"
        label="Absolute Minimum Engagement Price ($)"
        type="number"
        value={profile.absoluteMinimum}
        onChange={onChange}
        required
        helperText="The AI will politely reject any offer below this price."
      />
      <FormInput
        id="forbiddenCategories"
        name="forbiddenCategories"
        label="Forbidden Sponsorship Categories"
        value={profile.forbiddenCategories}
        onChange={onChange}
        helperText="Separate categories with a comma."
      />
    </div>
  </motion.div>
);

const LoadError = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center p-8 text-center">
    <FiAlertTriangle className="w-12 h-12 text-red-500 mb-4" />
    <h3 className="text-xl font-bold text-slate-800">Failed to Load Profile</h3>
    <p className="text-slate-500 mt-2 max-w-sm">{message}</p>
    <p className="text-xs text-slate-400 mt-1">
      Please ensure the backend server is running and you are logged in.
    </p>
    <button
      onClick={onRetry}
      className="mt-6 flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
    >
      <FiRefreshCw size={14} />
      Try Again
    </button>
  </div>
);

const EditProfilePage = () => {
  const { user, setUser, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [pricingTiers, setPricingTiers] = useState([]);
  const [initialProfile, setInitialProfile] = useState(null);
  const [initialTiers, setInitialTiers] = useState(null);
  const [isDirty, setIsDirty] = useState(false);
  const [activeSection, setActiveSection] = useState("general");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const defaultTierLabels = {
    dedicatedVideo: "Dedicated YouTube Video",
    midroll: "YouTube Mid-Roll Ad",
    instagramStory: "Instagram Story",
    instagramPost: "Instagram Post",
    instagramReel: "Instagram Reel",
    xPost: "X (Twitter) Post",
  };

  const fetchProfile = async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch("http://localhost:5000/api/profile", {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(
          `Failed to load profile data. Status: ${response.status}`
        );
      }
      const profileData = await response.json();
      const currentProfile = {
        managerName: profileData.managerName || "",
        brandIdentity: profileData.brandIdentity || "",
        audienceDescription: profileData.audienceDescription || "",
        forbiddenCategories: profileData.forbiddenCategories?.join(", ") || "",
        absoluteMinimum: profileData.absoluteMinimum || "",
      };
      const currentTiers = Object.entries(profileData.pricingTiers).map(
        ([key, value]) => ({
          key: key,
          label: defaultTierLabels[key] || key,
          price: value.price,
          description: value.description,
          isDefault: !!defaultTierLabels[key],
        })
      );
      setProfile(currentProfile);
      setPricingTiers(currentTiers);
      setInitialProfile(currentProfile);
      setInitialTiers(currentTiers);
    } catch (err) {
      console.error("Error fetching profile:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  useEffect(() => {
    if (isLoading || !initialProfile || !initialTiers) return;
    const profileIsDirty =
      JSON.stringify(profile) !== JSON.stringify(initialProfile);
    const tiersAreDirty =
      JSON.stringify(pricingTiers) !== JSON.stringify(initialTiers);
    setIsDirty(profileIsDirty || tiersAreDirty);
  }, [profile, pricingTiers, initialProfile, initialTiers, isLoading]);

  const handleProfileChange = (e) =>
    setProfile({ ...profile, [e.target.name]: e.target.value });
  const handleTierChange = (index, e) => {
    const { name, value } = e.target;
    const updatedTiers = [...pricingTiers];
    updatedTiers[index][name] = value;
    setPricingTiers(updatedTiers);
  };
  const addCustomField = () => {
    setPricingTiers([
      ...pricingTiers,
      {
        key: `custom_${Date.now()}`,
        label: "New Custom Service",
        price: "",
        description: "",
        isDefault: false,
      },
    ]);
  };
  const removeField = (index) => {
    setPricingTiers(pricingTiers.filter((_, i) => i !== index));
  };
  const handleReset = () => {
    setProfile(initialProfile);
    setPricingTiers(initialTiers);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError("");
    setSuccess("");
    const pricingTiersObject = pricingTiers.reduce((acc, tier) => {
      const key = tier.isDefault
        ? tier.key
        : (tier.label || "").replace(/\s+/g, "-").toLowerCase();
      if (key) {
        acc[key] = {
          price: Number(tier.price) || 0,
          description: tier.description,
        };
      }
      return acc;
    }, {});
    const submissionData = {
      ...profile,
      absoluteMinimum: Number(profile.absoluteMinimum) || 0,
      forbiddenCategories: profile.forbiddenCategories
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      pricingTiers: pricingTiersObject,
    };
    try {
      const response = await fetch("http://localhost:5000/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ creatorProfile: submissionData }),
      });
      if (response.ok) {
        const { creatorProfile } = await response.json();
        setUser({ ...user, creatorProfile });
        setSuccess("Profile saved successfully!");
        const newProfile = { ...profile };
        const newTiers = [...pricingTiers];
        setInitialProfile(newProfile);
        setInitialTiers(newTiers);
        setTimeout(() => setSuccess(""), 2000);
      } else {
        const data = await response.json();
        setError(data.message || "Failed to save profile.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-white text-slate-800 flex flex-col">
      <TopNavbar onMenuClick={() => setIsSidebarOpen(true)} />
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onLogout={logout}
      />

      <main className="flex-grow w-full flex bg-slate-50">
        <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 p-6 hidden md:block">
          <SettingsNav
            activeSection={activeSection}
            setActiveSection={setActiveSection}
          />
        </aside>

        <div className="flex-grow p-6 md:p-8 overflow-y-auto">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
              <form id="profile-form" onSubmit={handleSubmit}>
                <div className="p-6 md:p-8">
                  {isLoading ? (
                    <LoadingSkeleton />
                  ) : error && !isDirty ? (
                    <LoadError message={error} onRetry={fetchProfile} />
                  ) : profile ? (
                    <AnimatePresence mode="wait">
                      {activeSection === "general" && (
                        <GeneralSection
                          profile={profile}
                          onChange={handleProfileChange}
                        />
                      )}
                      {activeSection === "pricing" && (
                        <PricingSection
                          tiers={pricingTiers}
                          labels={defaultTierLabels}
                          onTierChange={handleTierChange}
                          onRemove={removeField}
                          onAdd={addCustomField}
                        />
                      )}
                      {activeSection === "rules" && (
                        <RulesSection
                          profile={profile}
                          onChange={handleProfileChange}
                        />
                      )}
                    </AnimatePresence>
                  ) : null}
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>

      <AnimatePresence>
        {isDirty && (
          <FloatingSaveBar
            onSave={handleSubmit}
            onReset={handleReset}
            isSaving={isSaving}
            hasError={!!error}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default EditProfilePage;
