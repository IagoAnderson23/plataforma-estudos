import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/app/login/actions";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/alunos", label: "Alunos" },
  { href: "/admin/disciplinas", label: "Disciplinas" },
  { href: "/admin/conteudos", label: "Conteúdos" },
  { href: "/admin/materiais", label: "Materiais" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="md:w-56 md:min-h-screen border-b md:border-b-0 md:border-r border-gray-200 bg-white">
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="font-semibold text-ink">Plataforma</p>
          <p className="text-xs text-brand-600">Painel administrativo</p>
        </div>
        <nav className="flex md:flex-col overflow-x-auto md:overflow-visible px-2 py-2 gap-1">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap px-3 py-2 rounded-lg text-sm text-ink hover:bg-brand-50 hover:text-brand-700 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto px-5 py-4 border-t border-gray-100 hidden md:block">
          <p className="text-sm font-medium text-ink truncate">{user?.name}</p>
          <p className="text-xs text-muted truncate">{user?.email}</p>
          <form action={logoutAction}>
            <button type="submit" className="text-xs text-brand-600 hover:underline mt-2">
              Sair
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 px-4 md:px-8 py-6 md:py-8 max-w-5xl w-full mx-auto">{children}</main>
    </div>
  );
}
