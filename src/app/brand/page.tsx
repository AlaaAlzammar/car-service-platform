import Link from 'next/link';

export default function Brand() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-16 space-y-8">
      <h1 className="text-4xl font-black">هوية ونش وصيانة غزة</h1>
      <div className="flex flex-wrap gap-4" dir="ltr">
        {['#f8fafc','#ffffff','#0f172a','#475569','#e2e8f0','#026ac8','#0354a2'].map(color =>
          <div key={color}><div className="w-24 h-20 border" style={{backgroundColor:color}}/>{color}</div>)}
      </div>
      <h2 className="text-3xl font-black">من بيتك للورشة وراجعين لبابك</h2>
      <p className="text-lg">نرسل لك تكلفة الإصلاح لتوافق عليها قبل أن نبدأ.</p>
      <Link href="/request" className="service-action">اطلب ونش</Link>
      <a href="/brand.md" className="block underline">دليل الهوية</a>
    </section>
  );
}
