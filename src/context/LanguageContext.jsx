import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { t } from '../lib/translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState('zh-TW');

    const fetchLanguage = async (userId) => {
        const { data } = await supabase
            .from('profiles')
            .select('language')
            .eq('id', userId)
            .single();
        if (data?.language) setLanguage(data.language);
    };

    const changeLanguage = async (newLang) => {
        setLanguage(newLang);
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            await supabase
                .from('profiles')
                .update({ language: newLang })
                .eq('id', user.id);
        }
    };

    return (
        <LanguageContext.Provider value={{ language, changeLanguage, t: (key) => t(key, language), fetchLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => useContext(LanguageContext);
