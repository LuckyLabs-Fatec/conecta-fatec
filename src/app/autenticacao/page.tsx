'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from "@base-ui-components/react/form"
import { LoginAside, Input, Button } from "@/presentation/components"
import Link from "next/link";
import { useAuth } from "@/presentation/hooks/useAuth";
import { loginSchema, LoginSchema } from '@/domain/auth/schemas/login.schema';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';

const rememberedEmailKey = 'conecta-fatec-remembered-email';

const readRememberedEmail = () => {
    if (typeof window === 'undefined') {
        return '';
    }

    return localStorage.getItem(rememberedEmailKey) ?? '';
};

export default function LoginPage () {
    const router = useRouter();
    const { login } = useAuth();
    const [authError, setAuthError] = useState<string | null>(null);
    const [rememberedEmail, setRememberedEmail] = useState('');
    const [rememberUser, setRememberUser] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { register, handleSubmit, setError, setValue, formState: { errors } } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: ''
        }
    });

    useEffect(() => {
        queueMicrotask(() => {
            const storedEmail = readRememberedEmail();
            setRememberedEmail(storedEmail);
            setRememberUser(Boolean(storedEmail));

            if (storedEmail) {
                setValue('email', storedEmail);
            }
        });
    }, [setValue]);

    const loginMutation = useMutation({
        mutationFn: login,
        onMutate: () => {
            setAuthError(null);
        },
        onSuccess: () => {
            // Invalida o cache do roteador: prefetches feitos antes do login
            // (ex.: /submeter-proposta) guardaram o redirect do middleware para /autenticacao.
            router.refresh();
            router.replace('/');
        },
        onError: (err: Error) => {
            setAuthError(err.message);
            setError('email', { type: 'manual', message: ' ' });
            setError('password', { type: 'manual', message: 'Email ou senha inválidos' });
        },
    });

    const onSubmit = async (data: LoginSchema) => {
        if (rememberUser) {
            localStorage.setItem(rememberedEmailKey, data.email);
            setRememberedEmail(data.email);
        } else {
            localStorage.removeItem(rememberedEmailKey);
            setRememberedEmail('');
        }

        loginMutation.mutate(data);
    };

    return (
        <main className="flex min-h-screen">
            <LoginAside />
            <section className="w-full md:w-1/2 flex items-center justify-center p-8 bg-[var(--cps-silver-base)]">
                <div className="mx-auto w-full max-w-md">
                    <div className="cps-card p-8">
                        <header className="mb-8">
                            <h2 className="text-2xl font-bold text-[var(--cps-blue-base)] mb-2">Login</h2>
                            <p className="text-[var(--cps-gray-text)] mb-4">
                                Se você ainda não possui uma conta! Pode{' '}
                                <Link href="/cadastro/usuario" className="text-[var(--cps-blue-base)] hover:text-[var(--cps-blue-text-hover)] font-medium underline">
                                    se cadastrar aqui!
                                </Link>
                            </p>
                        </header>

                        <Form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
                            {authError && (
                                <div className="bg-[var(--cps-feedback-cancelled-light)] border border-[var(--cps-feedback-cancelled-light)] text-[var(--cps-feedback-cancelled)] rounded-[30px] p-3">
                                    {authError}
                                </div>
                            )}

                            <Input
                                label="Email"
                                id="email"
                                type="email"
                                placeholder="Digite seu email"
                                required={true}
                                {...register('email')}
                                error={errors.email?.message}
                            />

                            <div className="relative">
                                <Input
                                    label="Senha"
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Digite sua senha"
                                    required={true}
                                    {...register('password')}
                                    error={errors.password?.message}
                                    className="pr-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((isVisible) => !isVisible)}
                                    className="absolute right-3 top-10 rounded-full p-1 text-[var(--cps-gray-text)] transition-colors hover:text-[var(--cps-blue-base)]"
                                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                                >
                                    {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                                </button>
                            </div>

                            <div className="flex items-center justify-between">
                                <label className="flex items-center">
                                    <input 
                                        type="checkbox" 
                                        checked={rememberUser}
                                        onChange={(event) => setRememberUser(event.target.checked)}
                                        aria-describedby={rememberedEmail ? 'remembered-email-desc' : undefined}
                                        className="h-4 w-4 text-[var(--cps-red-base)] focus:ring-[var(--cps-blue-highlight)] border-[var(--cps-gray-light)] rounded"
                                    />
                                    <span className="ml-2 text-sm text-[var(--cps-gray-text)]">Lembre-se de mim</span>
                                </label>
                                {rememberedEmail && (
                                    <span id="remembered-email-desc" className="sr-only">
                                        Email lembrado: {rememberedEmail}
                                    </span>
                                )}
                                <a href="/esqueci-senha" className="text-sm text-[var(--cps-blue-base)] hover:text-[var(--cps-blue-text-hover)] underline">
                                    Esqueceu a senha?
                                </a>
                            </div>

                            <Button
                                label={loginMutation.isPending ? 'Entrando...' : 'ENTRAR'}
                                disabled={loginMutation.isPending}
                                variant="primary"
                                size="large"
                                type="submit"
                                className="w-full"
                            />
                        </Form>

                        <footer className="mt-8 pt-6 border-t border-[var(--cps-gray-light)]">
                            <div className="text-center">
                                <p className="text-sm text-[var(--cps-gray-text)] mb-4">Novo no Fatec Conecta?</p>
                                <Link
                                    href="/cadastro/usuario"
                                    className='inline-block rounded-[30px] border border-[var(--cps-blue-base)] px-6 py-2 font-medium text-[var(--cps-blue-base)] transition-colors hover:bg-[var(--cps-gray-hover)]'
                                >
                                    Criar Conta
                                </Link>
                                <div className="mt-4">
                                    <Link
                                        href="/"
                                        className="inline-block px-6 py-2 text-sm font-medium text-[var(--cps-gray-text)] hover:text-[var(--cps-blue-base)] underline"
                                    >
                                        Voltar para a página inicial
                                    </Link>
                                </div>
                            </div>
                        </footer>
                    </div>
                </div>
            </section>
        </main>
    )
}
