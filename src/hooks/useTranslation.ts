import { useAppStore } from '../store/useAppStore';
import { translations } from '../i18n/translations';

export function useTranslation() {
  const language = useAppStore((state) => state.language);

  const t = (section: string, key: string): string => {
    const langDict = translations[language];
    const fallbackDict = translations.en;

    return (
      langDict?.[section]?.[key] ??
      fallbackDict?.[section]?.[key] ??
      key
    );
  };

  return { t, language };
}
