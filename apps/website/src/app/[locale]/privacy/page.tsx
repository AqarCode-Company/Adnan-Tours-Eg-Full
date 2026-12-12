export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isRtl = locale === 'ar';
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 space-y-6">
      <h1 className="text-3xl font-bold">{isRtl ? 'سياسة الخصوصية' : 'Privacy Policy'}</h1>
      <p className="text-sm leading-relaxed text-[#5A636C] dark:text-[#B5C0CC]">
        {isRtl
          ? 'تُستخدم بيانات التواصل وتفاصيل السفر المقدمة عبر موقع عدنان تورز حصرياً للرد على طلبات الحجز والاستفسارات ولا تُشارك مع أطراف غير مصرح لها.'
          : 'Contact details and travel preferences submitted to Adnan Tours are used solely to coordinate your requested itinerary and never sold or shared with unauthorized parties.'}
      </p>
    </div>
  );
}
