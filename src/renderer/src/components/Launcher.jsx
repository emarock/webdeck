import DynamicIcon from './DynamicIcon';

const Launcher = ({ apps }) => {
  const openApp = (app) => {
    console.log('Opening app:', app.id);
    window.webdeck?.send('load-app', app);
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <h1 className="text-4xl font-bold mb-10 text-white/90">Launcher</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {apps.map((app) => (
          <button
            key={app.id}
            onClick={() => openApp(app)}
            className="group flex flex-col items-center gap-6 p-8 rounded-[2.5rem] bg-surface hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all active:scale-95 text-center shadow-xl hover:shadow-2xl"
          >
            <DynamicIcon
              seed={app.title || app.id}
              symbol={app.symbol}
              iconUrl={app.iconUrl}
              className="group-hover:shadow-primary/20 transition-shadow"
            />
            <span className="text-lg font-medium text-white/80 group-hover:text-white">
              {app.title || app.id}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Launcher;
