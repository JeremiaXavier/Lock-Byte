const features = [
    {
      icon: "https://img.icons8.com/fluency/96/lock--v1.png",
      title: "End-to-End Encryption",
      desc: "Everything is encrypted on your device before being saved — only you can unlock it.",
    },
    {
      icon: "https://img.icons8.com/fluency/96/chain.png",
      title: "Link Organizer",
      desc: "Save and access your favorite links and tools from anywhere with one tap.",
    },
    {
      icon: "https://img.icons8.com/fluency/96/cloud-sync.png",
      title: "PWA + Cloud Sync",
      desc: "Install Lockbyte on any device and sync your vault across sessions — securely.",
    },
  ];
  
  export default function Features() {
    return (
      <section className="py-20 px-4 md:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 mb-14">
            Why Lockbyte?
          </h2>
  
          <div className="grid gap-12 md:grid-cols-3">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-indigo-50 rounded-2xl p-6 text-center shadow hover:shadow-lg transition"
              >
                <img
                  src={f.icon}
                  alt={f.title}
                  className="w-20 h-20 mx-auto mb-4"
                />
                <h3 className="text-xl font-semibold text-indigo-700 mb-2">{f.title}</h3>
                <p className="text-gray-600 text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
  