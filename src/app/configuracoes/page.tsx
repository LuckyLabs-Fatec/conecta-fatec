"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AccessibilityPanel, Header, useToast } from "@/presentation/components";
import { useAuth } from "@/presentation/hooks/useAuth";

export default function ConfiguracoesPage() {
  const router = useRouter();
  const { isLoading, isAuthenticated } = useAuth();
  const { show } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace("/autenticacao");
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated) return null;

  const onPreferenceChange = (message: string) => {
    show({ kind: 'info', message });
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-white text-black">
        <div className="max-w-3xl mx-auto p-6">
          <h1 className="text-2xl font-bold mb-6">Configurações</h1>

          <AccessibilityPanel onPreferenceChange={onPreferenceChange} />
        </div>
      </main>
    </>
  );
}
