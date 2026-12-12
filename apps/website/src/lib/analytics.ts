export type AnalyticsEventName =
  | 'view_service'
  | 'view_hotel'
  | 'view_trip'
  | 'view_car'
  | 'search_submitted'
  | 'inquiry_form_started'
  | 'inquiry_form_completed'
  | 'whatsapp_clicked'
  | 'phone_clicked'
  | 'email_clicked'
  | 'language_switched';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function trackEvent(event: AnalyticsEventName, params: Record<string, string | number> = {}): void {
  if (typeof window === 'undefined') return;
  const consent = window.localStorage.getItem('adnan_analytics_consent');
  if (consent !== 'granted') return;

  // Never send PII (emails, phones, names) to analytics providers
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });
}
