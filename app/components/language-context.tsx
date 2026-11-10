/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Language = 'en' | 'kn' | 'hi' | 'te';
const languages: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'kn', label: 'ಕನ್ನಡ' },
  { value: 'hi', label: 'हिन्दी' },
  { value: 'te', label: 'తెలుగు' },
];
const translations: Record<Language, Record<string, string>> = {
  en: { overview: 'Overview', inventory: 'Inventory', stockHistory: 'Stock History', categories: 'Categories', addProduct: 'Add Product', operations: 'Inventory Operations', signOut: 'Sign out', searchProducts: 'Search products', allCategories: 'All categories', lowStockOnly: 'Low stock only', minPrice: 'Minimum price', maxPrice: 'Maximum price', priceRangeError: 'Enter a valid price range.', applyFilters: 'Apply filters', clear: 'Clear', notifications: 'Notifications', markAllRead: 'Mark all read', browseInventory: 'Browse Inventory' },
  kn: { overview: 'ಅವಲೋಕನ', inventory: 'ದಾಸ್ತಾನು', stockHistory: 'ಸ್ಟಾಕ್ ಇತಿಹಾಸ', categories: 'ವರ್ಗಗಳು', addProduct: 'ಉತ್ಪನ್ನ ಸೇರಿಸಿ', operations: 'ದಾಸ್ತಾನು ಕಾರ್ಯಾಚರಣೆಗಳು', signOut: 'ಸೈನ್ ಔಟ್', searchProducts: 'ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ', allCategories: 'ಎಲ್ಲಾ ವರ್ಗಗಳು', lowStockOnly: 'ಕಡಿಮೆ ಸ್ಟಾಕ್ ಮಾತ್ರ', minPrice: 'ಕನಿಷ್ಠ ಬೆಲೆ', maxPrice: 'ಗರಿಷ್ಠ ಬೆಲೆ', priceRangeError: 'ಮಾನ್ಯ ಬೆಲೆ ಶ್ರೇಣಿಯನ್ನು ನಮೂದಿಸಿ.', applyFilters: 'ಫಿಲ್ಟರ್ ಅನ್ವಯಿಸಿ', clear: 'ತೆರವುಗೊಳಿಸಿ', notifications: 'ಅಧಿಸೂಚನೆಗಳು', markAllRead: 'ಎಲ್ಲವನ್ನೂ ಓದಿದೆ ಎಂದು ಗುರುತಿಸಿ', browseInventory: 'ದಾಸ್ತಾನು ವೀಕ್ಷಿಸಿ' },
  hi: { overview: 'अवलोकन', inventory: 'इन्वेंटरी', stockHistory: 'स्टॉक इतिहास', categories: 'श्रेणियाँ', addProduct: 'उत्पाद जोड़ें', operations: 'इन्वेंटरी संचालन', signOut: 'साइन आउट', searchProducts: 'उत्पाद खोजें', allCategories: 'सभी श्रेणियाँ', lowStockOnly: 'केवल कम स्टॉक', minPrice: 'न्यूनतम कीमत', maxPrice: 'अधिकतम कीमत', priceRangeError: 'मान्य कीमत सीमा दर्ज करें।', applyFilters: 'फ़िल्टर लागू करें', clear: 'साफ़ करें', notifications: 'सूचनाएँ', markAllRead: 'सभी को पढ़ा हुआ करें', browseInventory: 'इन्वेंटरी देखें' },
  te: { overview: 'అవలోకనం', inventory: 'ఇన్వెంటరీ', stockHistory: 'స్టాక్ చరిత్ర', categories: 'వర్గాలు', addProduct: 'ఉత్పత్తిని జోడించండి', operations: 'ఇన్వెంటరీ కార్యకలాపాలు', signOut: 'సైన్ అవుట్', searchProducts: 'ఉత్పత్తులను వెతకండి', allCategories: 'అన్ని వర్గాలు', lowStockOnly: 'తక్కువ స్టాక్ మాత్రమే', minPrice: 'కనిష్ఠ ధర', maxPrice: 'గరిష్ఠ ధర', priceRangeError: 'చెల్లుబాటు అయ్యే ధర పరిధిని నమోదు చేయండి.', applyFilters: 'ఫిల్టర్ వర్తించు', clear: 'క్లియర్', notifications: 'నోటిఫికేషన్లు', markAllRead: 'అన్నింటినీ చదివినట్లు గుర్తించండి', browseInventory: 'ఇన్వెంటరీ చూడండి' },
};

const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void; t: (key: string) => string }>({ language: 'en', setLanguage: () => undefined, t: (key) => translations.en[key] ?? key });

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  useEffect(() => {
    const stored = window.localStorage.getItem('inv_tracker_language') as Language | null;
    if (stored && translations[stored]) setLanguageState(stored);
  }, []);
  const setLanguage = (next: Language) => { setLanguageState(next); window.localStorage.setItem('inv_tracker_language', next); window.dispatchEvent(new Event('inv_tracker_language_changed')); };
  const value = useMemo(() => ({ language, setLanguage, t: (key: string) => translations[language][key] ?? translations.en[key] ?? key }), [language]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() { return useContext(LanguageContext); }

export function LanguageSelector() {
  const { language, setLanguage } = useLanguage();
  return <label className="language-selector"><span className="sr-only">Language</span><select aria-label="Language" value={language} onChange={(event) => setLanguage(event.target.value as Language)}>{languages.map((item) => <option value={item.value} key={item.value}>{item.label}</option>)}</select></label>;
}
