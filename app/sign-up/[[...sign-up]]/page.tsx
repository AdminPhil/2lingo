import Image from "next/image";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-sky-50 via-white to-slate-50 px-4 py-10">
      <Link href="/" className="flex items-center gap-3 mb-6 group">
        <div className="relative h-12 w-12 rounded-full overflow-hidden border-2 border-blue-200 shadow-xs bg-white transition-transform group-hover:scale-105">
          <Image
            src="/mascot.png"
            alt="Paško the Dalmatian"
            fill
            className="object-cover"
            priority
          />
        </div>
        <span className="text-2xl font-black text-blue-900 tracking-tight">
          CroLingo
        </span>
      </Link>

      <SignUp
        fallbackRedirectUrl="/welcome"
        signInUrl="/sign-in"
      />
    </div>
  );
}
