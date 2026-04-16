import Sidebar from './Sidebar';

interface Props {
  children: React.ReactNode;
  title?: string;
}

export default function Layout({ children, title }: Props) {
  return (
    <div className="flex min-h-screen bg-slate-950 animate-fade-in">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto px-6 py-8">
          {title && (
            <h1 className="text-2xl font-bold text-white mb-6">{title}</h1>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
