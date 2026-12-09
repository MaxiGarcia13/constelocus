import type { LocationSource } from '@/hooks/use-observer';
import { useTranslation } from 'react-i18next';

export function useLocationLabel(source: LocationSource, label: string): string {
  const { t } = useTranslation();
  return source === 'geo'
    ? t('location.yourLocation')
    : label;
}
