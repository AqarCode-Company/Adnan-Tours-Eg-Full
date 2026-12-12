export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isRtl = locale === 'ar';
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 space-y-6">
      <h1 className="text-3xl font-bold">{isRtl ? 'الشروط والأحكام' : 'Terms & Conditions'}</h1>
      <p className="text-sm leading-relaxed text-[#5A636C] dark:text-[#B5C0CC]">
        {isRtl
          ? 'تمثل جميع الطلبات المرسلة عبر الموقع طلبات استفسار وتسعير مبدئية، ولا يُعد أي حجز مؤكداً إلا بعد المراجعة الرسمية وتأكيد الموردين.'
          : 'Online submissions represent travel inquiries and quotation requests. No reservation is finalized until formally confirmed with the customer and verified suppliers.'}
      </p>
    </div>
  );
}
