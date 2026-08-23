const rows = [
  { label: "Display", value: "6.3″ / 6.8″ Super Actua · up to 3300 nits" },
  { label: "Chip", value: "Google Tensor G5 · Titan M2 security" },
  { label: "Camera", value: "50 MP wide · 48 MP UW · 48 MP 5x telephoto" },
  { label: "Video", value: "Up to 8K · Video Boost · Night Sight Video" },
  { label: "Battery", value: "All-day · Extreme Battery Saver · Pixelsnap Qi2" },
  { label: "OS", value: "Android 16 · 7 years of OS updates" },
];

const Specs = () => {
  return (
    <section className="common-padding bg-zinc border-y border-white/5">
      <div className="screen-max-width">
        <p className="text-blue text-sm tracking-widest uppercase mb-3">Specs</p>
        <h2 className="text-3xl md:text-5xl font-semibold mb-10">Pixel 10 Pro at a glance</h2>
        <dl className="divide-y divide-white/10">
          {rows.map((row) => (
            <div
              key={row.label}
              className="py-5 md:py-6 grid md:grid-cols-12 gap-2 md:gap-6"
            >
              <dt className="md:col-span-3 text-gray text-sm tracking-wide uppercase">
                {row.label}
              </dt>
              <dd className="md:col-span-9 text-lg md:text-xl text-white/90">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Specs;
