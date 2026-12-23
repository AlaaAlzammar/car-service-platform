import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, MapPin, Phone, Plus, Star } from 'lucide-react';
import { getSettings, getMechanics } from '@/lib/store';

const steps = [
  ['حدّد موقعك', 'أرسل عنوانك ووصف العطل. نتصل بك لتأكيد الموعد وإرسال الونش.'],
  ['راجع سعر الإصلاح', 'تفحص الورشة السيارة وترسل لك السعر عبر رابط التتبّع. يبدأ الإصلاح بعد موافقتك فقط.'],
  ['استلم سيارتك', 'نعيد السيارة إلى باب بيتك. ادفع تكلفة الإصلاح نقداً عند الاستلام وقيّم الخدمة.'],
];

export default async function HomePage() {
  const [settings, mechanics] = await Promise.all([getSettings(), getMechanics()]);
  const shops = mechanics.filter(m => m.status === 'approved');
  const questions = [
    ['متى أدفع أجرة السحب؟', `تدفع للسائق ${settings.default_tow_fee} شيكل نقداً عند استلامه السيارة من بيتك. تشمل الأجرة الذهاب والإياب داخل غزة.`],
    ['ماذا لو رفضت سعر الإصلاح؟', 'نعيد السيارة إلى بيتك بالونش دون أن تدفع أجرة إصلاح.'],
    ['هل أحتاج إلى حساب؟', 'لا. يصلك رابط خاص على هاتفك لمتابعة الطلب والموافقة على السعر من المتصفح.'],
  ];

  return (
    <div className="max-w-6xl mx-auto px-5">
      <section className="grid md:grid-cols-[5fr_6fr] items-center pt-9 md:py-20">
        <div>
          <p className="flex items-center gap-2 font-bold text-brand-700"><MapPin size={18}/>مدينة غزة ومحيطها</p>
          <h1 className="text-[clamp(2.1rem,4.25vw,3.8rem)] font-black leading-[1.25] mt-5">
            من بيتك للورشة<br/><span className="text-brand-600">وراجعين لبابك</span>
          </h1>
          <p className="mt-4 text-lg leading-8 text-slate-600 max-w-md">نسحب سيارتك إلى ورشة معتمدة، ونرسل لك تكلفة الإصلاح لتوافق عليها قبل أن نبدأ.</p>
          <div className="my-6 flex flex-wrap gap-x-6 gap-y-4 items-center font-bold">
            <Link href="/request" className="service-action">اطلب ونش <ArrowLeft size={19}/></Link>
            <a href={`tel:${settings.support_phone}`} className="flex items-center gap-2 hover:underline"><Phone size={17}/><bdi dir="ltr">{settings.support_phone}</bdi></a>
          </div>
          <p className="text-slate-600"><strong className="text-slate-900">{settings.default_tow_fee} ₪ للسحب ذهاباً وإياباً</strong> · نقداً عند سحب السيارة</p>
        </div>
        <Image src="/tow.svg" alt="ونش يحمل سيارة إلى الورشة" width={660} height={460} priority/>
      </section>
      <section id="steps" className="service-section">
        <h2>كيف تعمل الخدمة؟</h2>
        <ol className="grid md:grid-cols-3 gap-7 md:gap-12">
          {steps.map(([title, detail], i) => (
            <li key={title}>
              <h3 className="text-xl font-extrabold flex gap-3 items-baseline"><span className="text-brand-600 font-mono text-base">0{i+1}</span>{title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{detail}</p>
            </li>
          ))}
        </ol>
      </section>
      {shops.length > 0 && <section id="shops" className="service-section">
        <h2>الورش المعتمدة</h2>
        <div className="divide-y divide-slate-200">
          {shops.map(m => (
            <article key={m.id} className="grid md:grid-cols-[2fr_3fr_auto] gap-3 md:gap-10 py-5 first:pt-0 text-slate-600">
              <div>
                <h3 className="text-xl text-slate-900 font-bold">{m.shop_name}</h3>
                <p>{m.owner_name} · خبرة {m.years_experience} سنة</p>
                <p>{m.address}</p>
              </div>
              <div><p className="font-bold text-brand-700">{m.specialties.join('، ')}</p><p>{m.description}</p></div>
              <span className="flex gap-2 items-start font-bold"><Star size={17}/>{m.avg_rating > 0 ? m.avg_rating : 'جديد'}</span>
            </article>
          ))}
        </div>
      </section>}
      <section id="faq" className="service-section md:grid md:grid-cols-3">
        <h2>أسئلة شائعة</h2>
        <div className="col-span-2 divide-y divide-slate-200">
          {questions.map(([question, answer]) => (
            <details key={question} className="group pb-4 pt-4 first:pt-0">
              <summary className="flex justify-between cursor-pointer text-lg font-bold">{question}<Plus className="group-open:rotate-45 text-brand-600"/></summary>
              <p className="mt-3 leading-7 text-slate-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
