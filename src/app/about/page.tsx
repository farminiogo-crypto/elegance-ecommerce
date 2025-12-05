'use client';

import { useState } from 'react';
import styles from './About.module.css';

export default function AboutPage() {
  const [language, setLanguage] = useState<'en' | 'ar'>('en');

  return (
    <div className={styles.container}>
      {/* Language Toggle */}
      <div className={styles.langToggle}>
        <button
          className={language === 'en' ? styles.langActive : ''}
          onClick={() => setLanguage('en')}
          aria-label="Switch to English"
        >
          EN
        </button>
        <button
          className={language === 'ar' ? styles.langActive : ''}
          onClick={() => setLanguage('ar')}
          aria-label="Switch to Arabic"
        >
          AR
        </button>
      </div>

      {/* English Content */}
      {language === 'en' && (
        <>
          <div className={styles.hero}>
            <h1 className="section-title">About ÉLÉGANCE</h1>
            <p className={styles.tagline}>
              Timeless style. Effortless elegance. Thoughtful curation.
            </p>
          </div>

          <div className={styles.content}>
            <section className={styles.section}>
              <h2>Our Philosophy</h2>
              <p>
                ÉLÉGANCE was born from a simple belief: that true style transcends trends.
                In a world of fast fashion and overwhelming choice, we offer something different—a
                carefully curated collection of classic, timeless pieces that form the foundation
                of a sophisticated wardrobe.
              </p>
              <p>
                We champion the capsule wardrobe philosophy, where quality supersedes quantity.
                Every piece in our collection is selected for its versatility, craftsmanship,
                and enduring appeal. From the perfect white shirt to the impeccably tailored
                blazer, each item is designed to be worn for years, not seasons.
              </p>
            </section>

            <section className={styles.section}>
              <h2>The ÉLÉGANCE Difference</h2>
              <p>
                What sets us apart is our commitment to helping you find pieces that truly fit—not
                just in size, but in style and purpose. Our innovative <strong>Fit Assistant</strong> uses
                intelligent algorithms to recommend pieces based on your body shape, style preferences,
                and lifestyle needs.
              </p>
              <p>
                Unlike other platforms, our recommendations are powered by carefully crafted rules
                developed by fashion consultants and fit specialists. This ensures you receive
                personalized, thoughtful suggestions without relying on external data or complex AI systems.
                Everything happens locally, keeping your preferences private and secure.
              </p>
            </section>

            <section className={styles.section}>
              <h2>Our Commitment</h2>
              <p>
                We believe in conscious consumption. By focusing on classic, well-made pieces,
                we encourage our customers to build wardrobes that last. Each item is chosen
                to complement others in our collection, making it easy to create cohesive,
                elegant looks with fewer pieces.
              </p>
              <p className={styles.desc}>
                Whether you&apos;re building your professional wardrobe, refreshing your everyday style,
                or looking for guidance on classic pieces that suit your shape,
                ÉLÉGANCE is here to help.
              </p>
            </section>

            <div className={styles.cta}>
              <p>Ready to discover your perfect pieces?</p>
              <a href="/fit-assistant" className="btn btn-primary">
                Try Our Fit Assistant
              </a>
            </div>
          </div>
        </>
      )}

      {/* Arabic Content */}
      {language === 'ar' && (
        <div className={styles.arabic}>
          <div className={styles.hero}>
            <h1 className="section-title">عن ÉLÉGANCE</h1>
            <p className={styles.tagline}>
              ستايل خالد. أناقة سهلة. اختيار مدروس.
            </p>
          </div>

          <div className={styles.content}>
            <section className={styles.section}>
              <h2>فلسفة العلامة</h2>
              <p>
                ÉLÉGANCE انطلقت من إيمان بسيط: إن الستايل الحقيقي يتخطّى الموضة السريعة.
                في عالم مليان بالاختيارات المحيّرة، إحنا بنقدّم حاجة مختلفة—مجموعة مختارة
                بعناية من القطع الكلاسيكية الخالدة اللي تشكّل أساس خزانة ملابس راقية.
              </p>
              <p>
                إحنا بندعم فكرة الكابسول ووردروب، حيث الكواليتي أهم من الكمية.
                كل قطعة في مجموعتنا مختارة بسبب تنوعها، صناعتها الممتازة، وجاذبيتها الدائمة.
                من القميص الأبيض المثالي للبليزر المفصّل بدقة، كل حاجة مصممة عشان تلبسها سنين، مش مواسم.
              </p>
            </section>

            <section className={styles.section}>
              <h2>ما يميزنا</h2>
              <p>
                اللي يميزنا هو التزامنا بمساعدتك تلاقي قطع تناسبك فعلاً—مش بس في المقاس،
                لكن كمان في الستايل والهدف. <strong>مساعد القياسات</strong> الذكي عندنا بيستخدم
                خوارزميات مدروسة عشان يرشحلك قطع مناسبة لشكل جسمك، تفضيلات الستايل بتاعتك،
                واحتياجات حياتك اليومية.
              </p>
              <p>
                على عكس المنصات التانية، توصياتنا مبنية على قواعد مصممة بعناية من خبراء موضة
                ومتخصصين قياسات. ده بيضمن إنك تاخد اقتراحات شخصية ومدروسة من غير الاعتماد على
                بيانات خارجية أو أنظمة ذكاء اصطناعي معقدة. كل حاجة بتحصل محلياً، عشان تفضيلاتك
                تفضل خاصة وآمنة.
              </p>
            </section>

            <section className={styles.section}>
              <h2>التزامنا</h2>
              <p>
                إحنا نؤمن بالاستهلاك الواعي. من خلال التركيز على قطع كلاسيكية مصنوعة كويس،
                إحنا بنشجع عملاءنا يبنوا خزائن ملابس تعيش معاهم. كل قطعة مختارة عشان تكمّل
                باقي المجموعة، وده بيسهّل إنك تعمل إطلالات متناسقة وأنيقة بعدد قطع أقل.
              </p>
              <p>
                سواء كنت بتبني خزانة ملابس للشغل، أو بتجدد ستايلك اليومي، أو بتدور على
                القطعة المثالية للمناسبات الخاصة، ÉLÉGANCE موجودة عشان توجهك لاختيارات
                تعكس ستايلك الشخصي وتعيش معاك لسنين.
              </p>
            </section>

            <div className={styles.cta}>
              <p>مستعد تكتشف قطعك المثالية؟</p>
              <a href="/fit-assistant" className="btn btn-primary">
                جرّب مساعد القياسات
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
