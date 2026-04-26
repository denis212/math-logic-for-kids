import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Plus, List, Layers } from "lucide-react";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-muted/40">
        <div className="p-6">
          <h1 className="text-xl font-bold text-primary">Admin CMS</h1>
        </div>
        <nav className="space-y-2 px-4">
          <Link href="/admin/topics">
            <Button variant="ghost" className="w-full justify-start">
              <Layers className="mr-2 h-4 w-4" />
              Topics
            </Button>
          </Link>
          <Link href="/admin/topics/new">
            <Button variant="ghost" className="w-full justify-start">
              <Plus className="mr-2 h-4 w-4" />
              New Topic
            </Button>
          </Link>
          <div className="border-t my-2"></div>
          <Link href="/admin/questions">
            <Button variant="ghost" className="w-full justify-start">
              <List className="mr-2 h-4 w-4" />
              Questions
            </Button>
          </Link>
          <Link href="/admin/questions/new">
            <Button variant="ghost" className="w-full justify-start">
              <Plus className="mr-2 h-4 w-4" />
              New Question
            </Button>
          </Link>
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1">{children}</main>
    </div>
  );
}
