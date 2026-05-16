export function Header() {
  return (
    <header className="border-b border-white/10 bg-teal-900 text-white">
      <section className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-8 sm:px-6 sm:py-10">
        <p className="text-xs font-medium uppercase tracking-wider text-gold-400">
          Built for Filipino buyers and renters · buy, rent, or rent-to-own
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Tama<span className="text-gold-400">NaBa?</span>
        </h1>
        <p className="max-w-xl text-base text-white/90 sm:text-lg">
          Know if the price is right before you sign.
        </p>
        <p className="text-sm text-white/70 italic">
          Bago ka mag-sign, alamin muna kung tama ang presyo.
        </p>
      </section>
    </header>
  );
}
