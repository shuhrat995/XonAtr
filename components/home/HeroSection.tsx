// Static editorial section ported 1:1 from the Stitch "XonAtir" design.
export default function HeroSection() {
  return (
    <section className="relative w-full bg-surface py-space-xl overflow-hidden">
                  <div className="max-w-7xl mx-auto px-margin md:px-margin-desktop">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-center">
                      {/* Left: Refined Text Composition */}
                      <div className="lg:col-span-7 flex flex-col items-start z-10">
                        <div className="flex items-center gap-space-xs mb-space-sm">
                          <span className="w-8 h-[1px] bg-tertiary" />
                          <span className="font-label-caps text-label-caps uppercase text-tertiary tracking-[0.2em]">Haute Parfumerie Atelyesi</span>
                        </div>
                        <h1 className="font-headline-lg text-headline-lg md:text-[46px] md:leading-[54px] text-on-surface mb-space-md max-w-xl font-normal">
                          Nafislik va Shaxsiyatning Xushbo‘y Ifodasi
                        </h1>
                        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg mb-space-lg leading-relaxed font-light">
                          Ortiqcha so‘zlarsiz, faqat sof xushbo‘y hidlar va nozik his-tuyg‘ular uyg‘unligi. Qo‘lda terilgan noyob esentsiyalar va asrlar silsilasidagi sharqona mahorat.
                        </p>
                        <div className="flex flex-wrap items-center gap-space-md">
                          <a className="px-space-lg py-3.5 bg-primary text-on-primary hover:bg-secondary transition-all duration-300 font-label-md text-label-md tracking-wider uppercase rounded-sm shadow-sm flex items-center gap-space-xs group" href="#katalog-section">
                            <span>Katalogni ko‘rish</span>
                            <span className="material-symbols-outlined text-[18px] group-hover:translate-y-0.5 transition-transform">arrow_downward</span>
                          </a>
                          <a className="px-space-md py-3.5 bg-transparent text-on-surface hover:bg-secondary-container transition-all duration-300 font-label-md text-label-md tracking-wider uppercase rounded-sm flex items-center gap-space-xs" href="/kolleksiyalar">
                            <span className="material-symbols-outlined text-tertiary text-[20px]">auto_awesome</span>
                            <span>Kolleksiya namunalari</span>
                          </a>
                        </div>
                        {/* Editorial Micro-metrics */}
                        <div className="mt-space-xl pt-space-md flex items-center gap-space-xl border-t border-outline-variant/40 w-full max-w-md">
                          <div>
                            <span className="font-headline-sm text-headline-sm text-primary block">100%</span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Sof Konsentrat</span>
                          </div>
                          <div className="w-[1px] h-8 bg-outline-variant/50" />
                          <div>
                            <span className="font-headline-sm text-headline-sm text-primary block">Grats</span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Xomashyo Makoni</span>
                          </div>
                          <div className="w-[1px] h-8 bg-outline-variant/50" />
                          <div>
                            <span className="font-headline-sm text-headline-sm text-primary block">24+</span>
                            <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">Soat Turg‘unlik</span>
                          </div>
                        </div>
                      </div>
                      {/* Right: Editorial Image Collage with Flacon Atmosphere */}
                      <div className="lg:col-span-5 relative mt-space-lg lg:mt-0">
                        <div className="relative w-full aspect-[4/5] bg-surface-container-low rounded-sm overflow-hidden shadow-lg">
                          <img className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" data-alt="Editorial luxury still-life of an artisanal glass perfume flacon with a brushed champagne gold cap, placed on a sunlit warm limestone pedestal with gentle olive branch shadows, warm ivory aesthetic, neutral warm studio light, fine art perfumery photography" src="/images/products/img/Dropped_Image.png" fetchPriority="high" decoding="async" />
                          <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/40 via-transparent to-transparent" />
                          <div className="absolute bottom-space-md left-space-md right-space-md p-space-md bg-surface-container-lowest/90 backdrop-blur-sm rounded-sm">
                            <span className="font-label-caps text-label-caps text-tertiary uppercase tracking-widest block mb-0.5">Yilning eksklyuzivi</span>
                            <p className="font-headline-sm text-headline-sm text-on-surface">Oltin Bitiklar Kolleksiyasi</p>
                            <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Xorazm gulzarlari va Madagaskar vanili asosida yaratilgan nodir iforlar.</p>
                          </div>
                        </div>
                        {/* Subtle Decorative Accent Behind */}
                        <div className="absolute -top-6 -right-6 w-32 h-32 bg-secondary-container/60 rounded-full blur-2xl -z-10" />
                      </div>
                    </div>
                  </div>
                </section>
  );
}
