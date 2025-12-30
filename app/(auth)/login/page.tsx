import { LoginForm } from "@/components/login-form";
import { BookOpen } from "lucide-react";

export default function LoginPage() {
    return (
        <div className="grid min-h-svh lg:grid-cols-2">
            <div className="flex flex-col gap-4 p-6 md:p-10">
                <div className="flex justify-center gap-2 md:justify-start">
                    <a href="/" className="flex items-center gap-2 font-medium">
                        <div className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md">
                            <BookOpen className="size-4" />
                        </div>
                        ElevenReader
                    </a>
                </div>
                <div className="flex flex-1 items-center justify-center">
                    <div className="w-full max-w-sm">
                        <LoginForm />
                    </div>
                </div>
            </div>
            <div className="bg-gradient-to-br from-gray-400 via-gray-500 to-gray-600 relative hidden lg:flex items-center justify-center p-12">
                <div className="relative z-10 text-center text-white space-y-6">
                    <div className="flex items-center justify-center gap-8 mb-8">
                        <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2">
                            <div className="w-8 h-8 rounded-full bg-white/30" />
                            <span className="text-sm">Dr. Maya Angelou™</span>
                        </div>
                    </div>
                    <div className="flex items-center justify-center gap-8">
                        <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-6 py-3">
                            <div className="w-10 h-10 rounded-full bg-white/30" />
                            <span className="font-semibold">Jessica</span>
                        </div>
                    </div>
                    <div className="flex items-center justify-center gap-8 my-8">
                        <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-8 py-4">
                            <div className="w-12 h-12 rounded-full bg-white/30" />
                            <span className="text-lg font-bold">Burt Reynolds™</span>
                        </div>
                    </div>
                    <div className="flex items-center justify-center gap-8 mt-8">
                        <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2">
                            <div className="w-8 h-8 rounded-full bg-white/30" />
                            <span className="text-sm">Lily</span>
                        </div>
                    </div>
                    <div className="mt-12 space-y-4">
                        <p className="text-lg font-medium">
                            Find the perfect voice for every story — from timeless icons
                            <br />
                            to modern favorites, all in one library.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}